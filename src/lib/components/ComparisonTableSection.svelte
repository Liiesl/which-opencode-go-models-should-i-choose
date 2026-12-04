<script lang="ts">
	import { PEAK_BY_MODEL } from '#lib/data/benchmarks';
	import { MODEL_MAP } from '#lib/data/models';
	import { providerChartColor } from '#lib/data/providers';
	import {
		fmtLimit,
		fmtNum,
		getConfigCostRatio,
		getConfigMonthlyTasks,
		getConfigQuota,
		getCostRatio,
		getEffSpeed,
		getEffTime,
		getMonthlyTasks,
		getQuota
	} from '#lib/metrics';
	import { dashboard } from '#lib/state/dashboard.svelte.ts';
	import type { GoModel, SortKey, TableMode } from '#lib/types';
	import Badge from './Badge.svelte';
	import ChartCard from './ChartCard.svelte';
	import ProviderDot from './ProviderDot.svelte';
	import SegmentedControl from './SegmentedControl.svelte';

	/** Show the AA variation suffix in parentheses, e.g. "GPT-6 Luna (low)". */
	function modelDisplayName(modelName: string, aaName: string): string {
		const match = aaName.match(/\s*(\([^)]*\))\s*$/);
		return match ? `${modelName} ${match[1]}` : modelName;
	}

	interface TableRow {
		modelId: string;
		modelName: string;
		provider: string;
		effort: string;
		aaName: string;
		score: number | null;
		effSpeed: number | null;
		directSpeed: number | null;
		effTime: number | null;
		directTime: number | null;
		tokensTotal: number | null;
		tokensAnswer: number | null;
		tokensReasoning: number | null;
		req: number;
		monthlyTasks: number;
		limit: number;
		costRatio: number;
		quotaFactor: number;
		effortIsDefault: boolean;
		m: GoModel;
		unbenchmarked: boolean;
	}

	const rows = $derived.by((): TableRow[] => {
		const plan = dashboard.plan;
		const speed = dashboard.opencodeSpeed;

		if (dashboard.tableMode === 'models') {
			return dashboard.filteredModels.map((m) => {
				const peak = PEAK_BY_MODEL[m.id] || null;
				const q = getQuota(m, plan);
				return {
					modelId: m.id,
					modelName: m.name,
					provider: m.provider,
					effort: peak ? peak.effort : '—',
					aaName: peak ? peak.aaName : 'Not in AA chart',
					score: peak ? peak.score : null,
					effSpeed: peak ? getEffSpeed(peak, speed) : null,
					directSpeed: peak ? peak.tokPerSecDirect : null,
					effTime: peak ? getEffTime(peak, speed) : null,
					directTime: peak ? peak.timeDirect : null,
					tokensTotal: peak ? peak.tokensTotal : null,
					tokensAnswer: peak ? peak.tokensAnswer : null,
					tokensReasoning: peak ? peak.tokensReasoning : null,
					req: q.req,
					monthlyTasks: getMonthlyTasks(m, plan),
					limit: q.limit,
					costRatio: Number.isFinite(q.req) ? getCostRatio(m, plan) : 0,
					quotaFactor: 1,
					effortIsDefault: true,
					m,
					unbenchmarked: !peak
				};
			});
		}

		const cfgRows: TableRow[] = dashboard.filteredConfigs.map((c) => {
			const m = MODEL_MAP[c.modelId];
			const q = getConfigQuota(c, plan);
			return {
				modelId: m.id,
				modelName: m.name,
				provider: m.provider,
				effort: c.effort,
				aaName: c.aaName,
				score: c.score,
				effSpeed: getEffSpeed(c, speed),
				directSpeed: c.tokPerSecDirect,
				effTime: getEffTime(c, speed),
				directTime: c.timeDirect,
				tokensTotal: c.tokensTotal,
				tokensAnswer: c.tokensAnswer,
				tokensReasoning: c.tokensReasoning,
				req: q.req,
				monthlyTasks: getConfigMonthlyTasks(c, plan),
				limit: q.limit,
				costRatio: Number.isFinite(q.req) ? getConfigCostRatio(c, plan) : 0,
				quotaFactor: c.quotaFactor,
				effortIsDefault: c.effort === c.defaultEffort || c.effort === 'standard',
				m,
				unbenchmarked: false
			};
		});

		const unbenchRows: TableRow[] = dashboard.filteredModels
			.filter((m) => !PEAK_BY_MODEL[m.id])
			.map((m) => {
				const q = getQuota(m, plan);
				return {
					modelId: m.id,
					modelName: m.name,
					provider: m.provider,
					effort: '—',
					aaName: 'Not in AA chart',
					score: null,
					effSpeed: null,
					directSpeed: null,
					effTime: null,
					directTime: null,
					tokensTotal: null,
					tokensAnswer: null,
					tokensReasoning: null,
					req: q.req,
					monthlyTasks: getMonthlyTasks(m, plan),
					limit: q.limit,
					costRatio: Number.isFinite(q.req) ? getCostRatio(m, plan) : 0,
					quotaFactor: 1,
					effortIsDefault: true,
					m,
					unbenchmarked: true
				};
			});

		return cfgRows.concat(unbenchRows);
	});

	const cols = $derived.by((): Array<{ key: SortKey; label: string }> => {
		const shortPlan = dashboard.plan === 'go' ? 'Go' : 'Go+';
		return [
			{ key: 'modelName', label: 'Model' },
			{ key: 'effort', label: 'AA Config' },
			{ key: 'score', label: 'Intelligence' },
			{ key: 'effSpeed', label: dashboard.opencodeSpeed ? 'Speed (Go tok/s)' : 'Speed (Direct tok/s)' },
			{ key: 'effTime', label: 'Time / Task' },
			{ key: 'tokensTotal', label: 'Tokens (Ans / Rsn)' },
			{ key: 'req', label: `${shortPlan} Req / 5hr` },
			{ key: 'monthlyTasks', label: `${shortPlan} Tasks / Month` },
			{ key: 'limit', label: `${shortPlan} Monthly Cap` },
			{ key: 'costRatio', label: 'Cap ÷ 5h Req' }
		];
	});

	const sortedRows = $derived.by(() => {
		const dir = dashboard.sortDir === 'asc' ? 1 : -1;
		const col = dashboard.sortCol;
		return rows.slice().sort((a, b) => {
			const va = a[col];
			const vb = b[col];
			if (va == null && vb == null) return 0;
			if (va == null) return 1;
			if (vb == null) return -1;
			if (typeof va === 'string' && typeof vb === 'string') return va.localeCompare(vb) * dir;
			if (va === Infinity && vb === Infinity) return 0;
			if (va === Infinity) return dir;
			if (vb === Infinity) return -dir;
			return ((va as number) - (vb as number)) * dir;
		});
	});
</script>

<ChartCard
	id="sec-table"
	index="06"
	title="Full OpenCode Go comparison matrix"
	subtitle="Click any column header to sort, or click any row to highlight that model across the scatter plot and bar charts."
>
	{#snippet tools()}
		<SegmentedControl
			options={[
				{ value: 'all', label: 'All configs' },
				{ value: 'models', label: 'Models only' }
			]}
			value={dashboard.tableMode}
			onchange={(v) => (dashboard.tableMode = v as TableMode)}
			ariaLabel="Table mode"
		/>
		<span class="card-meta">{sortedRows.length} rows</span>
	{/snippet}

	<div class="table-wrap">
		<table>
			<caption class="sr-only">
				OpenCode Go model comparison against Artificial Analysis benchmarks and request quotas
			</caption>
			<thead>
				<tr>
					{#each cols as col (col.key)}
						<th
							class:sorted={dashboard.sortCol === col.key}
							class:num={col.key !== 'modelName' && col.key !== 'effort' && col.key !== 'score'}
							aria-sort={dashboard.sortCol === col.key
								? dashboard.sortDir === 'desc'
									? 'descending'
									: 'ascending'
								: 'none'}
						>
							<button type="button" class="th-btn" onclick={() => dashboard.setSort(col.key)}>
								{col.label}{dashboard.sortCol === col.key
									? dashboard.sortDir === 'desc'
										? ' ▼'
										: ' ▲'
									: ''}
							</button>
						</th>
					{/each}
				</tr>
			</thead>
			<tbody>
				{#each sortedRows as r (r.modelId + '|' + r.aaName + '|' + r.effort)}
					{@const pColor = providerChartColor(r.m.provider, dashboard.dark)}
					{@const isSel = dashboard.selectedModelId === r.m.id}
					<tr
						class:selected-row={isSel}
						class:unbenchmarked={r.unbenchmarked}
						style="cursor: pointer;"
						tabindex="0"
						onclick={() => dashboard.toggleModel(r.m.id)}
						onkeydown={(e) => {
							if (e.key === 'Enter' || e.key === ' ') {
								e.preventDefault();
								dashboard.toggleModel(r.m.id);
							}
						}}
					>
						<td>
							<div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
								<ProviderDot provider={r.m.provider} />
								<strong>{modelDisplayName(r.modelName, r.aaName)}</strong>
								{#if r.m.selfHosted}<Badge variant="hw">0.5× HW</Badge>{/if}
								{#if r.m.isNew}<Badge variant="new">New</Badge>{/if}
								{#if r.m.limitedRegions}<Badge variant="region">Ltd Regions</Badge>{/if}
								{#if r.m.limitedTime}<Badge variant="free">Ltd Time</Badge>{/if}
							</div>
							<span class="sub-val" style="margin-left: 17px;">{r.m.provider}</span>
						</td>
						<td><span class="mono" style="font-size: 11.5px; color: var(--text-muted);">{r.aaName}</span></td>
						<td>
							{#if r.score != null}
								<div class="score-bar-cell">
									<span class="mono" style="font-weight: 700; min-width: 20px;">{r.score}</span>
									<div class="mini-track">
										<div
											class="mini-fill"
											style:width="{(r.score / 51) * 100}%"
											style:background={pColor}
										></div>
									</div>
								</div>
							{:else}
								<span style="color: var(--text-subtle);">—</span>
							{/if}
						</td>
						<td class="num">
							{#if r.effSpeed != null}
								<span
									class="mono"
									style="font-weight: 700; {r.m.selfHosted && dashboard.opencodeSpeed
										? 'color: var(--amber);'
										: ''}">{r.effSpeed.toFixed(1)}</span
								>
								{#if r.m.selfHosted}
									<span class="sub-val"
										>{dashboard.opencodeSpeed
											? `Direct: ${r.directSpeed?.toFixed(1)}`
											: `Go: ${((r.directSpeed ?? 0) * 0.5).toFixed(1)}`}</span
									>
								{/if}
							{:else}
								<span style="color: var(--text-subtle);">—</span>
							{/if}
						</td>
						<td class="num">
							{#if r.effTime != null}
								<span class="mono">{r.effTime.toFixed(1)}m</span>
								{#if r.m.selfHosted && dashboard.opencodeSpeed}
									<span class="sub-val">Direct: {r.directTime?.toFixed(1)}m</span>
								{/if}
							{:else}
								<span style="color: var(--text-subtle);">—</span>
							{/if}
						</td>
						<td class="num">
							{#if r.tokensTotal != null}
								<span class="mono" style="font-weight: 600;">{r.tokensTotal}k</span>
								<span class="sub-val">{r.tokensAnswer}k / {r.tokensReasoning}k</span>
							{:else}
								<span style="color: var(--text-subtle);">—</span>
							{/if}
						</td>
						<td class="mono num" style="font-weight: 700; {r.req === Infinity ? 'color: var(--emerald);' : ''}">
							{fmtNum(r.req)}
							<span class="sub-val">
								{r.quotaFactor != null && r.quotaFactor !== 1
									? `×${r.quotaFactor.toFixed(2)} vs default`
									: r.unbenchmarked
										? 'listing'
										: r.effortIsDefault === false
											? 'single AA level'
											: 'default effort'}
							</span>
						</td>
						<td class="mono num" style="font-weight: 700; color: var(--accent-strong);">{fmtNum(r.monthlyTasks)}</td>
						<td class="mono num">{fmtLimit(r.limit)}</td>
						<td class="mono num" style="color: var(--text-subtle);">
							{r.req === Infinity ? 'Free' : '$' + r.costRatio.toFixed(4)}
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>

	<details class="data-notes">
		<summary>Data notes &amp; derivation</summary>
		<div class="notes-body">
			<p class="footer-note">
				<strong>Notes on data &amp; derivations:</strong>
		(1) All 31 model quotas, monthly dollar caps, and labels (<code>New</code>, <code>Limited regions</code>,
		<code>Limited time</code>) are transcribed directly from the OpenCode Console.
		(2) All 35 Artificial Analysis Intelligence Index scores, task completion times, and Answer/Reasoning output
		token splits are transcribed directly from the 3 Artificial Analysis charts.
		(3) End-to-end output speed is computed directly as <code>(Output Tokens × 1000) / (Minutes × 60)</code>. When
		<strong>OpenCode Go (0.5× Self-Hosted)</strong> mode is active, <code>DeepSeek V4.1 Flash 1017</code>,
		<code>GLM-5.3</code>, and <code>Kimi K3.1 Pro</code> are scaled to <code>0.5× tok/s</code> and
		<code>2.0× min/task</code>.
		(4) 9 OpenCode Go models (<code>MiniMax M4</code>, <code>Hy4 preview</code>, <code>MiMo-V2.6-Pro</code>,
		<code>Claude Haiku 5.5</code>, <code>Hy3</code>, <code>Qwen3.7 Plus</code>, <code>LongCat-2.5</code>,
		<code>Muse Spark 1.2 Contributor</code>, <code>Iceman Contributor Free</code>) are shown in the Quota chart and
		table with AA fields marked <code>—</code> because they do not appear in the 3 AA chart screenshots.
		(5) <code>GPT-6 Luna (medium)</code> (20k total, 11k reasoning labeled) uses <code>9k</code> answer;
		<code>GPT-6 Luna (low)</code> (3k total, split unlabeled in AA chart) uses an estimated
		<code>2k reasoning / 1k answer</code> visual split.
		(6) Estimated tasks per month = <code>5 × requests per 5 hours</code>, derived from OpenCode Go's usage limits of
		<strong>20% per 5 hours, 50% per week, 100% per month</strong>. Weekly tasks =
		<code>2.5 × requests per 5 hours</code>.
		(7) OpenCode publishes one <code>est. req / 5hr</code> per model, treated here as the model's
		<strong>default reasoning effort</strong> (AA/provider docs checked 2026-12-04):
		<code>Gemini 4 Argon: medium</code>, <code>GLM-5.4: max</code>, <code>Grok 4.7: high</code>,
		<code>GLM-5.3: max</code>, <code>DeepSeek V4.1 Flash: high</code>, <code>GPT-6 Luna: medium</code>, and
		<code>DeepSeek V4 Pro: high</code>. For AA thinking levels not individually listed by OpenCode,
		<code>req_level = req_default × (tokens_default ÷ tokens_level)</code> using weighted output tokens per task; the
				monthly dollar cap is unchanged. Single-config models keep their listing quota.
			</p>
		</div>
	</details>
</ChartCard>

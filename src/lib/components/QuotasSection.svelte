<script lang="ts">
	import { PEAK_BY_MODEL } from '#lib/data/benchmarks';
	import {
		fmtCompact,
		getConfigQuota,
		getCostRatio,
		getQuota,
		shortLabel
	} from '#lib/metrics';
	import { dashboard } from '#lib/state/dashboard.svelte.ts';
	import { buildConfigTooltip, buildModelTooltip } from '#lib/state/tooltip.svelte.ts';
	import type { ChartRow, QuotaSort } from '#lib/types';
	import ChartCard from './ChartCard.svelte';
	import ColumnChart from './ColumnChart.svelte';
	import ScaleBadge from './ScaleBadge.svelte';
	import SegmentedControl from './SegmentedControl.svelte';

	const quotaRows = $derived.by((): { title: string; subtitle: string; rows: ChartRow[] } => {
		const plan = dashboard.plan;
		const planLabel = dashboard.planLabel;
		const sort = dashboard.quotaSort;

		if (dashboard.quotaMode === 'configs') {
			const cfgs = dashboard.filteredConfigsAllEffort;
			const sortedCfgs = cfgs.slice().sort((a, b) => {
				const qa = getConfigQuota(a, plan);
				const qb = getConfigQuota(b, plan);
				const ra = Number.isFinite(qa.req) ? qa.limit / qa.req : Infinity;
				const rb = Number.isFinite(qb.req) ? qb.limit / qb.req : Infinity;
				if (sort === 'req') {
					if (qa.req === qb.req) return b.score - a.score;
					return qa.req - qb.req;
				}
				if (sort === 'limit') {
					if (qa.limit === qb.limit) return qa.req - qb.req;
					return qa.limit - qb.limit;
				}
				if (sort === 'score') return b.score - a.score || qb.req - qa.req;
				return rb - ra;
			});

			return {
				title: `OpenCode ${planLabel} request quotas — ${cfgs.length} AA thinking levels`,
				subtitle:
					"Computed per Artificial Analysis configuration. OpenCode's listing quota is the model's default-effort anchor; other levels scale by inverse total output tokens per task. Monthly dollar caps are unchanged.",
				rows: sortedCfgs.map((c) => {
					const q = getConfigQuota(c, plan);
					const val =
						sort === 'limit'
							? q.limit
							: sort === 'costRatio'
								? Number.isFinite(q.req)
									? q.limit / q.req
									: Infinity
								: q.req;
					return {
						modelId: c.modelId,
						provider: c.provider,
						label: shortLabel(c.aaName),
						val,
						selfHosted: c.selfHosted,
						tooltip: buildConfigTooltip(c)
					};
				})
			};
		}

		const models = dashboard.filteredModels;
		const sortedModels = models.slice().sort((a, b) => {
			const qa = getQuota(a, plan);
			const qb = getQuota(b, plan);
			if (sort === 'req') {
				if (qa.req === qb.req) {
					return (PEAK_BY_MODEL[b.id]?.score || 0) - (PEAK_BY_MODEL[a.id]?.score || 0);
				}
				return qa.req - qb.req;
			}
			if (sort === 'limit') {
				if (qa.limit === qb.limit) return qa.req - qb.req;
				return qa.limit - qb.limit;
			}
			if (sort === 'score') {
				const sa = PEAK_BY_MODEL[a.id]?.score ?? -1;
				const sb = PEAK_BY_MODEL[b.id]?.score ?? -1;
				return sb - sa || qb.req - qa.req;
			}
			return getCostRatio(b, plan) - getCostRatio(a, plan);
		});

		return {
			title: `OpenCode ${planLabel} request quotas — ${models.length} included models`,
			subtitle:
				"Estimated requests per 5 hours and monthly dollar allowance from OpenCode Console, using each model's default reasoning effort. Switch to AA levels to see computed quotas for every benchmarked configuration.",
			rows: sortedModels.map((m) => {
				const q = getQuota(m, plan);
				const val =
					sort === 'limit'
						? q.limit
						: sort === 'costRatio'
							? Number.isFinite(q.req)
								? getCostRatio(m, plan)
								: Infinity
							: q.req;
				return {
					modelId: m.id,
					provider: m.provider,
					label: m.name,
					val,
					selfHosted: m.selfHosted,
					tooltip: buildModelTooltip(m)
				};
			})
		};
	});

	const options = $derived({
		allowLog: true,
		fmtVal: (v: number): string => {
			if (v === Infinity) return '∞';
			if (dashboard.quotaSort === 'limit') return '$' + v;
			if (dashboard.quotaSort === 'costRatio') return '$' + v.toFixed(3);
			return fmtCompact(v);
		},
		fmtTick: (v: number): string => {
			if (dashboard.quotaSort === 'limit') return '$' + fmtCompact(v);
			if (dashboard.quotaSort === 'costRatio') return '$' + v.toFixed(2);
			return fmtCompact(v);
		}
	});
</script>

<ChartCard id="sec-quotas" index="05" title={quotaRows.title} subtitle={quotaRows.subtitle}>
	{#snippet tools()}
		<SegmentedControl
			options={[
				{ value: 'configs', label: `AA levels (${dashboard.filteredConfigsAllEffort.length})` },
				{ value: 'models', label: `Listing (${dashboard.filteredModels.length})` }
			]}
			value={dashboard.quotaMode}
			onchange={(v) => (dashboard.quotaMode = v as 'configs' | 'models')}
			ariaLabel="Quota data mode"
		/>
		<SegmentedControl
			options={[
				{ value: 'req', label: 'Req / 5hr' },
				{ value: 'limit', label: 'Monthly cap' },
				{ value: 'score', label: 'AA score' },
				{ value: 'costRatio', label: '$ / req' }
			]}
			value={dashboard.quotaSort}
			onchange={(v) => (dashboard.quotaSort = v as QuotaSort)}
			ariaLabel="Quota sort order"
		/>
		<ScaleBadge label={`${dashboard.logScale ? 'Log₁₀' : 'Linear'} scale`} isLog={dashboard.logScale} />
	{/snippet}
	<div class="chart-scroll">
		<ColumnChart rows={quotaRows.rows} {options} />
	</div>
</ChartCard>

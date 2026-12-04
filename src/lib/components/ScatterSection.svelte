<script lang="ts">
	import { dashboard } from '#lib/state/dashboard.svelte.ts';
	import type { LabelMode, ScatterMode } from '#lib/types';
	import ChartCard from './ChartCard.svelte';
	import CheckPill from './CheckPill.svelte';
	import ScaleBadge from './ScaleBadge.svelte';
	import ScatterChart from './ScatterChart.svelte';
	import SegmentedControl from './SegmentedControl.svelte';

	const copy = $derived.by(() => {
		const mode = dashboard.scatterX;
		const planLabel = dashboard.planLabel;
		const opencodeSpeed = dashboard.opencodeSpeed;
		const titles: Record<ScatterMode, string> = {
			monthly: `Intelligence Index vs. ${planLabel} Tasks per Month`,
			speed: 'Intelligence Index vs. End-to-End Output Speed (tok/s)',
			quota: `Intelligence Index vs. ${planLabel} Quota (Est. req / 5 hr)`,
			time: 'Intelligence Index vs. Time per Task (minutes)',
			tokens: 'Intelligence Index vs. Output Tokens per Task (k)'
		};
		const xLabels: Record<ScatterMode, string> = {
			monthly: `Est. ${planLabel} Tasks per Month at AA effort (5 × computed req / 5 hr) — Higher is more generous →`,
			speed: `End-to-End Output Speed (tok/s) — ${opencodeSpeed ? 'OpenCode Go Effective (0.5× Self-Hosted)' : 'Direct AA (1×)'} — Higher is faster →`,
			quota: `${planLabel} Est. Requests per 5 Hours at AA thinking level — Higher is more generous →`,
			time: 'Minutes per Intelligence Index Task — ← Faster (lower is better)',
			tokens: 'Output Tokens per Task (k) — ← More token-efficient (lower is better)'
		};
		const subtitles: Record<ScatterMode, string> = {
			monthly:
				"Monthly tasks = 5 × the level's requests per 5 hours. OpenCode's listing quota is the model's default-effort anchor; other AA thinking levels are scaled by inverse output tokens per task.",
			speed:
				'Pareto frontier highlights non-dominated models. Hollow dashed rings show Direct AA (1×) speed pointing to OpenCode Go (0.5×) effective speed.',
			quota:
				'OpenCode publishes one listing quota per model at its default effort. Other AA thinking levels are computed as req_default × (tokens_default ÷ tokens_level); monthly dollar caps are unchanged.',
			time: 'Minutes per Intelligence Index task. Pareto frontier highlights non-dominated models (faster and smarter).',
			tokens:
				'Output tokens per Intelligence Index task; lower is more token-efficient. Pareto frontier highlights non-dominated models.'
		};
		return { title: titles[mode], xLabel: xLabels[mode], subtitle: subtitles[mode] };
	});
</script>

<ChartCard id="sec-scatter" title={copy.title} subtitle={copy.subtitle}>
	{#snippet tools()}
		<SegmentedControl
			options={[
				{ value: 'monthly', label: 'vs. Tasks / Month' },
				{ value: 'speed', label: 'vs. Speed (tok/s)' },
				{ value: 'quota', label: 'vs. Quota (req/5hr)' },
				{ value: 'time', label: 'vs. Time (min)' },
				{ value: 'tokens', label: 'vs. Output Tokens' }
			]}
			value={dashboard.scatterX}
			onchange={(v) => (dashboard.scatterX = v as ScatterMode)}
			ariaLabel="Scatter x-axis"
		/>
		<SegmentedControl
			options={[
				{ value: 'smart', label: 'Smart Labels' },
				{ value: 'all', label: 'All Labels' },
				{ value: 'hover', label: 'Hover Only' }
			]}
			value={dashboard.labelMode}
			onchange={(v) => (dashboard.labelMode = v as LabelMode)}
			ariaLabel="Scatter label mode"
		/>
		<CheckPill checked={dashboard.showPareto} onchange={(v) => (dashboard.showPareto = v)}>
			Pareto Frontier
		</CheckPill>
		<ScaleBadge label={`X: ${dashboard.logScale ? 'Log₁₀' : 'Linear'} · Y: Linear`} isLog={dashboard.logScale} />
	{/snippet}

	{#snippet legend()}
		<div class="legend-row">
			<span class="legend-item">
				<span
					class="legend-swatch"
					style="background: none; border: 2px dashed var(--amber); width: 12px; height: 12px;"></span
				> Self-Hosted 0.5× Model
			</span>
			{#if (dashboard.scatterX === 'speed' || dashboard.scatterX === 'time') && dashboard.opencodeSpeed}
				<span class="legend-item">
					<span
						class="legend-swatch"
						style="background: none; border: 2px dashed var(--text-subtle);"></span
					> Direct AA (1×) → OpenCode Go (0.5×)
				</span>
			{/if}
			{#if dashboard.scatterX === 'monthly'}
				<span class="legend-item" style="color: var(--text-subtle);">5h quota × 5 = monthly · × 2.5 = weekly</span>
			{/if}
			<span class="legend-item">
				<span style="display: inline-block; width: 20px; border-top: 2px dashed var(--accent);"></span> Pareto Frontier
			</span>
			<span class="legend-item" style="color: var(--text-subtle);">
				Showing {dashboard.filteredConfigs.length} configurations · Click a dot to highlight
			</span>
		</div>
	{/snippet}

	<ScatterChart xLabel={copy.xLabel} />
</ChartCard>

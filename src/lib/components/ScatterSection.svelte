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
			monthly: `Intelligence vs. ${planLabel} tasks per month`,
			speed: 'Intelligence vs. end-to-end output speed',
			quota: `Intelligence vs. ${planLabel} quota`,
			time: 'Intelligence vs. time per task',
			tokens: 'Intelligence vs. output tokens'
		};
		const xLabels: Record<ScatterMode, string> = {
			monthly: `Est. ${planLabel} tasks per month at AA effort (5 × computed req / 5 hr) — higher is more generous`,
			speed: `End-to-end output speed (tok/s) — ${opencodeSpeed ? 'OpenCode Go effective (0.5× self-hosted)' : 'Direct AA (1×)'} — higher is faster`,
			quota: `${planLabel} est. requests per 5 hours at AA thinking level — higher is more generous`,
			time: 'Minutes per Intelligence Index task — lower is faster',
			tokens: 'Output tokens per task (k) — lower is more token-efficient'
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

<ChartCard id="sec-scatter" index="02" title={copy.title} subtitle={copy.subtitle}>
	{#snippet tools()}
		<SegmentedControl
			options={[
				{ value: 'monthly', label: 'Tasks / month' },
				{ value: 'speed', label: 'Speed' },
				{ value: 'quota', label: 'Quota' },
				{ value: 'time', label: 'Time' },
				{ value: 'tokens', label: 'Tokens' }
			]}
			value={dashboard.scatterX}
			onchange={(v) => (dashboard.scatterX = v as ScatterMode)}
			ariaLabel="Scatter x-axis"
		/>
		<SegmentedControl
			options={[
				{ value: 'smart', label: 'Smart labels' },
				{ value: 'all', label: 'All labels' },
				{ value: 'hover', label: 'Hover only' }
			]}
			value={dashboard.labelMode}
			onchange={(v) => (dashboard.labelMode = v as LabelMode)}
			ariaLabel="Scatter label mode"
		/>
		<CheckPill checked={dashboard.showPareto} onchange={(v) => (dashboard.showPareto = v)}>
			Pareto
		</CheckPill>
		<ScaleBadge label={`X: ${dashboard.logScale ? 'Log₁₀' : 'Linear'} · Y: Linear`} isLog={dashboard.logScale} />
	{/snippet}

	{#snippet legend()}
		<div class="legend-row">
			<span class="legend-item">
				<span class="legend-swatch legend-swatch--ring"></span> Self-hosted 0.5× model
			</span>
			{#if (dashboard.scatterX === 'speed' || dashboard.scatterX === 'time') && dashboard.opencodeSpeed}
				<span class="legend-item">
					<span class="legend-swatch legend-swatch--direct"></span> Direct AA (1×) → Go (0.5×)
				</span>
			{/if}
			{#if dashboard.scatterX === 'monthly'}
				<span class="legend-item legend-note">5h quota × 5 = monthly · × 2.5 = weekly</span>
			{/if}
			<span class="legend-item">
				<span class="legend-swatch legend-swatch--line"></span> Pareto frontier
			</span>
			<span class="legend-item legend-note">
				Showing {dashboard.filteredConfigs.length} configurations · click a dot to highlight
			</span>
		</div>
	{/snippet}

	<ScatterChart xLabel={copy.xLabel} />
</ChartCard>

<script lang="ts">
	import { onMount } from 'svelte';
	import { fmtCompact, getEffSpeed, getEffTime, round1 } from '#lib/metrics';
	import { dashboard } from '#lib/state/dashboard.svelte.ts';
	import { buildConfigTooltip } from '#lib/state/tooltip.svelte.ts';
	import type { PerformanceTab } from '#lib/types';
	import ChartCard from './ChartCard.svelte';
	import ColumnChart from './ColumnChart.svelte';
	import ScaleBadge from './ScaleBadge.svelte';
	import SegmentedControl from './SegmentedControl.svelte';

	const tabs: Array<{ value: PerformanceTab; label: string; anchor: string }> = [
		{ value: 'speed', label: 'Output Speed (tok/s)', anchor: 'sec-speed' },
		{ value: 'time', label: 'Time per Task', anchor: 'sec-time' },
		{ value: 'tokens', label: 'Output Tokens', anchor: 'sec-tokens' }
	];

	const anchors: Record<string, PerformanceTab> = {
		'#sec-speed': 'speed',
		'#sec-time': 'time',
		'#sec-tokens': 'tokens'
	};

	/** Jump-nav links still point at the individual metrics — select the matching tab. */
	function syncTabFromHash() {
		const tab = anchors[window.location.hash];
		if (tab) dashboard.performanceTab = tab;
	}

	onMount(() => {
		syncTabFromHash();
		window.addEventListener('hashchange', syncTabFromHash);
		return () => window.removeEventListener('hashchange', syncTabFromHash);
	});

	const speedRows = $derived(
		dashboard.filteredConfigs
			.slice()
			.sort((a, b) => getEffSpeed(b, dashboard.opencodeSpeed) - getEffSpeed(a, dashboard.opencodeSpeed))
			.map((c) => ({
				modelId: c.modelId,
				provider: c.provider,
				label: c.aaName,
				val: round1(getEffSpeed(c, dashboard.opencodeSpeed)),
				ghostVal:
					c.selfHosted && dashboard.opencodeSpeed ? round1(c.tokPerSecDirect) : null,
				selfHosted: c.selfHosted,
				tooltip: buildConfigTooltip(c)
			}))
	);

	const timeRows = $derived(
		dashboard.filteredConfigs
			.slice()
			.sort((a, b) => getEffTime(a, dashboard.opencodeSpeed) - getEffTime(b, dashboard.opencodeSpeed))
			.map((c) => ({
				modelId: c.modelId,
				provider: c.provider,
				label: c.aaName,
				val: round1(getEffTime(c, dashboard.opencodeSpeed)),
				ghostVal: c.selfHosted && dashboard.opencodeSpeed ? c.timeDirect : null,
				selfHosted: c.selfHosted,
				tooltip: buildConfigTooltip(c)
			}))
	);

	const tokenRows = $derived(
		dashboard.filteredConfigs
			.slice()
			.sort((a, b) => a.tokensTotal - b.tokensTotal || a.score - b.score)
			.map((c) => ({
				modelId: c.modelId,
				provider: c.provider,
				label: c.aaName,
				val: c.tokensTotal,
				tokensAnswer: c.tokensAnswer,
				tokensReasoning: c.tokensReasoning,
				splitEstimated: c.splitEstimated,
				selfHosted: c.selfHosted,
				tooltip: buildConfigTooltip(c)
			}))
	);

	const active = $derived(dashboard.performanceTab);

	const title = $derived(
		active === 'speed'
			? 'End-to-End Output Speed (tok/s)'
			: active === 'time'
				? 'Time per Intelligence Index Task (minutes)'
				: 'Output Tokens per Intelligence Index Task'
	);

	const subtitle = $derived(
		active === 'speed'
			? dashboard.opencodeSpeed
				? 'Derived from AA Output Tokens ÷ (Time per Task × 60). Self-hosted models show effective OpenCode Go speed (solid, 0.5×) and Direct 1× reference cap (outlined).'
				: 'Derived from AA Output Tokens ÷ (Time per Task × 60). Currently showing Direct 1× AA inference speeds for all models.'
			: active === 'time'
				? dashboard.opencodeSpeed
					? 'Minutes per Intelligence Index task (lower is better). Amber dashed extension on self-hosted models shows the 2× completion time on OpenCode Go hardware.'
					: 'Minutes per Intelligence Index task at direct AA endpoints (lower is better).'
				: 'Weighted average output tokens per task, stacked by Reasoning tokens (lighter bottom) and Answer tokens (darker top), matching the Artificial Analysis breakdown.'
	);
</script>

<ChartCard id="sec-performance" {title} {subtitle}>
	{#snippet tools()}
		<ScaleBadge label={`Scale: ${dashboard.logScale ? 'Log₁₀' : 'Linear'}`} isLog={dashboard.logScale} />
	{/snippet}
	<div class="perf-switch">
		<SegmentedControl
			options={tabs.map((tab) => ({ value: tab.value, label: tab.label, id: tab.anchor }))}
			value={active}
			onchange={(v) => (dashboard.performanceTab = v as PerformanceTab)}
			ariaLabel="Performance metric"
		/>
	</div>

	{#if active === 'tokens'}
		<div class="legend-row">
			<span class="legend-item">
				<span class="legend-swatch" style="background: #334155;"></span> Answer (Top)
			</span>
			<span class="legend-item">
				<span class="legend-swatch" style="background: #94a3b8;"></span> Reasoning (Bottom)
			</span>
		</div>
	{/if}

	<div class="chart-scroll">
		{#if active === 'speed'}
			<ColumnChart
				rows={speedRows}
				options={{
					allowLog: true,
					fmtVal: (v) => (v >= 100 ? String(Math.round(v)) : v.toFixed(1)),
					fmtTick: (v) => fmtCompact(v)
				}}
			/>
		{:else if active === 'time'}
			<ColumnChart
				rows={timeRows}
				options={{
					allowLog: true,
					fmtVal: (v) => v.toFixed(1),
					fmtTick: (v) => fmtCompact(v)
				}}
			/>
		{:else}
			<ColumnChart
				rows={tokenRows}
				options={{
					allowLog: true,
					stackedTokens: true,
					fmtTick: (v) => `${fmtCompact(v)}k`
				}}
			/>
		{/if}
	</div>
</ChartCard>

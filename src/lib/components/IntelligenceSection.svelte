<script lang="ts">
	import { dashboard } from '#lib/state/dashboard.svelte.ts';
	import { buildConfigTooltip } from '#lib/state/tooltip.svelte.ts';
	import ChartCard from './ChartCard.svelte';
	import ColumnChart from './ColumnChart.svelte';
	import ScaleBadge from './ScaleBadge.svelte';

	const rows = $derived(
		dashboard.filteredConfigs
			.slice()
			.sort((a, b) => b.score - a.score || a.timeDirect - b.timeDirect)
			.map((c) => ({
				modelId: c.modelId,
				provider: c.provider,
				label: c.aaName,
				val: c.score,
				selfHosted: c.selfHosted,
				tooltip: buildConfigTooltip(c)
			}))
	);
</script>

<ChartCard
	id="sec-intelligence"
	index="03"
	title="Intelligence Index score"
	subtitle={`Independently benchmarked Artificial Analysis score across all ${dashboard.configCount} evaluated model configurations (higher is better). Amber labels and markers flag OpenCode Go's 3 self-hosted hardware models.`}
>
	{#snippet tools()}
		<ScaleBadge label="Linear scale" />
	{/snippet}
	<div class="chart-scroll">
		<ColumnChart
			{rows}
			options={{
				allowLog: false,
				fixedMax: 55,
				fmtVal: (v) => String(v),
				fmtTick: (v) => String(v)
			}}
		/>
	</div>
</ChartCard>

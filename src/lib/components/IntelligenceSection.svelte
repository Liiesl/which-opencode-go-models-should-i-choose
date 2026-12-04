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
	title="Artificial Analysis Intelligence Index: Score"
	subtitle={`Independently benchmarked Intelligence Index score across all ${dashboard.configCount} evaluated model configurations (higher is better). Highlighted borders mark OpenCode Go's 3 self-hosted hardware models.`}
>
	{#snippet tools()}
		<ScaleBadge label="Linear (0–55)" />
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

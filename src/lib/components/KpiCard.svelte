<script lang="ts">
	import { providerChartColor } from '#lib/data/providers';
	import { dashboard } from '#lib/state/dashboard.svelte.ts';
	import ProviderDot from './ProviderDot.svelte';

	let {
		index,
		label,
		name,
		provider,
		value,
		sub
	}: {
		index: string;
		label: string;
		name: string;
		provider: string;
		value: string;
		sub: string;
	} = $props();

	const color = $derived(providerChartColor(provider, dashboard.dark));
</script>

<div class="kpi-card" style={`--provider: ${color};`}>
	<div class="kpi-card-top">
		<span class="kpi-index">{index}</span>
		<span class="kpi-label">{label}</span>
	</div>
	<div class="kpi-name">
		<ProviderDot {provider} />
		<span>{name}</span>
	</div>
	<div class="kpi-value">{value}</div>
	<div class="kpi-sub">{sub}</div>
</div>

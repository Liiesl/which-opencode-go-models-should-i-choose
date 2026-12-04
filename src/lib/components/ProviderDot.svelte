<script lang="ts">
	import { providerChartColor, providerIcon } from '#lib/data/providers';
	import { dashboard } from '#lib/state/dashboard.svelte.ts';

	let { provider }: { provider: string } = $props();

	const icon = $derived(providerIcon(provider, dashboard.dark));
	const color = $derived(providerChartColor(provider, dashboard.dark));
</script>

{#if icon}
	<img class="provider-dot" src={icon} alt="" aria-hidden="true" />
{:else}
	<span class="provider-dot" style:background={color}></span>
{/if}

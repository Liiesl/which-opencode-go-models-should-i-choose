<script lang="ts">
	import { PROVIDERS, providerIcon } from '#lib/data/providers';
	import { dashboard } from '#lib/state/dashboard.svelte.ts';
	import Badge from './Badge.svelte';
	import ProviderDot from './ProviderDot.svelte';

	let {
		name,
		provider,
		score,
		note,
		speedLabel,
		speed,
		speedDetail,
		quotaLabel,
		quota,
		limit
	}: {
		name: string;
		provider: string;
		score: number;
		note: string;
		speedLabel: string;
		speed: string;
		speedDetail: string;
		quotaLabel: string;
		quota: string;
		limit: string;
	} = $props();

	const logo = $derived(providerIcon(provider, dashboard.dark));
	const short = $derived(PROVIDERS[provider]?.short ?? provider.slice(0, 2));
</script>

<div class="trio-card">
	<div class="trio-head">
		<div class="trio-name">
			<ProviderDot {provider} />
			{name}
		</div>
		<Badge variant="hw">0.5× self-hosted</Badge>
	</div>
	<div class="trio-meter" aria-hidden="true">
		<span style="width: {(score / 55) * 100}%;"></span>
	</div>
	<div class="trio-stats">
		<div class="stat-box">
			<div class="k">AA score</div>
			<div class="v">{score} pts</div>
			<div class="d">{note}</div>
		</div>
		<div class="stat-box">
			<div class="k">{speedLabel}</div>
			<div class="v">{speed}</div>
			<div class="d">{speedDetail}</div>
		</div>
		<div class="stat-box">
			<div class="k">{quotaLabel}</div>
			<div class="v">{quota}</div>
			<div class="d">{limit}</div>
		</div>
	</div>

	{#if logo}
		<img class="trio-logo" src={logo} alt="" aria-hidden="true" />
	{:else}
		<span class="trio-logo trio-logo--mono" aria-hidden="true">{short}</span>
	{/if}
</div>

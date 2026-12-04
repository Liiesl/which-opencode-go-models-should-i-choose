<script lang="ts">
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
</script>

<div class="trio-card">
	<div class="trio-head">
		<div class="trio-name">
			<ProviderDot {provider} />
			{name}
		</div>
		<Badge variant="hw">0.5× Self-Hosted</Badge>
	</div>
	<div class="trio-stats">
		<div class="stat-box">
			<div class="k">AA Score</div>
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
</div>

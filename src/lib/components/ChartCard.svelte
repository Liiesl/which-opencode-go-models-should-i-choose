<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		id,
		title,
		subtitle,
		tools,
		legend,
		children
	}: {
		id?: string;
		title: string;
		subtitle?: string;
		tools?: Snippet;
		legend?: Snippet;
		children: Snippet;
	} = $props();
</script>

<section class="card" {id}>
	<div class="card-header">
		<div>
			<h2 class="card-title">{title}</h2>
			{#if subtitle}<p class="card-subtitle">{subtitle}</p>{/if}
		</div>
		{#if tools}<div class="card-tools">{@render tools()}</div>{/if}
	</div>
	{#if legend}{@render legend()}{/if}
	{@render children()}
</section>

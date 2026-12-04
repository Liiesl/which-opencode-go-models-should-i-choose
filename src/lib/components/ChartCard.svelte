<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		id,
		index,
		title,
		subtitle,
		tools,
		legend,
		children
	}: {
		id?: string;
		index?: string;
		title: string;
		subtitle?: string;
		tools?: Snippet;
		legend?: Snippet;
		children: Snippet;
	} = $props();
</script>

<section class="card" {id}>
	<header class="card-header">
		<div class="card-heading">
			{#if index}<span class="section-index">{index}</span>{/if}
			<div>
				<h2 class="card-title">{title}</h2>
				{#if subtitle}<p class="card-subtitle">{subtitle}</p>{/if}
			</div>
		</div>
		{#if tools}<div class="card-tools">{@render tools()}</div>{/if}
	</header>
	<div class="card-body">
		{#if legend}{@render legend()}{/if}
		{@render children()}
	</div>
</section>

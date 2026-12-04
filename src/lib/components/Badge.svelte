<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		variant = 'hw',
		children
	}: { variant?: 'hw' | 'new' | 'region' | 'free'; children: Snippet } = $props();
</script>

<span class="badge badge-{variant}">{@render children()}</span>

<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		checked,
		onchange,
		children
	}: {
		checked: boolean;
		onchange: (checked: boolean) => void;
		children: Snippet;
	} = $props();
</script>

<label class="check-pill" class:active={checked}>
	<input type="checkbox" {checked} onchange={(e) => onchange(e.currentTarget.checked)} />
	{@render children()}
</label>

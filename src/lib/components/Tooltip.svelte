<script lang="ts">
	import { tooltip } from '#lib/state/tooltip.svelte.ts';

	let el: HTMLDivElement | undefined = $state();
	let left = $state(0);
	let top = $state(0);
	let shown = $state(false);

	$effect(() => {
		const x = tooltip.x;
		const y = tooltip.y;
		const visible = tooltip.visible;
		const data = tooltip.data;
		if (!visible || !data || !el) {
			shown = false;
			return;
		}

		const pad = 14;
		const rect = el.getBoundingClientRect();
		let nx = x + pad;
		let ny = y + pad;
		if (nx + rect.width > window.innerWidth - 10) nx = x - rect.width - pad;
		if (ny + rect.height > window.innerHeight - 10) ny = y - rect.height - pad;
		left = Math.max(8, nx);
		top = Math.max(8, ny);
		shown = true;
	});
</script>

<div
	bind:this={el}
	class="tooltip"
	role="tooltip"
	style="left: {left}px; top: {top}px; opacity: {shown ? 1 : 0}; border-top-color: {tooltip.data?.providerColor ?? 'var(--accent)'};"
	aria-hidden={!tooltip.visible}
>
	{#if tooltip.data}
		<div class="tt-title">
			<span class="provider-dot" style:background={tooltip.data.providerColor}></span>
			<span>{tooltip.data.title}</span>
		</div>
		<div class="tt-sub">{tooltip.data.subtitle}</div>
		<div class="tt-grid">
			{#each tooltip.data.rows as row (row.k)}
				<span class="tt-k">{row.k}</span><span class="tt-v">{row.v}</span>
			{/each}
		</div>
		{#each tooltip.data.notes as note}
			<div class="tt-note">{note}</div>
		{/each}
	{/if}
</div>

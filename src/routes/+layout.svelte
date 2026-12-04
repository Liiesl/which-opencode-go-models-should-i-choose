<script lang="ts">
	import { onMount } from 'svelte';
	import '@fontsource-variable/inter';
	import '@fontsource/ibm-plex-mono/latin-400.css';
	import '@fontsource/ibm-plex-mono/latin-500.css';
	import '@fontsource/ibm-plex-mono/latin-600.css';
	import '@fontsource/ibm-plex-mono/latin-700.css';
	import favicon from '#lib/assets/favicon.svg';
	import { dashboard } from '#lib/state/dashboard.svelte.ts';
	import '../app.css';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
	let ready = $state(false);

	onMount(() => {
		dashboard.initTheme();
		ready = true;
	});

	$effect(() => {
		if (!ready) return;
		document.documentElement.classList.toggle('light', !dashboard.dark);
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<a class="skip-link" href="#main">Skip to benchmarks</a>

{@render children()}

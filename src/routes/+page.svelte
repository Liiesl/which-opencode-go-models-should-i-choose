<script lang="ts">
	import ControlsBar from '#lib/components/ControlsBar.svelte';
	import ComparisonTableSection from '#lib/components/ComparisonTableSection.svelte';
	import Header from '#lib/components/Header.svelte';
	import IntelligenceSection from '#lib/components/IntelligenceSection.svelte';
	import OverviewSection from '#lib/components/OverviewSection.svelte';
	import PerformanceSection from '#lib/components/PerformanceSection.svelte';
	import QuotasSection from '#lib/components/QuotasSection.svelte';
	import ScatterSection from '#lib/components/ScatterSection.svelte';
	import Tooltip from '#lib/components/Tooltip.svelte';
</script>

<svelte:head>
	<title>OpenCode Go Models — Intelligence, Speed &amp; Quota Benchmarks</title>
	<meta
		name="description"
		content="Cross-referencing all 31 OpenCode Go / Go Plus models against Artificial Analysis Intelligence Index scores, output tokens, quotas, and end-to-end task times."
	/>
</svelte:head>

<Header />
<ControlsBar />

<main class="container" id="main">
	<OverviewSection />
	<ScatterSection />
	<IntelligenceSection />
	<PerformanceSection />
	<QuotasSection />
	<ComparisonTableSection />
</main>

<footer class="site-footer">
	<span class="footer-brand">OpenCode Go model index</span>
	<span>
		Source data: OpenCode Console listings (4 Dec 2026) and Artificial Analysis charts. 31 models,
		35 benchmark configurations.
	</span>
	<a href="#top">Back to top</a>
</footer>

<Tooltip />

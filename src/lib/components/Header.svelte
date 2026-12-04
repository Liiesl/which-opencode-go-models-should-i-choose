<script lang="ts">
	import { dashboard } from '#lib/state/dashboard.svelte.ts';
</script>

<header class="topbar">
	<div class="topbar-inner">
		<div>
			<div class="brand-row">
				<span class="aa-mark">Artificial Analysis View</span>
				<span class="go-mark">
					<span class="go-dot"></span> Go &nbsp;·&nbsp;
					<span class="go-plus-dot"></span> Go Plus &nbsp;·&nbsp; {dashboard.modelCount} Models
				</span>
			</div>
			<h1>OpenCode Go Models — Intelligence, Speed &amp; Quota Benchmarks</h1>
			<p class="subtitle">
				Cross-referencing all {dashboard.modelCount} OpenCode Go / Go Plus models against Artificial Analysis
				Intelligence Index scores, output tokens, and end-to-end task times. Derived
				<span class="mono">tok/s = Output Tokens ÷ (Time × 60)</span>, adjusted <strong>0.5×</strong> for
				OpenCode Go's self-hosted hardware models.
			</p>
		</div>
		<div class="header-actions">
			<button
				type="button"
				class="btn-ghost"
				title="Toggle Light / Dark theme"
				onclick={() => (dashboard.dark = !dashboard.dark)}
			>
				{dashboard.dark ? '☀️ Light Mode' : '🌙 Dark Mode'}
			</button>
		</div>
	</div>
	<nav class="jump-nav">
		<a href="#sec-overview">Overview</a>
		<a href="#sec-scatter">Pareto Scatter</a>
		<a href="#sec-intelligence">Intelligence Index</a>
		<a href="#sec-speed">Output Speed (tok/s)</a>
		<a href="#sec-time">Time per Task</a>
		<a href="#sec-tokens">Output Tokens</a>
		<a href="#sec-quotas">Quotas ({dashboard.modelCount} Models · {dashboard.configCount} Levels)</a>
		<a href="#sec-table">Full Comparison Table</a>
	</nav>
</header>

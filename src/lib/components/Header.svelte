<script lang="ts">
	import { PEAK_BY_MODEL } from '#lib/data/benchmarks';
	import { GO_MODELS } from '#lib/data/models';
	import { providerChartColor } from '#lib/data/providers';
	import { dashboard } from '#lib/state/dashboard.svelte.ts';

	const selfHostedCount = GO_MODELS.filter((m) => m.selfHosted).length;

	const topConfigs = $derived(
		Object.values(PEAK_BY_MODEL)
			.slice()
			.sort((a, b) => b.score - a.score)
			.slice(0, 3)
	);

	function providerColor(provider: string): string {
		return providerChartColor(provider, true);
	}
</script>

<header class="topbar" id="top">
	<div class="topbar-inner">
		<div class="brandbar">
			<a class="brand" href="#top" aria-label="OpenCode Go model index, back to top">
				<span class="brand-mark" aria-hidden="true"></span>
				<span class="brand-word">OpenCode <b>Go</b></span>
			</a>
			<span class="brand-context">Model index / Artificial Analysis</span>
			<div class="header-actions">
				<div class="theme-switch" role="group" aria-label="Theme preference">
					<button
						type="button"
						class="theme-btn"
						class:active={dashboard.theme === 'system'}
						aria-pressed={dashboard.theme === 'system'}
						title="Follow system theme"
						onclick={() => dashboard.setTheme('system')}
					>
						Auto
					</button>
					<button
						type="button"
						class="theme-btn"
						class:active={dashboard.theme === 'light'}
						aria-pressed={dashboard.theme === 'light'}
						title="Always use light theme"
						onclick={() => dashboard.setTheme('light')}
					>
						Light
					</button>
					<button
						type="button"
						class="theme-btn"
						class:active={dashboard.theme === 'dark'}
						aria-pressed={dashboard.theme === 'dark'}
						title="Always use dark theme"
						onclick={() => dashboard.setTheme('dark')}
					>
						Dark
					</button>
				</div>
			</div>
		</div>

		<div class="hero">
			<div class="hero-copy">
				<p class="hero-kicker">
					<span class="pulse-dot" aria-hidden="true"></span>
					Benchmark index · data through 4 Dec 2026
				</p>
				<h1>
					<span class="hero-title-line">OpenCode Go</span>
					<span class="hero-title-line hero-title-line--soft">model index</span>
				</h1>
				<p class="subtitle">
					Intelligence, end-to-end speed, and request quotas for every model in Go and Go Plus,
					cross-referenced against Artificial Analysis. Effective speed is derived as
					<span class="mono">tok/s = output tokens ÷ time</span>, then adjusted <strong>0.5×</strong> for
					OpenCode's self-hosted hardware.
				</p>
				<dl class="hero-stats">
					<div class="hero-stat">
						<dt>Models</dt>
						<dd>{dashboard.modelCount}</dd>
					</div>
					<div class="hero-stat">
						<dt>AA configs</dt>
						<dd>{dashboard.configCount}</dd>
					</div>
					<div class="hero-stat">
						<dt>Self-hosted</dt>
						<dd>{selfHostedCount}</dd>
					</div>
					<div class="hero-stat">
						<dt>Plans</dt>
						<dd>Go / Plus</dd>
					</div>
				</dl>
			</div>

			<aside class="hero-board" aria-label="Top three models by intelligence score">
				<div class="hero-board-head">
					<span>Top of the index</span>
					<span>Score / 55</span>
				</div>
				{#each topConfigs as cfg, i (cfg.id)}
					{@const color = providerColor(cfg.provider)}
					<button
						type="button"
						class="hero-rank"
						class:is-selected={dashboard.selectedModelId === cfg.modelId}
						style={`--provider:${color};`}
						aria-pressed={dashboard.selectedModelId === cfg.modelId}
						onclick={() => dashboard.toggleModel(cfg.modelId)}
					>
						<span class="rank-num">{String(i + 1).padStart(2, '0')}</span>
						<span class="rank-dot" aria-hidden="true"></span>
						<span class="rank-name">
							{cfg.modelName}<span class="rank-meta">{cfg.effort}</span>
						</span>
						<span class="rank-score">{cfg.score}</span>
						<span class="rank-bar" aria-hidden="true">
							<span style={`width:${(cfg.score / 55) * 100}%;`}></span>
						</span>
					</button>
				{/each}
				<div class="hero-board-foot">
					<span>Peak AA config per model</span>
					<a href="#sec-scatter">Open scatter</a>
				</div>
			</aside>
		</div>
	</div>

	<nav class="jump-nav" aria-label="Sections">
		<a href="#sec-overview">Overview</a>
		<a href="#sec-scatter">Pareto scatter</a>
		<a href="#sec-intelligence">Intelligence</a>
		<a href="#sec-speed">Speed</a>
		<a href="#sec-time">Time per task</a>
		<a href="#sec-tokens">Output tokens</a>
		<a href="#sec-quotas">Quotas</a>
		<a href="#sec-table">Full table</a>
	</nav>
</header>

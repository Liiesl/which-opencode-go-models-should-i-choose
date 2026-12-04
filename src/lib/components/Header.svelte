<script lang="ts">
	import { onMount } from 'svelte';
	import { PEAK_BY_MODEL } from '#lib/data/benchmarks';
	import { GO_MODELS } from '#lib/data/models';
	import { PROVIDERS, providerChartColor, providerIcon } from '#lib/data/providers';
	import { dashboard } from '#lib/state/dashboard.svelte.ts';

	const selfHostedCount = GO_MODELS.filter((m) => m.selfHosted).length;

	const topConfigs = $derived(
		Object.values(PEAK_BY_MODEL)
			.slice()
			.sort((a, b) => b.score - a.score)
			.slice(0, 3)
	);

	const navItems = [
		{ id: 'sec-overview', label: 'Overview' },
		{ id: 'sec-scatter', label: 'Scatter' },
		{ id: 'sec-intelligence', label: 'Intelligence' },
		{ id: 'sec-performance', label: 'Performance' },
		{ id: 'sec-quotas', label: 'Quotas' },
		{ id: 'sec-table', label: 'Table' }
	];

	let activeSection = $state('sec-overview');

	onMount(() => {
		let frame = 0;

		const update = () => {
			frame = 0;
			const marker = window.scrollY + 140;
			let current = navItems[0].id;
			for (const item of navItems) {
				const el = document.getElementById(item.id);
				if (el && el.getBoundingClientRect().top + window.scrollY <= marker) {
					current = item.id;
				}
			}
			if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
				current = navItems[navItems.length - 1].id;
			}
			activeSection = current;
		};

		const onScroll = () => {
			if (!frame) frame = requestAnimationFrame(update);
		};

		update();
		window.addEventListener('scroll', onScroll, { passive: true });
		window.addEventListener('resize', onScroll);

		return () => {
			window.removeEventListener('scroll', onScroll);
			window.removeEventListener('resize', onScroll);
			if (frame) cancelAnimationFrame(frame);
		};
	});

	function providerColor(provider: string): string {
		return providerChartColor(provider, dashboard.dark);
	}
</script>

<header class="topbar" id="top">
	<a class="brand" href="#top" aria-label="OpenCode Go model index, back to top">
		<span class="oc-logo" aria-hidden="true"></span>
		<span class="brand-word">OpenCode <b>Go</b></span>
		<span class="brand-context">Model index / AA</span>
	</a>

	<nav class="topbar-nav" aria-label="Sections">
		{#each navItems as item (item.id)}
			<a
				href={'#' + item.id}
				class:active={activeSection === item.id}
				aria-current={activeSection === item.id ? 'true' : undefined}>{item.label}</a
			>
		{/each}
	</nav>

	<div class="topbar-actions">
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
</header>

<section class="section-band" aria-labelledby="hero-title">
	<div class="hero-wrap">
		<div class="meta-pill">
			<span>[i]</span>
			<span>OpenCode Go model index · data through 4 Dec 2026</span>
		</div>

		<div class="hero-grid">
			<div class="hero-title-box">
				<h1 class="hero-title" id="hero-title">
					OpenCode Go
					<span class="hero-title-soft">model index</span>
				</h1>
			</div>
			<div class="hero-dots-top dot-matrix" aria-hidden="true"></div>
			<div class="hero-dots-bottom dot-matrix" aria-hidden="true">
				<div></div>
				<div class="hero-caption">
					Crisp 0px geometry, 1px structural hairlines, and monospace telemetry for every
					model in Go and Go Plus.
				</div>
			</div>
		</div>

		<div class="hero-lower">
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

		<div class="rank-head">
			<span>Top of the index</span>
			<span>Score / 55 · click to highlight</span>
		</div>

		<div class="rank-grid" role="group" aria-label="Top three models by intelligence score">
			{#each topConfigs as cfg, i (cfg.id)}
				{@const color = providerColor(cfg.provider)}
				{@const logo = providerIcon(cfg.provider, dashboard.dark)}
				{@const short = PROVIDERS[cfg.provider]?.short ?? cfg.provider.slice(0, 2)}
				<button
					type="button"
					class="rank-card"
					class:is-selected={dashboard.selectedModelId === cfg.modelId}
					style={'--provider:' + color + ';'}
					aria-pressed={dashboard.selectedModelId === cfg.modelId}
					onclick={() => dashboard.toggleModel(cfg.modelId)}
				>
					<span class="rank-num">{String(i + 1).padStart(2, '0')}</span>
					<span class="rank-bottom">
						<span class="rank-meta-block">
							<span class="rank-model">
								<span class="rank-dot" aria-hidden="true"></span>
								{cfg.modelName}
							</span>
							<span class="rank-provider">{cfg.provider} · {cfg.effort}</span>
						</span>
						<span class="rank-metric">
							<strong>{cfg.score}</strong>
							<span>pts</span>
						</span>
					</span>
					{#if logo}
						<img class="rank-logo" src={logo} alt="" aria-hidden="true" />
					{:else}
						<span class="rank-logo rank-logo--mono" aria-hidden="true">{short}</span>
					{/if}
				</button>
			{/each}
		</div>
	</div>
</section>

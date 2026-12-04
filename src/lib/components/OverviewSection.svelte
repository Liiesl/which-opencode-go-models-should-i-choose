<script lang="ts">
	import { AA_CONFIGS } from '#lib/data/benchmarks';
	import {
		fmtLimit,
		fmtNum,
		getConfigQuota,
		getEffSpeed,
		getEffTime
	} from '#lib/metrics';
	import { dashboard } from '#lib/state/dashboard.svelte.ts';
	import type { AAConfig } from '#lib/types';
	import KpiCard from './KpiCard.svelte';
	import TrioCard from './TrioCard.svelte';

	function requireConfig(id: string): AAConfig {
		const cfg = AA_CONFIGS.find((c) => c.id === id);
		if (!cfg) throw new Error(`Missing benchmark config: ${id}`);
		return cfg;
	}

	const dsMax = requireConfig('ds-v4.1-flash-max');
	const kimiPro = requireConfig('kimi-k3.1-pro');
	const hy4Flash = requireConfig('tencent-hy4-flash');
	const geminiHigh = requireConfig('gemini-4-argon-high');
	const glmMax = requireConfig('glm-5.3-max');
	const beam = requireConfig('beam-1.0');

	const kpis = $derived.by(() => {
		const plan = dashboard.plan;
		const speed = dashboard.opencodeSpeed;
		const planLabel = dashboard.planLabel;
		const qKimi = getConfigQuota(kimiPro, plan);
		const qDs = getConfigQuota(dsMax, plan);
		const qArgonHigh = getConfigQuota(geminiHigh, plan);
		const qHyFlash = getConfigQuota(hy4Flash, plan);

		return [
			{
				label: 'Top AA intelligence',
				name: 'Gemini 4 Argon',
				provider: geminiHigh.provider,
				value: `${geminiHigh.score} pts`,
				sub: `High effort · ${fmtNum(qArgonHigh.req)} req/5hr (${fmtLimit(qArgonHigh.limit)}/mo) on ${planLabel}.`
			},
			{
				label: 'Best frontier quota value',
				name: 'Kimi K3.1 Pro',
				provider: kimiPro.provider,
				value: `${kimiPro.score} pts`,
				sub: `${fmtNum(qKimi.req)} req/5hr (${fmtLimit(qKimi.limit)}/mo) — ${(
					qKimi.req / qArgonHigh.req
				).toFixed(1)}× Gemini Argon high-effort quota · ${getEffSpeed(kimiPro, speed).toFixed(1)} tok/s (${
					speed ? '0.5× HW' : 'Direct'
				}).`
			},
			{
				label: 'Fastest non-limited model',
				name: 'Hy4 flash',
				provider: hy4Flash.provider,
				value: `${getEffSpeed(hy4Flash, speed).toFixed(1)} tok/s`,
				sub: `${getEffTime(hy4Flash, speed).toFixed(1)} min/task · ${hy4Flash.score} pts · ${fmtNum(
					qHyFlash.req
				)} req/5hr (${fmtLimit(qHyFlash.limit)}/mo). Beam 1.0 reaches ${getEffSpeed(beam, speed).toFixed(
					1
				)} tok/s (limited).`
			},
			{
				label: 'Self-hosted speed champion',
				name: 'DeepSeek V4.1 Flash',
				provider: dsMax.provider,
				value: `${getEffSpeed(dsMax, speed).toFixed(1)} tok/s`,
				sub: `${dsMax.score} pts (max) · ${fmtNum(qDs.req)} req/5hr (${fmtLimit(
					qDs.limit
				)}/mo). Still beats GLM-5.3-Flash & Qwen3.8 Max even at 0.5×!`
			}
		];
	});

	const trios = $derived.by(() => {
		const plan = dashboard.plan;
		const speed = dashboard.opencodeSpeed;
		const planShort = plan === 'go' ? 'Go' : 'Go+';
		const list = [
			{ cfg: dsMax, note: 'max (also high: 29, non-r: 19)' },
			{ cfg: glmMax, note: 'max (also low: 23)' },
			{ cfg: kimiPro, note: 'standard (#3 overall score)' }
		];
		return list.map(({ cfg, note }) => {
			const q = getConfigQuota(cfg, plan);
			const effSpeed = getEffSpeed(cfg, speed);
			const effTime = getEffTime(cfg, speed);
			return {
				name: cfg.modelName,
				provider: cfg.provider,
				score: cfg.score,
				note,
				speedLabel: speed ? 'Go speed' : 'Direct speed',
				speed: `${effSpeed.toFixed(1)} tok/s`,
				speedDetail: `${effTime.toFixed(1)}m (${
					speed ? `Direct: ${cfg.tokPerSecDirect.toFixed(1)}` : `Go: ${(cfg.tokPerSecDirect * 0.5).toFixed(1)}`
				})`,
				quotaLabel: `${planShort} quota`,
				quota: `${fmtNum(q.req)} / 5h`,
				limit: `${fmtLimit(q.limit)}/mo cap`
			};
		});
	});
</script>

<section id="sec-overview" aria-labelledby="overview-heading">
	<h2 class="sr-only" id="overview-heading">Overview</h2>

	<div class="section-strip">
		<span class="section-strip-index">01</span>
		<span>Snapshot</span>
		<span class="section-strip-meta">Key takeaways at the current plan and inference settings</span>
	</div>

	<div class="hw-banner">
		<div class="hw-multiplier">
			{dashboard.opencodeSpeed ? '0.5×' : '1×'}
			<small>{dashboard.opencodeSpeed ? 'self-hosted speed' : 'direct AA speed'}</small>
		</div>
		<div class="hw-copy">
			<div class="hw-banner-title">
				{dashboard.opencodeSpeed
					? 'Self-hosted hardware trades speed for quota'
					: 'Direct AA reference view'}
			</div>
			<p>
				OpenCode Go runs <strong>DeepSeek V4.1 Flash</strong>, <strong>GLM-5.3</strong>, and
				<strong>Kimi K3.1 Pro</strong> on its own inference hardware at roughly <strong>half the tok/s</strong>
				(2× task time) of direct endpoints. In exchange, OpenCode raises those models' monthly dollar limits from the
				standard <strong>$15 / $60</strong> up to <strong>$60–$200 (Go)</strong> and
				<strong>$120–$400 (Go Plus)</strong>, yielding massive request quotas per 5 hours. Switch the
				<strong>Inference</strong> control above to compare both views.
			</p>
		</div>
		<span class="hw-mode">
			{dashboard.opencodeSpeed ? 'Mode: Go hardware' : 'Mode: Direct AA reference'}
		</span>
	</div>

	<div class="kpi-grid">
		{#each kpis as kpi, i (kpi.label)}
			<KpiCard {...kpi} index={String(i + 1).padStart(2, '0')} />
		{/each}
	</div>

	<div class="trio-heading">
		<span>On OpenCode hardware</span>
		<span>3 self-hosted models · 0.5× speed assumption</span>
	</div>
	<div class="trio-grid">
		{#each trios as trio (trio.name)}
			<TrioCard {...trio} />
		{/each}
	</div>
</section>

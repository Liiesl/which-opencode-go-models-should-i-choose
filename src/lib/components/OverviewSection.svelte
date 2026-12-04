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
				label: 'Top AA Intelligence',
				name: 'Gemini 4 Argon',
				value: `${geminiHigh.score} pts`,
				sub: `High effort · ${fmtNum(qArgonHigh.req)} req/5hr (${fmtLimit(qArgonHigh.limit)}/mo) on ${planLabel}.`
			},
			{
				label: 'Best Frontier Quota Value',
				name: 'Kimi K3.1 Pro',
				value: `${kimiPro.score} pts`,
				sub: `${fmtNum(qKimi.req)} req/5hr (${fmtLimit(qKimi.limit)}/mo) — ${(
					qKimi.req / qArgonHigh.req
				).toFixed(1)}× Gemini Argon high-effort quota · ${getEffSpeed(kimiPro, speed).toFixed(1)} tok/s (${
					speed ? '0.5× HW' : 'Direct'
				}).`
			},
			{
				label: 'Fastest Non-Limited Model',
				name: 'Hy4 flash',
				value: `${getEffSpeed(hy4Flash, speed).toFixed(1)} tok/s`,
				sub: `${getEffTime(hy4Flash, speed).toFixed(1)} min/task · ${hy4Flash.score} pts · ${fmtNum(
					qHyFlash.req
				)} req/5hr (${fmtLimit(qHyFlash.limit)}/mo). Beam 1.0 reaches ${getEffSpeed(beam, speed).toFixed(
					1
				)} tok/s (limited).`
			},
			{
				label: 'Self-Hosted Speed Champion',
				name: 'DeepSeek V4.1 Flash',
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
				speedLabel: speed ? 'Go Speed' : 'Direct Speed',
				speed: `${effSpeed.toFixed(1)} tok/s`,
				speedDetail: `${effTime.toFixed(1)}m (${
					speed ? `Direct: ${cfg.tokPerSecDirect.toFixed(1)}` : `Go: ${(cfg.tokPerSecDirect * 0.5).toFixed(1)}`
				})`,
				quotaLabel: `${planShort} Quota`,
				quota: `${fmtNum(q.req)} / 5h`,
				limit: `${fmtLimit(q.limit)}/mo cap`
			};
		});
	});
</script>

<section id="sec-overview">
	<div class="hw-banner">
		<div>
			<div class="hw-banner-title">
				⚡ OpenCode Go Self-Hosted Hardware Tradeoff (0.5× tok/s → 2×–13× Higher Monthly Quota)
			</div>
			<p>
				OpenCode Go runs <strong>DeepSeek V4.1 Flash 1017</strong>, <strong>GLM-5.3</strong>, and
				<strong>Kimi K3.1 Pro</strong> on its own inference hardware at roughly <strong>half the tok/s</strong> (2×
				task time) of direct endpoints. In exchange, OpenCode raises their monthly dollar limits from the standard
				<strong>$15 / $60</strong> up to <strong>$60–$200 (Go)</strong> and <strong>$120–$400 (Go Plus)</strong> — yielding
				massive request quotas per 5 hours.
			</p>
		</div>
		<div class="badge badge-hw">
			{dashboard.opencodeSpeed ? 'Mode: OpenCode Go Hardware (0.5× tok/s)' : 'Mode: Direct AA Reference (1× tok/s)'}
		</div>
	</div>

	<div class="kpi-grid">
		{#each kpis as kpi (kpi.label)}
			<KpiCard {...kpi} />
		{/each}
	</div>
	<div class="trio-grid">
		{#each trios as trio (trio.name)}
			<TrioCard {...trio} />
		{/each}
	</div>
</section>

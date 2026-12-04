import { PEAK_BY_MODEL } from '../data/benchmarks';
import { DEFAULT_EFFORT, MODEL_MAP } from '../data/models';
import { providerChartColor } from '../data/providers';
import {
	fmtLimit,
	fmtNum,
	getConfigMonthlyTasks,
	getConfigQuota,
	getConfigWeeklyTasks,
	getCostRatio,
	getEffSpeed,
	getEffTime,
	getQuota
} from '../metrics';
import type { AAConfig, GoModel, TooltipData } from '../types';
import { dashboard } from './dashboard.svelte.ts';

class TooltipState {
	visible = $state(false);
	x = $state(0);
	y = $state(0);
	data = $state<TooltipData | null>(null);

	show(event: MouseEvent, data: TooltipData) {
		this.data = data;
		this.visible = true;
		this.x = event.clientX;
		this.y = event.clientY;
	}

	move(event: MouseEvent) {
		this.x = event.clientX;
		this.y = event.clientY;
	}

	hide() {
		this.visible = false;
	}
}

export const tooltip = new TooltipState();

export function buildConfigTooltip(cfg: AAConfig): TooltipData {
	const m = MODEL_MAP[cfg.modelId];
	const q = getConfigQuota(cfg, dashboard.plan);
	const listingQ = getQuota(m, dashboard.plan);
	const effSpeed = getEffSpeed(cfg, dashboard.opencodeSpeed);
	const effTime = getEffTime(cfg, dashboard.opencodeSpeed);
	const defaultEffort = cfg.defaultEffort || cfg.effort;
	const scaled = cfg.quotaFactor !== 1;
	const rows = [
		{ k: 'Intelligence Index', v: String(cfg.score) },
		{ k: 'Default Effort', v: defaultEffort },
		{
			k: cfg.selfHosted && dashboard.opencodeSpeed ? 'OpenCode Go Speed' : 'Output Speed',
			v: `${effSpeed.toFixed(1)} tok/s`
		}
	];
	if (cfg.selfHosted) {
		rows.push({ k: 'Direct AA Speed (1×)', v: `${cfg.tokPerSecDirect.toFixed(1)} tok/s` });
	}
	rows.push(
		{
			k: 'Time / Task',
			v: `${effTime.toFixed(1)} min${cfg.selfHosted && dashboard.opencodeSpeed ? ` (Direct: ${cfg.timeDirect.toFixed(1)})` : ''}`
		},
		{
			k: 'Output Tokens',
			v: `${cfg.tokensTotal}k (${cfg.tokensAnswer}k ans / ${cfg.tokensReasoning}k rsn)`
		},
		{ k: `${dashboard.planLabel} Est. Req / 5hr`, v: fmtNum(q.req) },
		{ k: 'Est. Tasks / Month', v: fmtNum(getConfigMonthlyTasks(cfg, dashboard.plan)) },
		{ k: 'Est. Tasks / Week', v: fmtNum(getConfigWeeklyTasks(cfg, dashboard.plan)) },
		{ k: `${dashboard.planLabel} Monthly Limit`, v: fmtLimit(q.limit) },
		{ k: 'OpenCode Listing', v: `${fmtNum(listingQ.req)} req/5hr` }
	);

	const notes = scaled
		? [`Quota computed ×${cfg.quotaFactor.toFixed(2)} vs the ${defaultEffort}-effort listing; monthly cap unchanged.`]
		: [
				`Quota basis: OpenCode listing at default ${defaultEffort} effort${
					cfg.effort !== defaultEffort ? ' (single AA level used as proxy)' : ''
				}.`
			];
	if (cfg.selfHosted) notes.push('⚡ Self-hosted on OpenCode Go hardware (~0.5× direct tok/s)');

	return {
		title: cfg.aaName,
		providerColor: providerChartColor(m.provider, dashboard.dark),
		subtitle: `${m.provider} · OpenCode model: ${m.name}`,
		rows,
		notes
	};
}

export function buildModelTooltip(m: GoModel): TooltipData {
	const q = getQuota(m, dashboard.plan);
	const peak = PEAK_BY_MODEL[m.id];
	const ratio = getCostRatio(m, dashboard.plan);
	const rows = [
		{ k: 'Go Req / 5hr (Limit)', v: `${fmtNum(m.goReq)} (${fmtLimit(m.goLimit)})` },
		{ k: 'Go Plus Req / 5hr (Limit)', v: `${fmtNum(m.plusReq)} (${fmtLimit(m.plusLimit)})` },
		{
			k: 'Monthly Cap ÷ 5h Req',
			v: Number.isFinite(q.req) ? '$' + ratio.toFixed(4) : 'Free / ∞'
		},
		{ k: 'Peak AA Intelligence', v: peak ? `${peak.score} (${peak.aaName})` : 'Not in AA chart' }
	];
	if (DEFAULT_EFFORT[m.id]) rows.push({ k: 'Default Effort', v: DEFAULT_EFFORT[m.id] });
	if (peak) rows.push({ k: 'Effective Speed', v: `${getEffSpeed(peak, dashboard.opencodeSpeed).toFixed(1)} tok/s` });

	return {
		title: m.name,
		providerColor: providerChartColor(m.provider, dashboard.dark),
		subtitle: `${m.provider}${m.limitedRegions ? ' · Limited regions' : ''}${m.limitedTime ? ' · Limited time' : ''}`,
		rows,
		notes: m.selfHosted ? ['⚡ OpenCode Go self-hosted hardware (~0.5× tok/s vs direct)'] : []
	};
}

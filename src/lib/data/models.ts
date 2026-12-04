import type { GoModel } from '../types';
import { GO_MODELS } from './snapshot';

export { GO_MODELS, DEFAULT_EFFORT, SNAPSHOT_DATE } from './snapshot';

export const MODEL_MAP: Record<string, GoModel> = Object.fromEntries(
	GO_MODELS.map((m) => [m.id, m])
);

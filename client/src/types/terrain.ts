import type { Shape } from "./geometry";

export type TerrainType = "normal" | "rough" | "difficult";

export const TERRAIN_COSTS: Record<TerrainType, number> = {
	normal: 1,
	rough: 3,
	difficult: 5,
};

export type TerrainRegion = Shape & {
	terrain: TerrainType;
};

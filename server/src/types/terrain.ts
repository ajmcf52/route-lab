import type { Shape } from "./geometry.js";

export type TerrainType = "normal" | "rough" | "difficult";

export const TERRAIN_COSTS: Record<TerrainType, number> = {
	normal: 1,
	rough: 3,
	difficult: 5,
};

export const TERRAIN_COLORS: Record<TerrainType, string> = {
	normal: "#E2E8F0",
	rough: "#E8CD87",
	difficult: "#BD8B60",
};

export type TerrainRegion = Shape & {
	terrain: TerrainType;
};

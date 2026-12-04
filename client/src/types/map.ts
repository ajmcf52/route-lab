import type { Point, Obstacle } from "./geometry.ts";
import type { TerrainRegion } from "./terrain.ts";

export type MapData = {
	id: string;
	name: string;
	width: number;
	height: number;
	start: Point | null;
	goal: Point | null;
	obstacles: Obstacle[];
	terrains: TerrainRegion[];
};

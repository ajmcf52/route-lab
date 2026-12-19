import type { Point, Obstacle } from "./geometry.js";
import type { TerrainRegion } from "./terrain.js";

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

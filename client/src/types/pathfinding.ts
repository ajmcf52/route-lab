import type { GridPoint } from "./grid";

export type PathfindingAlgorithm = "bfs" | "dijkstra" | "astar";

export type PathfindingResult = {
	found: boolean;
	path: GridPoint[];
	explored: GridPoint[];
	pathCost: number | null;
	elapsedMs: number;
};

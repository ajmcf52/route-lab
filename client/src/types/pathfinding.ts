import type { GridPoint, OccupancyGrid } from "./grid";

export type PathfindingAlgorithm = "bfs" | "dijkstra" | "astar";

export type PathfindingResult = {
	found: boolean;
	path: GridPoint[];
	explored: GridPoint[];
	pathCost: number | null;
	elapsedMs: number;
};

export type PathfindingRun = {
	result: PathfindingResult;
	algorithm: PathfindingAlgorithm;
	grid: OccupancyGrid;
};

export type ComparisonResult = Record<PathfindingAlgorithm, PathfindingResult>;

export type ComparisonRun = {
	grid: OccupancyGrid;
	results: ComparisonResult;
};

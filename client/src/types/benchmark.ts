import type { PathfindingAlgorithm } from "./pathfinding";

export type BenchmarkMetrics = {
	pathFound: boolean;
	executionTime: number;
	exploredCount: number;
	pathLength: number | null;
	pathCost: number | null;
};

export type BenchmarkMapResult = {
	mapId: string;
	mapName: string;
	width: number;
	height: number;
	cellSize: number;
	results: Record<PathfindingAlgorithm, BenchmarkMetrics>;
};

export type BenchmarkAggregate = {
	totalRunCount: number;
	successfulRunCount: number;
	avgElapsedMs: number | null;
	avgExploredCount: number | null;
	avgPathLength: number | null;
	avgPathCost: number | null;
};

export type BenchmarkResult = {
	mapResults: BenchmarkMapResult[];
	aggregateResults: Record<PathfindingAlgorithm, BenchmarkAggregate>;
};

export type BenchmarkMetric =
	| "executionTime"
	| "exploredCount"
	| "pathLength"
	| "pathCost"
	| "successRate";

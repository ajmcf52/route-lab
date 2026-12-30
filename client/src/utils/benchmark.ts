import type {
	PathfindingResult,
	PathfindingAlgorithm,
} from "../types/pathfinding";
import type {
	BenchmarkAggregate,
	BenchmarkMapResult,
	BenchmarkMetrics,
	BenchmarkResult,
} from "../types/benchmark";
import type { SavedMap } from "../types/map";
import { isCellTraversable, rasterize } from "./rasterization";
import { findPath } from "../algorithms/pathfinding";
import type { OccupancyGrid } from "../types/grid";

function extractMetrics(result: PathfindingResult): BenchmarkMetrics {
	return {
		pathFound: result.found,
		executionTime: result.elapsedMs,
		exploredCount: result.explored.length,
		pathLength: result.found ? result.path.length - 1 : null,
		pathCost: result.pathCost,
	};
}

function benchmarkMap(map: SavedMap): BenchmarkMapResult {
	if (map.start === null || map.goal === null) {
		throw new Error(
			`Map ${map.name} requires both start and goal markers.`,
		);
	}

	const occupancyGrid: OccupancyGrid = rasterize(map, map.cellSize);

	/*
	Cannot benchmark a map if either its start or goal marker
	resides inside of an obstacle. 
	*/
	if (
		occupancyGrid.start === null ||
		!isCellTraversable(occupancyGrid, occupancyGrid.start) ||
		occupancyGrid.goal === null ||
		!isCellTraversable(occupancyGrid, occupancyGrid.goal)
	) {
		throw new Error(
			`Map ${map.name} requires non-null, traversable start and goal markers.`,
		);
	}

	const results: Record<PathfindingAlgorithm, BenchmarkMetrics> = {
		bfs: extractMetrics(findPath(occupancyGrid, "bfs")),
		dijkstra: extractMetrics(findPath(occupancyGrid, "dijkstra")),
		astar: extractMetrics(findPath(occupancyGrid, "astar")),
	};

	return {
		mapId: map.id,
		mapName: map.name,
		width: map.width,
		height: map.height,
		cellSize: map.cellSize,
		results: results,
	};
}

/*
Calculating average statistics of algorithm
metrics across multiple maps.
*/

function aggregateAlgorithm(
	mapResults: BenchmarkMapResult[],
	algorithm: PathfindingAlgorithm,
): BenchmarkAggregate {
	let successfulRuns = 0;
	let totalRuns = 0;
	let totalElapsed = 0;
	let totalExplored = 0;
	let totalPathLengths = 0;
	let totalPathCosts = 0;

	for (const singleMapResult of mapResults) {
		const metrics = singleMapResult.results[algorithm];

		const pathFound = metrics.pathFound;

		const currPathLength = metrics.pathLength;
		const currPathCost = metrics.pathCost;

		if (pathFound) {
			successfulRuns += 1;
			totalPathCosts += currPathCost!;
			totalPathLengths += currPathLength!;
		}

		totalRuns += 1;
		totalElapsed += metrics.executionTime;
		totalExplored += metrics.exploredCount;
	}

	/* 
	"Elapsed Time" and "Explored Cells" are both
	averaged against Total Runs, whereas
	"Path Length" and "Path Cost" are averaged
	against Total Successful Runs (i.e., where
	a path from Start to Goal was found).

	If no path is found, then path length and cost
	will be invalid, hence the omission in the
	average calculation.
	*/

	return {
		totalRunCount: totalRuns,
		successfulRunCount: successfulRuns,
		avgElapsedMs: totalRuns === 0 ? null : totalElapsed / totalRuns,
		avgExploredCount: totalRuns === 0 ? null : totalExplored / totalRuns,
		avgPathLength:
			successfulRuns === 0 ? null : totalPathLengths / successfulRuns,
		avgPathCost:
			successfulRuns === 0 ? null : totalPathCosts / successfulRuns,
	};
}

export function runBenchmark(maps: SavedMap[]): BenchmarkResult {
	if (maps.length === 0) {
		throw new Error("At least one map must be selected for benchmarking.");
	}

	const benchmarkMapResults: BenchmarkMapResult[] = [];

	for (const map of maps) {
		benchmarkMapResults.push(benchmarkMap(map));
	}
	return {
		mapResults: benchmarkMapResults,
		aggregateResults: {
			bfs: aggregateAlgorithm(benchmarkMapResults, "bfs"),
			dijkstra: aggregateAlgorithm(benchmarkMapResults, "dijkstra"),
			astar: aggregateAlgorithm(benchmarkMapResults, "astar"),
		},
	};
}

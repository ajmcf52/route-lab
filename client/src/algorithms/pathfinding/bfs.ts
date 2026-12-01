import type { OccupancyGrid, GridPoint } from "../../types/grid";
import type { PathfindingResult } from "../../types/pathfinding";
import {
	getNeighbors,
	indexToPoint,
	pointToIndex,
	reconstructPath,
} from "./utils";

export function bfs(grid: OccupancyGrid): PathfindingResult {
	const visited = new Set<number>();
	const explored: GridPoint[] = [];
	const queue: GridPoint[] = [];
	const predecessors = new Map<number, number>();

	//TODO start a timer here -- use 'performance.now()'

	const startTime = performance.now();

	if (grid.start === null || grid.goal === null) {
		return {
			found: false,
			path: [],
			explored: [],
			pathCost: 0,
			elapsedMs: 0,
		};
	}

	queue.push(grid.start);
	visited.add(pointToIndex(grid.start, grid.cols));

	while (queue.length > 0) {
		const current = queue.shift();
		if (current === undefined) {
			break;
		}
		explored.push(current);

		if (current.col === grid.goal.col && current.row === grid.goal.row) {
			const elapsed = performance.now() - startTime;

			const path: GridPoint[] = reconstructPath(
				predecessors,
				pointToIndex(grid.start, grid.cols),
				pointToIndex(grid.goal, grid.cols),
				grid.cols,
			);

			return {
				found: true,
				path: path,
				explored: explored,
				pathCost: path.length,
				elapsedMs: elapsed,
			};
		}

		const neighbors: GridPoint[] = getNeighbors(grid, current);

		for (let i = 0; i < neighbors.length; i++) {
			const next = neighbors[i];
			queue.push(next);
			visited.add(pointToIndex(next, grid.cols));
			predecessors.set(
				pointToIndex(next, grid.cols),
				pointToIndex(current, grid.cols),
			);
		}
	}

	const elapsed = performance.now() - startTime;
	return {
		found: false,
		path: [],
		explored: explored,
		pathCost: null,
		elapsedMs: elapsed,
	};
}

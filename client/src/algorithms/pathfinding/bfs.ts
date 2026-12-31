import type { OccupancyGrid, GridPoint } from "../../types/grid";
import type { PathfindingResult } from "../../types/pathfinding";
import { isCellTraversable } from "../../utils/rasterization";
import { getNeighbors, pointToIndex, reconstructPath } from "./utils";

/* 
BFS explores nodes in non-decreasing order of distance
from the start marker, measured in steps.

Traversal cost is ignored by BFS.
*/

export function bfs(grid: OccupancyGrid): PathfindingResult {
	const visited = new Set<number>();
	const explored: GridPoint[] = [];
	const queue: GridPoint[] = [];
	const predecessors = new Map<number, number>();

	const startTime = performance.now();

	if (
		grid.start === null ||
		grid.goal === null ||
		!isCellTraversable(grid, grid.start) ||
		!isCellTraversable(grid, grid.goal)
	) {
		return {
			found: false,
			path: [],
			explored: [],
			pathCost: null,
			elapsedMs: 0,
		};
	}

	const goalIndex = pointToIndex(grid.goal, grid.cols);
	const startIndex = pointToIndex(grid.start, grid.cols);

	queue.push(grid.start);
	visited.add(startIndex);

	// using queue index to avoid O(n) shift operation
	let head = 0;

	while (head < queue.length) {
		const current = queue[head++];
		if (current === undefined) {
			break;
		}
		const currentIndex = pointToIndex(current, grid.cols);
		explored.push(current);

		if (currentIndex === goalIndex) {
			const path: GridPoint[] = reconstructPath(
				predecessors,
				startIndex,
				goalIndex,
				grid.cols,
			);

			const elapsed = performance.now() - startTime;

			let pathCost = 0;
			for (let i = 1; i < path.length; i++) {
				pathCost += grid.costs[path[i].row][path[i].col];
			}

			return {
				found: true,
				path: path,
				explored: explored,
				pathCost: pathCost,
				elapsedMs: elapsed,
			};
		}

		const neighbors: GridPoint[] = getNeighbors(grid, current);

		for (let i = 0; i < neighbors.length; i++) {
			const next = neighbors[i];
			const nextIndex = pointToIndex(next, grid.cols);
			if (visited.has(nextIndex)) {
				continue;
			}
			queue.push(next);
			visited.add(nextIndex);
			predecessors.set(nextIndex, currentIndex);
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

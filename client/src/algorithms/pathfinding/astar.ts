import { MinHeap } from "../../structures/MinHeap";
import type { GridPoint, OccupancyGrid } from "../../types/grid";
import type { PathfindingResult } from "../../types/pathfinding";
import { isCellTraversable } from "../../utils/rasterization";
import {
	getNeighbors,
	indexToPoint,
	pointToIndex,
	reconstructPath,
} from "./utils";

type QueueEntry = {
	index: number;
	gCost: number;
	fCost: number;
};

/*
A-Star heuristic.
Manhattan was chosen to be appropriate, considering
we have 4 possible directions of movement and a minimum
step cost of 1.
*/

function manhattanDistance(p1: GridPoint, p2: GridPoint): number {
	return Math.abs(p1.row - p2.row) + Math.abs(p1.col - p2.col);
}

/* 
A-star uses the following: f(n) = g(n) + h(n)

where g(n) is the best known traversal cost from start to a cell,
and h(n) is the estimated remaining cost to the goal.

this means f(n) is the estimated total cost from start to goal
through a particular cell.

h(n) is calculated using a chosen heuristic, which should be
admissible and consistent. This ensures optimality with expected
graph-searching conditions.

*/

export function astar(grid: OccupancyGrid): PathfindingResult {
	const queue = new MinHeap<QueueEntry>((a, b) => a.fCost - b.fCost);

	const distances = new Map<number, number>();
	const predecessors = new Map<number, number>();
	const explored: GridPoint[] = [];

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

	queue.push({
		index: startIndex,
		gCost: 0,
		fCost: manhattanDistance(grid.start, grid.goal),
	});

	distances.set(startIndex, 0);

	while (queue.length > 0) {
		const current = queue.pop();

		if (current === undefined) {
			break;
		}

		if (current.gCost > (distances.get(current.index) ?? Infinity)) {
			continue;
		}

		const currentPoint = indexToPoint(current.index, grid.cols);
		explored.push(currentPoint);

		if (current.index === goalIndex) {
			const path: GridPoint[] = reconstructPath(
				predecessors,
				startIndex,
				goalIndex,
				grid.cols,
			);
			const elapsed = performance.now() - startTime;

			return {
				found: true,
				path,
				explored,
				pathCost: current.gCost,
				elapsedMs: elapsed,
			};
		}

		const neighbors: GridPoint[] = getNeighbors(grid, currentPoint);

		for (let i = 0; i < neighbors.length; i++) {
			const next = neighbors[i];
			const nextIndex = pointToIndex(next, grid.cols);
			const tentativeCost =
				current.gCost + grid.costs[next.row][next.col];
			const knownCost = distances.get(nextIndex) ?? Infinity;

			if (tentativeCost < knownCost) {
				queue.push({
					index: nextIndex,
					gCost: tentativeCost,
					fCost: manhattanDistance(next, grid.goal) + tentativeCost,
				});
				distances.set(nextIndex, tentativeCost);
				predecessors.set(nextIndex, current.index);
			}
		}
	}

	const elapsed = performance.now() - startTime;
	return {
		found: false,
		path: [],
		explored,
		pathCost: null,
		elapsedMs: elapsed,
	};
}

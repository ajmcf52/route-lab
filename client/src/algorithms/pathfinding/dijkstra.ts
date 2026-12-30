import type { GridPoint, OccupancyGrid } from "../../types/grid";
import type { PathfindingResult } from "../../types/pathfinding";
import { MinHeap } from "../../structures/MinHeap";
import { isCellTraversable } from "../../utils/rasterization";
import {
	getNeighbors,
	indexToPoint,
	pointToIndex,
	reconstructPath,
} from "./utils";

export type QueueEntry = {
	index: number;
	cost: number;
};

/* 
Cell cost is calculated with accumulated traversal cost.

A final cell cost represents the minimum possible traversal 
from start to cell, where traversal costs are required to be
non-negative.
*/

export function dijkstra(grid: OccupancyGrid): PathfindingResult {
	const queue = new MinHeap<QueueEntry>((a, b) => a.cost - b.cost);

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

	queue.push({ index: startIndex, cost: 0 });
	distances.set(startIndex, 0);

	while (queue.length > 0) {
		const current = queue.pop();

		if (current === undefined) {
			break;
		}

		if (current.cost > (distances.get(current.index) ?? Infinity)) {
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
				path: path,
				explored: explored,
				pathCost: current.cost,
				elapsedMs: elapsed,
			};
		}

		const neighbors: GridPoint[] = getNeighbors(grid, currentPoint);

		for (let i = 0; i < neighbors.length; i++) {
			const next = neighbors[i];
			const nextIndex = pointToIndex(next, grid.cols);
			const tentativeCost = current.cost + grid.costs[next.row][next.col];
			const knownCost = distances.get(nextIndex) ?? Infinity;

			if (tentativeCost < knownCost) {
				queue.push({ index: nextIndex, cost: tentativeCost });
				distances.set(nextIndex, tentativeCost);
				predecessors.set(nextIndex, current.index);
			}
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

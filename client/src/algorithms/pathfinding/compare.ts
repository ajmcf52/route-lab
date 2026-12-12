import { findPath } from ".";
import type { OccupancyGrid } from "../../types/grid";
import type { ComparisonResult } from "../../types/pathfinding";
import { astar } from "./astar";

export function compareAlgorithms(grid: OccupancyGrid): ComparisonResult {
	const bfsResult = findPath(grid, "bfs");
	const astarResult = findPath(grid, "astar");
	const dijkstraResult = findPath(grid, "dijkstra");

	const comparisons = {
		bfs: bfsResult,
		astar: astarResult,
		dijkstra: dijkstraResult,
	};

	return comparisons;
}

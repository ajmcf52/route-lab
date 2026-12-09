import type { OccupancyGrid } from "../../types/grid";
import type {
	PathfindingAlgorithm,
	PathfindingResult,
} from "../../types/pathfinding";
import { astar } from "./astar";
import { bfs } from "./bfs";
import { dijkstra } from "./dijkstra";

export function findPath(
	grid: OccupancyGrid,
	algorithm: PathfindingAlgorithm,
): PathfindingResult {
	switch (algorithm) {
		case "bfs":
			return bfs(grid);
		case "dijkstra":
			return dijkstra(grid);
		case "astar":
			return astar(grid);
	}
}

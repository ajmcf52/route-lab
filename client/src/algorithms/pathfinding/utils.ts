import type { GridPoint, OccupancyGrid } from "../../types/grid";
import { isCellTraversible } from "../../utils/rasterization";

export function getNeighbors(
	grid: OccupancyGrid,
	point: GridPoint,
): GridPoint[] {
	const neighbors: GridPoint[] = [];
	const col = point.col;
	const row = point.row;

	const possibleMoves = [
		[0, 1],
		[0, -1],
		[1, 0],
		[-1, 0],
	];

	for (let i = 0; i < possibleMoves.length; i++) {
		const gPoint: GridPoint = {
			row: row + possibleMoves[i][0],
			col: col + possibleMoves[i][1],
		};
		if (isCellTraversible(grid, gPoint)) {
			neighbors.push(gPoint);
		}
	}
	return neighbors;
}

export function pointToIndex(point: GridPoint, cols: number): number {
	return point.row * cols + point.col;
}

export function indexToPoint(index: number, cols: number): GridPoint {
	return {
		row: Math.floor(index / cols),
		col: index % cols,
	};
}

export function reconstructPath(
	predecessors: Map<number, number>,
	startIndex: number,
	goalIndex: number,
	cols: number,
): GridPoint[] {
	const path: GridPoint[] = [];

	// reconstruct the path
	let gpoint: GridPoint = indexToPoint(goalIndex, cols);
	while (true) {
		if (
			gpoint.col === indexToPoint(startIndex, cols).col &&
			gpoint.row === indexToPoint(startIndex, cols).row
		) {
			break;
		}
		path.push(gpoint);
		const prevIndex = predecessors.get(pointToIndex(gpoint, cols));
		if (prevIndex === undefined) {
			throw TypeError("pathfinding result element is undefined.");
		}
		gpoint = indexToPoint(prevIndex, cols);
	}
	return path;
}

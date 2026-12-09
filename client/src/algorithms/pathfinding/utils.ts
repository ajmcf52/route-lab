import type { GridPoint, OccupancyGrid } from "../../types/grid";
import { isCellTraversable } from "../../utils/rasterization";

const possibleMoves = [
	[0, 1],
	[0, -1],
	[1, 0],
	[-1, 0],
];

export function getNeighbors(
	grid: OccupancyGrid,
	point: GridPoint,
): GridPoint[] {
	const neighbors: GridPoint[] = [];
	const col = point.col;
	const row = point.row;

	for (let i = 0; i < possibleMoves.length; i++) {
		const gPoint: GridPoint = {
			row: row + possibleMoves[i][0],
			col: col + possibleMoves[i][1],
		};
		if (isCellTraversable(grid, gPoint)) {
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
	let currentIndex = goalIndex;
	while (true) {
		const currentPoint = indexToPoint(currentIndex, cols);
		path.push(currentPoint);
		if (currentIndex === startIndex) {
			break;
		}
		const prevIndex = predecessors.get(currentIndex);
		if (prevIndex === undefined) {
			throw new Error(
				`Missing predecessor for cell index ${currentIndex}`,
			);
		}
		currentIndex = prevIndex;
	}
	return path.reverse();
}

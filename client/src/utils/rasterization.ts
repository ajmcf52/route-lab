import type { GridPoint, OccupancyGrid } from "../types/grid";
import type { Point, RectangleBounds } from "../types/geometry";
import type { MapData } from "../types/map";
import { circleIntersectsRectangle, rectanglesIntersect } from "./geometry";

export function pointToGrid(point: Point, cellSize: number): GridPoint {
	const row = Math.floor(point.y / cellSize);
	const col = Math.floor(point.x / cellSize);
	return {
		row: row,
		col: col,
	};
}

export function rasterize(map: MapData, cellSize: number): OccupancyGrid {
	// accounting for partial cells at bordering edge.
	const cols = Math.ceil(map.width / cellSize);

	const rows = Math.ceil(map.height / cellSize);

	const grid: boolean[][] = Array.from({ length: rows }, () =>
		Array(cols).fill(false),
	);

	const startCoord =
		map.start === null ? null : pointToGrid(map.start, cellSize);
	const goalCoord =
		map.goal === null ? null : pointToGrid(map.goal, cellSize);

	for (let row = 0; row < rows; row++) {
		for (let col = 0; col < cols; col++) {
			const x = col * cellSize;
			const y = row * cellSize;
			const width = Math.min(cellSize, map.width - x);
			const height = Math.min(cellSize, map.height - y);

			const cell: RectangleBounds = {
				x,
				y,
				width,
				height,
			};

			const intersect: boolean = map.obstacles.some((o) => {
				if (o.type === "circle") {
					return circleIntersectsRectangle(o, cell);
				} else {
					return rectanglesIntersect(o, cell);
				}
			});

			grid[row][col] = intersect;
		}
	}

	return {
		rows: rows,
		cols: cols,
		cellSize: cellSize,
		cells: grid,
		start: startCoord,
		goal: goalCoord,
	};
}

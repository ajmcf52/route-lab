import type { GridPoint, OccupancyGrid } from "../types/grid";
import type { Point, RectangleBounds } from "../types/geometry";
import type { MapData } from "../types/map";
import {
	circleIntersectsRectangle,
	rectanglesIntersect,
	shapeIntersectsRectangle,
} from "./geometry";
import { TERRAIN_COSTS } from "../types/terrain";

/*
Map Width = cell_size * column_count
Map Height = cell_size * row_count

Knowing this, we can get the (row,col)
coordinate via floor dividing a Point (x,y)
by cell size.

With Math.floor: a point is considered "within
a cell" if P(x,y) is within the bounds of said cell.

Hence, a cell can be considered "occupied", even if
the cell origin is at (15,15) and the Point origin
lies at (16,16). We only require partial coverage
for a cell to be occupied.
*/

export function pointToGrid(point: Point, cellSize: number): GridPoint {
	const row = Math.floor(point.y / cellSize);
	const col = Math.floor(point.x / cellSize);
	return {
		row: row,
		col: col,
	};
}

export function rasterize(map: MapData, cellSize: number): OccupancyGrid {
	if (!Number.isFinite(cellSize) || cellSize <= 0) {
		throw RangeError(`cell size value not acceptable: ${cellSize}`);
	}

	/*
	By using Math.ceil, we account for a possible
	row and column of partial cells at the map border.
	*/

	const cols = Math.ceil(map.width / cellSize);

	const rows = Math.ceil(map.height / cellSize);

	const grid: boolean[][] = Array.from({ length: rows }, () =>
		Array(cols).fill(false),
	);

	const costs: number[][] = Array.from({ length: rows }, () =>
		Array(cols).fill(1),
	);

	const startCoord =
		map.start === null ? null : pointToGrid(map.start, cellSize);
	const goalCoord =
		map.goal === null ? null : pointToGrid(map.goal, cellSize);

	for (let row = 0; row < rows; row++) {
		for (let col = 0; col < cols; col++) {
			const cell = getCellBounds(
				{ row, col },
				cellSize,
				map.width,
				map.height,
			);

			const intersectObstacle: boolean = map.obstacles.some((o) =>
				shapeIntersectsRectangle(o, cell),
			);

			const terrainCost: number = map.terrains.reduce<number>(
				(maxCost, region) => {
					const intersecting = shapeIntersectsRectangle(region, cell);

					if (intersecting) {
						return Math.max(maxCost, TERRAIN_COSTS[region.terrain]);
					}

					return maxCost;
				},
				1,
			);

			grid[row][col] = intersectObstacle;
			costs[row][col] = terrainCost;
		}
	}

	return {
		rows: rows,
		cols: cols,
		cellSize: cellSize,
		cells: grid,
		start: startCoord,
		goal: goalCoord,
		costs,
	};
}

export function isCellTraversable(
	grid: OccupancyGrid,
	point: GridPoint,
): boolean {
	if (!Number.isInteger(point.row) || !Number.isInteger(point.col)) {
		return false;
	}
	if (
		point.row < 0 ||
		point.row >= grid.rows ||
		point.col < 0 ||
		point.col >= grid.cols ||
		grid.cells[point.row][point.col]
	) {
		return false;
	}
	return true;
}

export function getCellBounds(
	point: GridPoint,
	cellSize: number,
	mapWidth: number,
	mapHeight: number,
): RectangleBounds {
	const x = point.col * cellSize;
	const y = point.row * cellSize;
	const width = Math.min(cellSize, mapWidth - x);
	const height = Math.min(cellSize, mapHeight - y);
	return {
		x,
		y,
		width,
		height,
		type: "rectangle",
	};
}

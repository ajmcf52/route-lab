import type { GridPoint, OccupancyGrid } from "../types/grid";
import type { Point, RectangleBounds } from "../types/geometry";
import type { MapData } from "../types/map";
import { circleIntersectsRectangle, rectanglesIntersect } from "./geometry";
import { TERRAIN_COSTS } from "../types/terrain";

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

	// accounting for partial cells at bordering edge.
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

			const intersectObstacle: boolean = map.obstacles.some((o) => {
				if (o.type === "circle") {
					return circleIntersectsRectangle(o, cell);
				} else {
					return rectanglesIntersect(o, cell);
				}
			});

			const terrainCost: number = map.terrains.reduce<number>(
				(maxCost, region) => {
					const intersecting =
						region.type === "circle"
							? circleIntersectsRectangle(region, cell)
							: rectanglesIntersect(region, cell);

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

import { pool } from "../db/pool.js";
import type { MapData } from "../types/map.js";
import type { Point, Shape, Obstacle } from "../types/geometry.js";
import type { TerrainRegion } from "../types/terrain.js";

type MapSummary = {
	id: string;
	name: string;
	width: number;
	height: number;
	cellSize: number;
	createdAt: Date;
	modifiedAt: Date;
};

type MapRow = Omit<MapSummary, "createdAt" | "modifiedAt">;

type SavedMap = MapData & {
	cellSize: number;
};

type ShapeRow = {
	id: string;
	shapeType: "rectangle" | "circle";
	terrainType: "obstacle" | "rough" | "difficult";
	x: number | null;
	y: number | null;
	cx: number | null;
	cy: number | null;
	width: number | null;
	height: number | null;
	radius: number | null;
};

type MarkerRow = {
	markerType: "start" | "goal";
	x: number;
	y: number;
};

export async function listMaps(): Promise<MapSummary[]> {
	const sql = `SELECT map_id as id, name, width, height, cell_size as "cellSize",
    created_at as "createdAt", modified_at as "modifiedAt" FROM MAP ORDER BY modified_at DESC`;

	const result = await pool.query<MapSummary>(sql);

	return result.rows;
}

export async function getMapById(id: string): Promise<SavedMap | null> {
	// retrieve map

	const mapSql = `SELECT map_id as id, name, width, height, cell_size as "cellSize" FROM MAP WHERE map_id = $1`;
	const mapData = await pool.query<MapRow>(mapSql, [id]);

	if (mapData.rows.length === 0) {
		return null;
	}

	// retrieve shapes

	const shapeSql = `SELECT map_id, shape_id as id, shape_type as "shapeType", terrain_type as "terrainType",
	x, y, cx, cy, width, height, radius FROM SHAPE WHERE map_id = $1`;
	const shapeData = await pool.query<ShapeRow>(shapeSql, [id]);

	// retrieve markers

	const markerSql = `SELECT map_id, marker_type as "markerType", x, y FROM MARKER WHERE map_id = $1`;
	const markerData = await pool.query<MarkerRow>(markerSql, [id]);

	// reconstruct SavedMap

	let startMarker: Point | null = null,
		goalMarker: Point | null = null;
	for (const row of markerData.rows) {
		if (row.markerType === "goal") {
			goalMarker = {
				x: row.x,
				y: row.y,
			};
		} else {
			startMarker = {
				x: row.x,
				y: row.y,
			};
		}
	}

	const obstacles: Obstacle[] = [];
	const terrains: TerrainRegion[] = [];

	for (const row of shapeData.rows) {
		const shapeType = row.shapeType;

		/*
		Usage of the non-null assertion operator (!) is motivated
		by our database constraints explicitly ensuring that all
		circle properties align with circle types and vice-versa.
		*/

		const shape: Shape =
			shapeType === "circle"
				? {
						id: row.id,
						type: "circle",
						cx: row.cx!,
						cy: row.cy!,
						radius: row.radius!,
					}
				: {
						id: row.id,
						type: "rectangle",
						x: row.x!,
						y: row.y!,
						width: row.width!,
						height: row.height!,
					};

		if (row.terrainType === "obstacle") {
			// Forming obstacles (circles)
			obstacles.push(shape);
		} else {
			terrains.push({
				...shape,
				terrain: row.terrainType,
			});
		}
	}

	const mapResult: SavedMap = {
		id: id,
		name: mapData.rows[0].name,
		width: mapData.rows[0].width,
		height: mapData.rows[0].height,
		start: startMarker,
		goal: goalMarker,
		obstacles,
		terrains,
		cellSize: mapData.rows[0].cellSize,
	};

	return mapResult;
}

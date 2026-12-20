import { pool } from "../db/pool.js";
import type { MapData } from "../types/map.js";
import type { Point, Shape, Obstacle } from "../types/geometry.js";
import type { TerrainRegion } from "../types/terrain.js";
import type { PoolClient } from "pg";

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

export type UserInputtedMap = Omit<SavedMap, "id">;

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

async function insertShapes(
	client: PoolClient,
	mapId: string,
	obstacles: Obstacle[],
	terrains: TerrainRegion[],
): Promise<void> {
	for (const o of obstacles) {
		if (o.type === "circle") {
			const circleSql = `INSERT INTO SHAPE(shape_id, map_id, shape_type, terrain_type, x, y, cx, cy, width, height, radius) VALUES($1, $2, 'circle', 'obstacle', NULL, NULL, $3, $4, NULL, NULL, $5)`;
			await client.query(circleSql, [o.id, mapId, o.cx, o.cy, o.radius]);
		} else {
			const rectSql = `INSERT INTO SHAPE(shape_id, map_id, shape_type, terrain_type, x, y, cx, cy, width, height, radius) VALUES($1, $2, 'rectangle', 'obstacle', $3, $4, NULL, NULL, $5, $6, NULL)`;
			await client.query(rectSql, [
				o.id,
				mapId,
				o.x,
				o.y,
				o.width,
				o.height,
			]);
		}
	}

	for (const t of terrains) {
		if (t.type === "circle") {
			const terrCircleSql = `INSERT INTO SHAPE(shape_id, map_id, shape_type, terrain_type, x, y, cx, cy, width, height, radius) VALUES($1, $2, 'circle', $3, NULL, NULL, $4, $5, NULL, NULL, $6)`;
			await client.query(terrCircleSql, [
				t.id,
				mapId,
				t.terrain,
				t.cx,
				t.cy,
				t.radius,
			]);
		} else {
			const terrRectSql = `INSERT INTO SHAPE(shape_id, map_id, shape_type, terrain_type, x, y, cx, cy, width, height, radius) VALUES($1, $2, 'rectangle', $3, $4, $5, NULL, NULL, $6, $7, NULL)`;
			await client.query(terrRectSql, [
				t.id,
				mapId,
				t.terrain,
				t.x,
				t.y,
				t.width,
				t.height,
			]);
		}
	}
}

async function insertMarkers(
	client: PoolClient,
	mapId: string,
	start: Point | null,
	goal: Point | null,
): Promise<void> {
	if (start !== null) {
		const startMarkerSql = `INSERT INTO MARKER(map_id, marker_type, x, y) VALUES($1, 'start', $2, $3)`;
		await client.query(startMarkerSql, [mapId, start.x, start.y]);
	}
	if (goal !== null) {
		const goalMarkerSql = `INSERT INTO MARKER(map_id, marker_type, x, y) VALUES($1, 'goal', $2, $3)`;
		await client.query(goalMarkerSql, [mapId, goal.x, goal.y]);
	}
}

export async function createMap(
	userMapInput: UserInputtedMap,
): Promise<string> {
	const client = await pool.connect();
	try {
		await client.query("BEGIN");

		const mapSql = `INSERT INTO MAP(map_id, name, width, height, cell_size, created_at, modified_at) VALUES(DEFAULT, $1, $2, $3, $4, DEFAULT, DEFAULT) RETURNING map_id`;
		const result = await client.query(mapSql, [
			userMapInput.name,
			userMapInput.width,
			userMapInput.height,
			userMapInput.cellSize,
		]);

		const mapId = result.rows[0].map_id;

		await insertShapes(
			client,
			mapId,
			userMapInput.obstacles,
			userMapInput.terrains,
		);

		await insertMarkers(
			client,
			mapId,
			userMapInput.start,
			userMapInput.goal,
		);

		await client.query("COMMIT");

		return mapId;
	} catch (error) {
		await client.query("ROLLBACK");
		console.error("Error in POST createMap(): ", error);
		throw error;
	} finally {
		client.release();
	}
}

export async function updateMap(
	id: string,
	userMapInput: UserInputtedMap,
): Promise<boolean> {
	const client = await pool.connect();
	const map = userMapInput;
	try {
		await client.query("BEGIN");

		const mapUpdateSql = `UPDATE MAP SET name = $1, width = $2, height = $3,
		cell_size = $4, modified_at = NOW() WHERE map_id=$5 RETURNING map_id`;

		const updateResult = await client.query(mapUpdateSql, [
			map.name,
			map.width,
			map.height,
			map.cellSize,
			id,
		]);

		if (updateResult.rowCount === 0) {
			await client.query("ROLLBACK");
			return false;
		}

		const mapId = updateResult.rows[0].map_id;

		const shapeDeleteSql = `DELETE FROM SHAPE WHERE map_id = $1`;
		await client.query(shapeDeleteSql, [mapId]);

		await insertShapes(client, mapId, map.obstacles, map.terrains);

		const markerDeleteSql = `DELETE FROM MARKER WHERE map_id = $1`;
		await client.query(markerDeleteSql, [mapId]);

		await insertMarkers(client, mapId, map.start, map.goal);

		await client.query("COMMIT");

		return true;
	} catch (error) {
		await client.query("ROLLBACK");
		throw error;
	} finally {
		client.release();
	}
}

export async function deleteMap(id: string): Promise<boolean> {
	const deleteMapSql = `DELETE FROM MAP WHERE map_id=$1`;
	const deletionResult = await pool.query(deleteMapSql, [id]);
	return deletionResult.rowCount === 1;
}

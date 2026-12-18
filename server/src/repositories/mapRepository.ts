import { UUID } from "crypto";
import { pool } from "../db/pool.js";

type MapSummary = {
	id: string;
	name: string;
	width: number;
	height: number;
	cellSize: number;
	createdAt: string;
	modifiedAt: string;
};

export async function listMaps(): Promise<MapSummary[]> {
	// Query database

	const sql = `SELECT map_id as id, name, width, height, cell_size as "cellSize",
    created_at as "createdAt", modified_at as "modifiedAt" FROM MAP ORDER BY modified_at DESC`;

	const result = await pool.query(sql);

	return result.rows;
}

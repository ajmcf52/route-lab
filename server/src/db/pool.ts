import "dotenv/config";
import pg from "pg";

const { Pool } = pg;

export const pool = new Pool({
	max: 10,
	connectionTimeoutMillis: 5000,
	idleTimeoutMillis: 30000,
});

pool.on("error", (error) => {
	console.error("Unexpected database pool error:", error);
});

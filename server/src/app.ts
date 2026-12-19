import express from "express";
import { pool } from "./db/pool.js";
import { getMapById, listMaps } from "./repositories/mapRepository.js";

const app = express();

app.use(express.json());

app.get("/api/health", (_req, res) => {
	res.status(200).json({
		status: "ok",
	});
});

app.get("/api/health/db", async (_req, res) => {
	try {
		const result = await pool.query(
			"SELECT current_database() as database, current_user as user",
		);

		const databaseName = result.rows[0].database;
		const currentUser = result.rows[0].user;

		res.status(200).json({
			status: "ok",
			database: databaseName,
			user: currentUser,
		});
	} catch (error) {
		console.log("error fetching database info: ", error);
		res.status(503).json({
			status: "Unavailable",
		});
	}
});

app.get("/api/maps", async (_req, res) => {
	try {
		const mapSummaries = await listMaps();

		res.status(200).json(mapSummaries);
	} catch (error) {
		console.error("Error fetching maps: ", error);
		res.status(500).json({
			error: "Failed to retrieve maps",
		});
	}
});

app.get("/api/maps/:id", async (req, res) => {
	const id = req.params.id;

	try {
		const savedMap = await getMapById(id);

		if (savedMap === null) {
			res.status(404).json({
				error: "Map not found",
			});
		} else {
			res.status(200).json(savedMap);
		}
	} catch (error) {
		console.error("Error fetching saved map: ", error);
		res.status(500).json({
			error: "Failed to retrieve saved map",
		});
	}
});

export default app;

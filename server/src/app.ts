import express from "express";
import type { Request } from "express";
import { pool } from "./db/pool.js";
import {
	getMapById,
	listMaps,
	createMap,
	updateMap,
	deleteMap,
} from "./repositories/mapRepository.js";
import type { UserInputtedMap } from "./repositories/mapRepository.js";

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

app.post(
	"/api/maps",
	async (req: Request<{}, unknown, UserInputtedMap>, res) => {
		const mapToPost: UserInputtedMap = req.body;

		try {
			const postedMapId = await createMap(mapToPost);
			res.status(201).json(postedMapId);
		} catch (error) {
			console.error("Failed to create map: ", error);
			res.status(500).json({
				error: "Failed to create map",
			});
		}
	},
);

app.put(
	"/api/maps/:id",
	async (req: Request<{ id: string }, unknown, UserInputtedMap>, res) => {
		const mapToUpdate: UserInputtedMap = req.body;

		try {
			const didUpdate: boolean = await updateMap(
				req.params.id,
				mapToUpdate,
			);
			if (didUpdate) {
				res.status(204).end();
			} else {
				/**
				 * if updateMap() returns false, this indicates that the
				 * passed mapID doesn't actually correspond to any map in the database.
				 */
				res.status(404).json({
					error: "Map not found",
				});
			}
		} catch (error) {
			console.error("Failed to update map: ", error);
			res.status(500).json({
				error: "Failed to update map",
			});
		}
	},
);

app.delete("/api/maps/:id", async (req, res) => {
	const mapId = req.params.id;

	try {
		const didDelete = await deleteMap(mapId);
		if (didDelete) {
			res.status(204).end();
		} else {
			res.status(404).json({
				error: "Map not found",
			});
		}
	} catch (error) {
		console.error("Failed to delete map: ", error);
		res.status(500).json({
			error: "Unexpected error",
		});
	}
});

export default app;

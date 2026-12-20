import { Router } from "express";
import type { Request } from "express";
import {
	getMapById,
	listMaps,
	createMap,
	updateMap,
	deleteMap,
} from "../repositories/mapRepository.js";
import { mapIdSchema, userMapSchema } from "../validation/mapSchema.js";

const mapsRouter = Router();

mapsRouter.get("/", async (_req, res) => {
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

mapsRouter.get("/:id", async (req, res) => {
	const id = req.params.id;

	const parsed = mapIdSchema.safeParse(id);
	if (!parsed.success) {
		res.status(400).json({
			error: "Invalid map ID",
			details: parsed.error.issues,
		});
		return;
	}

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

mapsRouter.post("/", async (req: Request<{}, unknown, unknown>, res) => {
	const mapToPost = req.body;

	try {
		const parsed = userMapSchema.safeParse(mapToPost);

		if (!parsed.success) {
			res.status(400).json({
				error: "Invalid map data",
				details: parsed.error.issues,
			});
			return;
		}

		const postedMapId = await createMap(parsed.data);
		res.status(201).json(postedMapId);
	} catch (error) {
		console.error("Failed to create map: ", error);
		res.status(500).json({
			error: "Failed to create map",
		});
	}
});

mapsRouter.put(
	"/:id",
	async (req: Request<{ id: string }, unknown, unknown>, res) => {
		const mapToUpdate = req.body;

		try {
			const parsedMap = userMapSchema.safeParse(mapToUpdate);
			const parsedId = mapIdSchema.safeParse(req.params.id);

			if (!parsedMap.success) {
				res.status(400).json({
					error: "Invalid map data",
					details: parsedMap.error.issues,
				});
				return;
			}
			if (!parsedId.success) {
				res.status(400).json({
					error: "Invalid map ID",
					details: parsedId.error.issues,
				});
				return;
			}

			const didUpdate: boolean = await updateMap(
				req.params.id,
				parsedMap.data,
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

mapsRouter.delete("/:id", async (req, res) => {
	const mapId = req.params.id;

	const parsed = mapIdSchema.safeParse(mapId);

	if (!parsed.success) {
		res.status(400).json({
			error: "Invalid map ID",
			details: parsed.error.issues,
		});
		return;
	}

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

export default mapsRouter;

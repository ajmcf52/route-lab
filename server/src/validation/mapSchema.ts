import { z } from "zod";

const nameSchema = z.string().trim().min(1);

const dimensionSchema = z.number().int().min(300).max(2500);

const pointSchema = z.object({
	x: z.number(),
	y: z.number(),
});

const rectangleSchema = z.object({
	id: z.uuid(),
	x: z.number(),
	y: z.number(),
	width: z.number().positive(),
	height: z.number().positive(),
	type: z.literal("rectangle"),
});

const circleSchema = z.object({
	id: z.uuid(),
	cx: z.number(),
	cy: z.number(),
	radius: z.number().positive(),
	type: z.literal("circle"),
});

const obstacleSchema = z.discriminatedUnion("type", [
	rectangleSchema,
	circleSchema,
]);

const terrainTypeSchema = z.enum(["rough", "difficult"]);

const rectangleTerrainSchema = rectangleSchema.extend({
	terrain: terrainTypeSchema,
});

const circleTerrainSchema = circleSchema.extend({
	terrain: terrainTypeSchema,
});

const terrainSchema = z.discriminatedUnion("type", [
	rectangleTerrainSchema,
	circleTerrainSchema,
]);

export const userMapSchema = z.object({
	name: nameSchema,
	width: dimensionSchema,
	height: dimensionSchema,
	cellSize: z.literal([10, 15, 20, 25]),
	obstacles: z.array(obstacleSchema),
	terrains: z.array(terrainSchema),
	start: pointSchema.nullable(),
	goal: pointSchema.nullable(),
});

export const mapIdSchema = z.uuid();

import { z } from "zod";

const nameSchema = z.string().trim().min(1);

const widthSchema = z.number().int().positive();

const heightSchema = z.number().int().positive();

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
	width: widthSchema,
	height: heightSchema,
	cellSize: z.literal([10, 15, 20, 25]),
	obstacles: z.array(obstacleSchema),
	terrains: z.array(terrainSchema),
	start: pointSchema.nullable(),
	goal: pointSchema.nullable(),
});

export const mapIdSchema = z.uuid();

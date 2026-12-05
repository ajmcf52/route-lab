export type Point = {
	x: number;
	y: number;
};

export type RectangleBounds = {
	x: number;
	y: number;
	width: number;
	height: number;
	type: "rectangle";
};

export type CircleBounds = {
	cx: number;
	cy: number;
	radius: number;
	type: "circle";
};

export type Rectangle = RectangleBounds & {
	id: string;
};

export type Circle = CircleBounds & {
	id: string;
};

export type ResizeDimensions =
	| { type: "rectangle"; width: number; height: number }
	| { type: "circle"; radius: number };

export type Obstacle = Shape;

export type Shape = (RectangleBounds | CircleBounds) & { id: string };

export type ShapeKind = "obstacle" | "terrain";

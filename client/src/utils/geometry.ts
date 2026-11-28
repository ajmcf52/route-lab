import type { Rectangle, Circle, Obstacle, Point } from "../types/geometry";

export function createRectangle(
	x: number,
	y: number,
	width: number,
	height: number,
): Rectangle {
	return {
		id: crypto.randomUUID(),
		type: "rectangle",
		x,
		y,
		width,
		height,
	};
}

export function createCircle(cx: number, cy: number, radius: number): Circle {
	return {
		id: crypto.randomUUID(),
		type: "circle",
		cx,
		cy,
		radius,
	};
}

export function containsPoint(
	obstacle: Obstacle,
	point: Point | null,
): boolean {
	if (point === null) return false;
	switch (obstacle.type) {
		case "rectangle":
			return (
				point.x >= obstacle.x &&
				point.x <= obstacle.x + obstacle.width &&
				point.y >= obstacle.y &&
				point.y <= obstacle.y + obstacle.height
			);

		case "circle":
			return (
				(point.x - obstacle.cx) ** 2 + (point.y - obstacle.cy) ** 2 <=
				obstacle.radius ** 2
			);
		default:
			return false;
	}
}

export function isPointBlocked(point: Point, obstacles: Obstacle[]): boolean {
	return obstacles.some((o) => containsPoint(o, point));
}

export function blocksEitherMarker(
	obstacle: Obstacle,
	start: Point | null,
	goal: Point | null,
): boolean {
	return containsPoint(obstacle, start) || containsPoint(obstacle, goal);
}

export function findSpawnPosition(
	obstacle: Obstacle,
	start: Point | null,
	goal: Point | null,
	mapWidth: number,
	mapHeight: number,
): Obstacle | null {
	const copy = { ...obstacle };

	const limX =
		copy.type === "circle" ? mapWidth - copy.radius : mapWidth - copy.width;
	const limY =
		copy.type === "circle"
			? mapHeight - copy.radius
			: mapHeight - copy.height;
	const min = copy.type === "circle" ? copy.radius : 0;

	for (let j = min; j < limY; j += 50) {
		for (let i = min; i < limX; i += 50) {
			if (copy.type === "circle") {
				copy.cx = i;
				copy.cy = j;
			} else {
				copy.x = i;
				copy.y = j;
			}

			if (!blocksEitherMarker(copy, start, goal)) {
				return copy;
			}
		}
	}
	return null;
}

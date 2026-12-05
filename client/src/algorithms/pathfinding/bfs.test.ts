import { describe, it, expect } from "vitest";
import { bfs } from "./bfs";
import type { OccupancyGrid } from "../../types/grid";

describe("BFS", () => {
	it("find shortest path on an unobstructed grid", () => {
		const grid: OccupancyGrid = {
			rows: 3,
			cols: 3,
			cellSize: 10,
			cells: [
				[false, false, false],
				[false, false, false],
				[false, false, false],
			],
			start: { row: 0, col: 0 },
			goal: { row: 2, col: 2 },
			costs: [
				[1, 1, 1],
				[1, 1, 1],
				[1, 1, 1],
			],
		};

		const result = bfs(grid);

		expect(result.found).toBe(true);
		expect(result.pathCost).toBe(4);
		expect(result.path).toHaveLength(5);
		expect(result.path[0]).toEqual(grid.start);
		expect(result.path[4]).toEqual(grid.goal);
		expect(result.pathCost).toBe(4);
	});

	it("find shortest path on obstructed grid", () => {
		const grid: OccupancyGrid = {
			rows: 3,
			cols: 3,
			cellSize: 10,
			cells: [
				[false, true, false],
				[false, true, false],
				[false, false, false],
			],
			start: { row: 0, col: 0 },
			goal: { row: 0, col: 2 },
			costs: [
				[1, 1, 1],
				[1, 1, 1],
				[1, 1, 1],
			],
		};

		const result = bfs(grid);

		expect(result.found).toBe(true);
		expect(result.pathCost).toBe(6);
		expect(result.path).toHaveLength(7);
		expect(result.path[0]).toEqual(grid.start);
		expect(result.path[6]).toEqual(grid.goal);
	});

	it("find shortest path on unreachable goal", () => {
		const grid: OccupancyGrid = {
			rows: 3,
			cols: 3,
			cellSize: 10,
			cells: [
				[false, true, false],
				[false, true, false],
				[false, true, false],
			],
			start: { row: 0, col: 0 },
			goal: { row: 0, col: 2 },
			costs: [
				[1, 1, 1],
				[1, 1, 1],
				[1, 1, 1],
			],
		};

		const result = bfs(grid);

		expect(result.found).toBe(false);
		expect(result.pathCost).toBe(null);
		expect(result.path).toHaveLength(0);
	});

	it("find shortest path with identical start/goal", () => {
		const grid: OccupancyGrid = {
			rows: 3,
			cols: 3,
			cellSize: 10,
			cells: [
				[false, false, false],
				[false, false, false],
				[false, false, false],
			],
			start: { row: 1, col: 1 },
			goal: { row: 1, col: 1 },
			costs: [
				[1, 1, 1],
				[1, 1, 1],
				[1, 1, 1],
			],
		};

		const result = bfs(grid);

		expect(result.found).toBe(true);
		expect(result.pathCost).toBe(0);
		expect(result.path).toHaveLength(1);
		expect(result.path[0]).toEqual(grid.start);
		expect(result.path[0]).toEqual(grid.goal);
	});

	it("find shortest path with blocked start", () => {
		const grid: OccupancyGrid = {
			rows: 3,
			cols: 3,
			cellSize: 10,
			cells: [
				[true, false, false],
				[false, false, false],
				[false, false, false],
			],
			start: { row: 0, col: 0 },
			goal: { row: 2, col: 2 },
			costs: [
				[1, 1, 1],
				[1, 1, 1],
				[1, 1, 1],
			],
		};
		const result = bfs(grid);

		expect(result.found).toBe(false);
		expect(result.pathCost).toBe(null);
		expect(result.path).toHaveLength(0);
		expect(result.explored).toHaveLength(0);
	});

	it("find shortest path with blocked goal", () => {
		const grid: OccupancyGrid = {
			rows: 3,
			cols: 3,
			cellSize: 10,
			cells: [
				[false, false, false],
				[false, false, false],
				[false, false, true],
			],
			start: { row: 0, col: 0 },
			goal: { row: 2, col: 2 },
			costs: [
				[1, 1, 1],
				[1, 1, 1],
				[1, 1, 1],
			],
		};
		const result = bfs(grid);

		expect(result.found).toBe(false);
		expect(result.pathCost).toBe(null);
		expect(result.path).toHaveLength(0);
		expect(result.explored).toHaveLength(0);
	});

	it("find shortest path with missing marker", () => {
		const grid: OccupancyGrid = {
			rows: 3,
			cols: 3,
			cellSize: 10,
			cells: [
				[false, false, false],
				[false, false, false],
				[false, false, false],
			],
			start: { row: 0, col: 0 },
			goal: null,
			costs: [
				[1, 1, 1],
				[1, 1, 1],
				[1, 1, 1],
			],
		};
		const result = bfs(grid);

		expect(result.found).toBe(false);
		expect(result.pathCost).toBe(null);
		expect(result.path).toHaveLength(0);
		expect(result.explored).toHaveLength(0);
	});

	it("find shortest path with out-of-bounds marker", () => {
		const grid: OccupancyGrid = {
			rows: 3,
			cols: 3,
			cellSize: 10,
			cells: [
				[false, false, false],
				[false, false, false],
				[false, false, false],
			],
			start: { row: 0, col: 0 },
			goal: { row: 0, col: 3 },
			costs: [
				[1, 1, 1],
				[1, 1, 1],
				[1, 1, 1],
			],
		};
		const result = bfs(grid);

		expect(result.found).toBe(false);
		expect(result.pathCost).toBe(null);
		expect(result.path).toHaveLength(0);
		expect(result.explored).toHaveLength(0);
	});

	it("shortest path cost", () => {
		const grid: OccupancyGrid = {
			rows: 3,
			cols: 5,
			cellSize: 10,
			cells: [
				[false, false, false],
				[false, false, false],
				[false, false, false],
			],
			start: { row: 1, col: 0 },
			goal: { row: 1, col: 4 },
			costs: [
				[1, 1, 1, 1, 1],
				[1, 5, 5, 5, 1],
				[1, 1, 1, 1, 1],
			],
		};
		const result = bfs(grid);

		expect(result.pathCost).toBe(16);
		expect(result.path.length).toBe(5);
	});

	it("non-charge for start", () => {
		const grid: OccupancyGrid = {
			rows: 3,
			cols: 3,
			cellSize: 10,
			cells: [
				[false, false, false],
				[false, false, false],
				[false, false, false],
			],
			start: { row: 0, col: 0 },
			goal: { row: 2, col: 2 },
			costs: [
				[5, 1, 1],
				[1, 1, 1],
				[1, 1, 1],
			],
		};

		const result = bfs(grid);

		expect(result.pathCost).toBe(4);
		expect(result.path).toHaveLength(5);
	});

	it("include goal cost", () => {
		const grid: OccupancyGrid = {
			rows: 3,
			cols: 3,
			cellSize: 10,
			cells: [
				[false, false, false],
				[false, false, false],
				[false, false, false],
			],
			start: { row: 0, col: 0 },
			goal: { row: 2, col: 2 },
			costs: [
				[1, 1, 1],
				[1, 1, 1],
				[1, 1, 5],
			],
		};

		const result = bfs(grid);

		expect(result.pathCost).toBe(8);
		expect(result.path).toHaveLength(5);
	});

	it("start/goal identical, weighted terrain", () => {
		const grid: OccupancyGrid = {
			rows: 3,
			cols: 3,
			cellSize: 10,
			cells: [
				[false, false, false],
				[false, false, false],
				[false, false, false],
			],
			start: { row: 0, col: 0 },
			goal: { row: 0, col: 0 },
			costs: [
				[5, 1, 1],
				[1, 1, 1],
				[1, 1, 1],
			],
		};

		const result = bfs(grid);

		expect(result.pathCost).toBe(0);
		expect(result.path).toHaveLength(1);
	});
});

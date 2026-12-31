import { describe, it, expect } from "vitest";
import { runBenchmark } from "./benchmark";
import type { SavedMap } from "../types/map";

function createTestMap(overrides: Partial<SavedMap> = {}): SavedMap {
	return {
		id: "test-map-123",
		name: "Test Map",
		width: 30,
		height: 30,
		cellSize: 10,
		start: { x: 5, y: 5 },
		goal: { x: 25, y: 25 },
		obstacles: [],
		terrains: [],
		...overrides,
	};
}

describe("Run Benchmark", () => {
	it("Single unobstructed map", () => {
		const result = runBenchmark([createTestMap()]);

		expect(result.mapResults).toHaveLength(1);

		const results = result.mapResults[0].results;

		for (const metrics of Object.values(results)) {
			expect(metrics.pathFound).toBe(true);
			expect(metrics.pathLength).toBe(4);
			expect(metrics.pathCost).toBe(4);
		}
	});

	it("Aggregates metrics across multiple valid maps", () => {
		const result = runBenchmark([
			createTestMap(),
			createTestMap({
				id: "short-map",
				goal: { x: 15, y: 5 },
			}),
		]);

		expect(result.mapResults).toHaveLength(2);

		for (const aggregate of Object.values(result.aggregateResults)) {
			expect(aggregate.totalRunCount).toBe(2);
			expect(aggregate.successfulRunCount).toBe(2);
			expect(aggregate.avgPathLength).toBe(2.5);
			expect(aggregate.avgPathCost).toBe(2.5);
		}
	});

	it("Weighted Terrain", () => {
		const result = runBenchmark([
			createTestMap({
				terrains: [
					{
						id: "t1",
						type: "rectangle",
						x: 11,
						y: 1,
						width: 8,
						height: 18,
						terrain: "difficult",
					},
					{
						id: "t2",
						type: "rectangle",
						x: 11,
						y: 21,
						width: 8,
						height: 8,
						terrain: "rough",
					},
				],
			}),
		]);

		expect(result.mapResults).toHaveLength(1);

		const dijkstraResult = result.mapResults[0].results["dijkstra"];
		const astarResult = result.mapResults[0].results["astar"];

		const optimalCost = 6;

		expect(dijkstraResult.pathCost).toEqual(optimalCost);
		expect(astarResult.pathCost).toEqual(optimalCost);
	});

	it("Mixed Reachable and Unreachable Maps", () => {
		const result = runBenchmark([
			createTestMap({
				obstacles: [
					{
						id: "o1",
						type: "rectangle",
						x: 11,
						y: 1,
						width: 8,
						height: 28,
					},
				],
			}),
			createTestMap(),
		]);

		const mapResults = result.mapResults;
		const agg = result.aggregateResults;

		expect(mapResults).toHaveLength(2);

		expect(agg.astar.successfulRunCount).toEqual(1);
		expect(agg.bfs.successfulRunCount).toEqual(1);
		expect(agg.dijkstra.successfulRunCount).toEqual(1);

		expect(agg.astar.totalRunCount).toEqual(2);
		expect(agg.bfs.totalRunCount).toEqual(2);
		expect(agg.dijkstra.totalRunCount).toEqual(2);

		for (const aggregate of Object.values(agg)) {
			expect(aggregate.avgPathLength).toBe(4);
			expect(aggregate.avgPathCost).toBe(4);
		}
	});

	it("All goals unreachable", () => {
		const result = runBenchmark([
			createTestMap({
				obstacles: [
					{
						id: "o1",
						type: "rectangle",
						x: 11,
						y: 1,
						width: 8,
						height: 28,
					},
				],
			}),
			createTestMap({
				obstacles: [
					{
						id: "o2",
						type: "rectangle",
						x: 1,
						y: 11,
						width: 28,
						height: 8,
					},
				],
			}),
		]);

		const mapResults = result.mapResults;
		const agg = result.aggregateResults;

		expect(mapResults).toHaveLength(2);

		expect(agg.astar.avgPathLength).toBe(null);
		expect(agg.bfs.avgPathLength).toBe(null);
		expect(agg.dijkstra.avgPathLength).toBe(null);

		expect(agg.astar.avgPathCost).toBe(null);
		expect(agg.bfs.avgPathCost).toBe(null);
		expect(agg.dijkstra.avgPathCost).toBe(null);
	});

	it("Identical start and goal", () => {
		const result = runBenchmark([
			createTestMap({
				start: { x: 5, y: 5 },
				goal: { x: 5, y: 5 },
			}),
		]);

		expect(result.mapResults).toHaveLength(1);
		const mapResult = result.mapResults[0].results;

		expect(mapResult.astar.pathCost).toEqual(0);
		expect(mapResult.bfs.pathCost).toEqual(0);
		expect(mapResult.dijkstra.pathCost).toEqual(0);

		expect(mapResult.astar.pathLength).toEqual(0);
		expect(mapResult.bfs.pathLength).toEqual(0);
		expect(mapResult.dijkstra.pathLength).toEqual(0);
	});

	it("Empty map collection", () => {
		expect(() => runBenchmark([])).toThrow();
	});

	it("Missing marker", () => {
		expect(() =>
			runBenchmark([
				createTestMap({
					start: null,
				}),
			]),
		).toThrow();
	});

	it("Rasterized blocked marker", () => {
		expect(() =>
			runBenchmark([
				createTestMap({
					obstacles: [
						{
							id: "o1",
							type: "rectangle",
							x: 7,
							y: 7,
							width: 2,
							height: 2,
						},
					],
				}),
			]),
		).toThrow();
	});
});

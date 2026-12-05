import { describe, it, expect } from "vitest";
import { rasterize } from "./rasterization";
import type { MapData } from "../types/map";

function createTestMap(): MapData {
	return {
		id: "test-map",
		name: "Test Map",
		width: 30,
		height: 30,
		start: null,
		goal: null,
		obstacles: [],
		terrains: [],
	};
}

describe("Rasterize", () => {
	it("No terrain", () => {
		const mapData: MapData = createTestMap();

		const occupancyGrid = rasterize(mapData, 10);
		for (let i = 0; i < occupancyGrid.rows; i++) {
			for (let j = 0; j < occupancyGrid.cols; j++) {
				expect(occupancyGrid.costs[i][j]).toEqual(1);
			}
		}
	});

	it("Rough Terrain intersects a cell", () => {
		const mapData: MapData = createTestMap();
		mapData.terrains.push({
			id: "tr1",
			terrain: "rough",
			type: "rectangle",
			x: 0,
			y: 0,
			width: 10,
			height: 10,
		});

		const occupancyGrid = rasterize(mapData, 10);
		expect(occupancyGrid.costs[0][0]).toEqual(3);
	});

	it("Difficult Terrain intersects a cell", () => {
		const mapData: MapData = createTestMap();
		mapData.terrains.push({
			id: "tc1",
			terrain: "difficult",
			type: "circle",
			cx: 0,
			cy: 0,
			radius: 5,
		});

		const occupancyGrid = rasterize(mapData, 10);
		expect(occupancyGrid.costs[0][0]).toEqual(5);
	});

	it("Rough and difficult terrain overlap", () => {
		const mapData: MapData = createTestMap();
		mapData.terrains.push(
			{
				id: "tc1",
				terrain: "difficult",
				type: "circle",
				cx: 0,
				cy: 0,
				radius: 5,
			},
			{
				id: "tr1",
				terrain: "rough",
				type: "rectangle",
				x: 0,
				y: 0,
				width: 10,
				height: 10,
			},
		);

		const occupancyGrid = rasterize(mapData, 10);
		expect(occupancyGrid.costs[0][0]).toEqual(5);
	});

	it("Terrain and obstacle overlap", () => {
		const mapData = createTestMap();
		mapData.terrains.push({
			id: "tr1",
			terrain: "rough",
			type: "rectangle",
			x: 0,
			y: 0,
			width: 10,
			height: 10,
		});
		mapData.obstacles.push({
			id: "r1",
			type: "rectangle",
			x: 2,
			y: 2,
			width: 5,
			height: 5,
		});
		const occupancyGrid = rasterize(mapData, 10);
		expect(occupancyGrid.cells[0][0]).toEqual(true);
	});

	it("Terrain does not intersect a cell", () => {
		const mapData = createTestMap();
		mapData.terrains.push({
			id: "tr1",
			terrain: "rough",
			type: "rectangle",
			x: 0,
			y: 0,
			width: 9,
			height: 9,
		});
		const occupancyGrid = rasterize(mapData, 10);
		expect(occupancyGrid.costs[0][1]).toEqual(1);
	});

	it("Boundary contact test", () => {
		const mapData = createTestMap();
		mapData.terrains.push({
			id: "tr1",
			terrain: "rough",
			type: "rectangle",
			x: 0,
			y: 0,
			width: 10,
			height: 10,
		});
		const occupancyGrid = rasterize(mapData, 10);
		expect(occupancyGrid.costs[0][1]).toEqual(3);
	});
});

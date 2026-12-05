import MapCanvas from "./MapCanvas.tsx";
import { useState, useMemo } from "react";
import { isCellTraversable, rasterize } from "../utils/rasterization.ts";
import type { MapData } from "../types/map.ts";
import {
	createCircle,
	createRectangle,
	isPointBlocked,
	blocksEitherMarker,
	findSpawnPosition,
	isPointWithinMap,
} from "../utils/geometry.ts";
import Toolbar from "./Toolbar.tsx";
import type { ResizeDimensions, Point } from "../types/geometry.ts";
import type { EditorMode, ShapeSelection } from "../types/editor.ts";
import type {
	PathfindingAlgorithm,
	PathfindingResult,
	PathfindingRun,
} from "../types/pathfinding.ts";
import { findPath } from "../algorithms/pathfinding/index.ts";
import type { TerrainRegion, TerrainType } from "../types/terrain.ts";

export default function MapEditor() {
	const [map, setMap] = useState<MapData>(() => ({
		id: crypto.randomUUID(),
		name: "Untitled",
		width: 750,
		height: 500,
		start: null,
		goal: null,
		obstacles: [],
		terrains: [],
	}));

	const [selection, setSelection] = useState<ShapeSelection | null>(null);

	const [mode, setMode] = useState<EditorMode>("select");

	const [showGrid, setShowGrid] = useState(false);

	const [cellSize, setCellSize] = useState(15);

	const [run, setRun] = useState<PathfindingRun | null>(null);

	const grid = useMemo(() => rasterize(map, cellSize), [map, cellSize]);

	const [algorithm, setAlgorithm] = useState<PathfindingAlgorithm>("bfs");

	const [terrainType, setTerrainType] = useState<TerrainType>("rough");

	const canRun =
		grid.start !== null &&
		grid.goal !== null &&
		isCellTraversable(grid, grid.start) &&
		isCellTraversable(grid, grid.goal);

	const result =
		run?.grid === grid && run.algorithm === algorithm ? run.result : null;

	const isStale =
		run !== null && (run.grid !== grid || run.algorithm !== algorithm);

	function runPathfinding(): void {
		const result: PathfindingResult = findPath(grid, algorithm);
		setRun({ grid, result, algorithm });
	}

	function handleSetMode(mode: string): void {
		if (mode !== "select" && mode !== "goal" && mode !== "start") return;

		if (mode === "goal" || mode === "start") {
			setSelection(null);
		}
		setMode(mode);
	}

	function moveShape(
		selection: ShapeSelection | null,
		x: number,
		y: number,
	): void {
		if (selection?.kind === "obstacle") {
			setMap((previous) => {
				const updatedMap = previous.obstacles.map((obstacle) => {
					if (obstacle.id !== selection.id) return obstacle;

					if (obstacle.type === "rectangle") {
						const candidateX = {
							...obstacle,
							x: x,
						};
						if (
							blocksEitherMarker(
								candidateX,
								previous.start,
								previous.goal,
							)
						)
							candidateX.x = obstacle.x;

						const candidateFinal = {
							...candidateX,
							y: y,
						};
						if (
							blocksEitherMarker(
								candidateFinal,
								previous.start,
								previous.goal,
							)
						)
							candidateFinal.y = obstacle.y;

						return candidateFinal;
					} else {
						const candidate = {
							...obstacle,
							cx: x,
							cy: y,
						};
						if (
							blocksEitherMarker(
								candidate,
								previous.start,
								previous.goal,
							)
						)
							return obstacle;
						else return candidate;
					}
				});

				return { ...previous, obstacles: updatedMap };
			});
		} else {
			setMap((previous) => {
				const updatedMap = previous.terrains.map((terrain) => {
					if (selection?.id !== terrain.id) return terrain;

					if (terrain.type === "rectangle") {
						return { ...terrain, x, y };
					} else {
						return { ...terrain, cx: x, cy: y };
					}
				});

				return { ...previous, terrains: updatedMap };
			});
		}
	}

	function resizeShape(
		selection: ShapeSelection | null,
		dimensions: ResizeDimensions,
	): void {
		if (selection === null) return;

		if (selection.kind === "obstacle") {
			setMap((previous) => {
				const updatedMap = previous.obstacles.map((obstacle) => {
					if (obstacle.id !== selection.id) {
						return obstacle;
					}
					if (obstacle.type !== dimensions.type) {
						return obstacle;
					}

					if (
						obstacle.type === "rectangle" &&
						obstacle.type === dimensions.type
					) {
						const candidateW = {
							...obstacle,
							width: dimensions.width,
						};

						if (
							blocksEitherMarker(
								candidateW,
								previous.start,
								previous.goal,
							)
						) {
							candidateW.width = obstacle.width;
						}
						const candidateFinal = {
							...candidateW,
							height: dimensions.height,
						};

						if (
							blocksEitherMarker(
								candidateFinal,
								previous.start,
								previous.goal,
							)
						) {
							candidateFinal.height = obstacle.height;
						}

						return candidateFinal;
					} else if (
						obstacle.type === "circle" &&
						obstacle.type === dimensions.type
					) {
						const candidate = {
							...obstacle,
							radius: dimensions.radius,
						};

						if (
							blocksEitherMarker(
								candidate,
								previous.start,
								previous.goal,
							)
						) {
							return obstacle;
						} else {
							return candidate;
						}
					}

					return obstacle;
				});

				return { ...previous, obstacles: updatedMap };
			});
		}

		// terrain resizing (no collision detection)
		else {
			setMap((previous) => {
				const updatedMap = previous.terrains.map((terrain) => {
					if (terrain.id !== selection.id) {
						return terrain;
					}
					if (terrain.type !== dimensions.type) {
						return terrain;
					}

					if (
						terrain.type === "rectangle" &&
						terrain.type === dimensions.type
					) {
						return {
							...terrain,
							width: dimensions.width,
							height: dimensions.height,
						};
					} else if (
						terrain.type === "circle" &&
						terrain.type === dimensions.type
					) {
						return {
							...terrain,
							radius: dimensions.radius,
						};
					}

					return terrain;
				});

				return { ...previous, terrains: updatedMap };
			});
		}
	}

	function deleteSelectedObstacle(): void {
		if (selection === null) return;

		if (selection.kind === "obstacle") {
			const updatedMap = map.obstacles.filter(
				(o) => o.id !== selection.id,
			);

			setMap((previous) => ({
				...previous,
				obstacles: updatedMap,
			}));
		}
		// terrain selected deletion
		else {
			const updatedMap = map.terrains.filter(
				(t) => t.id !== selection.id,
			);

			setMap((previous) => ({
				...previous,
				terrains: updatedMap,
			}));
		}

		setSelection(null);
	}

	function clearMap(): void {
		setMap((previous) => ({
			...previous,
			obstacles: [],
			terrains: [],
			start: null,
			goal: null,
		}));
		setSelection(null);
	}

	function addCircle(): void {
		const circle = createCircle(5, 5, 50);
		setMap((previous) => {
			const proposed = findSpawnPosition(
				circle,
				previous.start,
				previous.goal,
				previous.width,
				previous.height,
			);
			if (proposed === null) {
				return previous;
			} else {
				return {
					...previous,
					obstacles: [...previous.obstacles, proposed],
				};
			}
		});
	}

	function addRectangle(): void {
		const rectangle = createRectangle(5, 5, 100, 100);
		setMap((previous) => {
			const proposed = findSpawnPosition(
				rectangle,
				previous.start,
				previous.goal,
				previous.width,
				previous.height,
			);

			if (proposed === null) {
				return previous;
			} else {
				return {
					...previous,
					obstacles: [...previous.obstacles, proposed],
				};
			}
		});
	}

	function placeStart(point: Point): void {
		if (
			isPointBlocked(point, map.obstacles) ||
			!isPointWithinMap(point, map.width, map.height)
		)
			return;

		const newStart = point;
		setMap((previous) => ({
			...previous,
			start: newStart,
		}));
	}

	function placeGoal(point: Point): void {
		if (
			isPointBlocked(point, map.obstacles) ||
			!isPointWithinMap(point, map.width, map.height)
		)
			return;

		const newGoal = point;
		setMap((previous) => ({
			...previous,
			goal: newGoal,
		}));
	}

	function addCircleTerrain(): void {
		const circleTerrain: TerrainRegion = {
			...createCircle(10, 10, 75),
			terrain: terrainType,
		};
		setMap((previous) => {
			return {
				...previous,
				terrains: [...previous.terrains, circleTerrain],
			};
		});
	}

	function addRectangleTerrain(): void {
		const rectangleTerrain: TerrainRegion = {
			...createRectangle(5, 5, 120, 120),
			terrain: terrainType,
		};
		setMap((previous) => {
			return {
				...previous,
				terrains: [...previous.terrains, rectangleTerrain],
			};
		});
	}

	return (
		<div>
			<Toolbar
				onAddRectangle={addRectangle}
				onAddCircle={addCircle}
				onClearMap={clearMap}
				onDeleteSelected={deleteSelectedObstacle}
				canDelete={selection?.id !== null}
				mode={mode}
				onModeChange={handleSetMode}
				showGrid={showGrid}
				onToggleGrid={() => {
					setShowGrid(!showGrid);
				}}
				cellSize={cellSize}
				onCellSizeChange={setCellSize}
				canRun={canRun}
				onRunPathfinding={runPathfinding}
				algorithm={algorithm}
				onAlgorithmChange={setAlgorithm}
				selectedTerrainType={terrainType}
				onSelectedTerrainTypeChange={setTerrainType}
				onAddRectangleTerrain={addRectangleTerrain}
				onAddCircleTerrain={addCircleTerrain}
			/>

			<div
				className="stale-result-notice"
				role="status"
				style={{
					color: "crimson",
					visibility: isStale ? "visible" : "hidden",
				}}
			>
				Pathfinding inputs changed. Run again to update the route.
			</div>

			<MapCanvas
				map={map}
				selection={selection}
				onSelectShape={setSelection}
				onMoveShape={moveShape}
				onResizeShape={resizeShape}
				mode={mode}
				onPlaceStart={placeStart}
				onPlaceGoal={placeGoal}
				grid={grid}
				showGrid={showGrid}
				result={result}
			/>
		</div>
	);
}

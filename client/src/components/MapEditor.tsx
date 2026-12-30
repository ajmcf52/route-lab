import "./MapEditor.css";
import MapCanvas from "./MapCanvas.tsx";
import MetricsPanel from "./MetricsPanel.tsx";
import { useState, useMemo, useEffect } from "react";
import { isCellTraversable, rasterize } from "../utils/rasterization.ts";
import type { MapSummary, MapData, UserInputtedMap } from "../types/map.ts";
import {
	createCircle,
	createRectangle,
	isPointBlocked,
	blocksEitherMarker,
	findSpawnPosition,
	isPointWithinMap,
} from "../utils/geometry.ts";
import Toolbar from "./Toolbar.tsx";
import type { ResizeDimensions, Point, Obstacle } from "../types/geometry.ts";
import type { EditorMode, ShapeSelection } from "../types/editor.ts";
import type {
	PathfindingAlgorithm,
	PathfindingResult,
	PathfindingRun,
	ComparisonRun,
} from "../types/pathfinding.ts";
import { findPath } from "../algorithms/pathfinding/index.ts";
import type { TerrainRegion, TerrainType } from "../types/terrain.ts";
import { compareAlgorithms } from "../algorithms/pathfinding/compare.ts";
import ComparisonPanel from "./ComparisonPanel.tsx";
import {
	getMapById,
	listMaps,
	createMap,
	updateMap,
	deleteMap,
} from "../api/mapApi.ts";
import { MapManagementPanel } from "./MapManagementPanel.tsx";
import BenchmarkModal from "./benchmarking/BenchmarkModal.tsx";

const DEFAULT_CELL_SIZE = 15;

type PendingMapAction = { type: "new" } | { type: "load"; id: string };

/**
 * Main component of the application. Contains most of the data flow logic and
 * holds other, small components inside of it.
 */

export default function MapEditor() {
	const [map, setMap] = useState<MapData>(createEmptyMap);

	const [selection, setSelection] = useState<ShapeSelection | null>(null);

	const [mode, setMode] = useState<EditorMode>("select");

	const [showGrid, setShowGrid] = useState(false);

	const [cellSize, setCellSize] = useState(DEFAULT_CELL_SIZE);

	const [run, setRun] = useState<PathfindingRun | null>(null);

	const grid = useMemo(() => rasterize(map, cellSize), [map, cellSize]);

	const [algorithm, setAlgorithm] = useState<PathfindingAlgorithm>("bfs");

	const [terrainType, setTerrainType] = useState<TerrainType>("rough");

	const [visibleCount, setVisibleCount] = useState(0);

	const [cellsPerTick, setCellsPerTick] = useState(5);

	const [playRequested, setPlayRequested] = useState(false);

	const [comparisonRun, setComparisonRun] = useState<ComparisonRun | null>(
		null,
	);

	const [savedMaps, setSavedMaps] = useState<MapSummary[]>([]);

	const [isLoadingMaps, setIsLoadingMaps] = useState(false);

	const [persistenceError, setPersistenceError] = useState<string | null>(
		null,
	);

	const [persistedMapId, setPersistedMapId] = useState<string | null>(null);

	const [isSaving, setIsSaving] = useState(false);

	const [isDeleting, setIsDeleting] = useState(false);

	const [baselineSnapshot, setBaselineSnapshot] = useState(() =>
		createMapSnapshot(map, cellSize),
	);

	const [pendingAction, setPendingAction] = useState<PendingMapAction | null>(
		null,
	);

	const [isBenchmarkOpen, setIsBenchmarkOpen] = useState(false);

	const isDirty = createMapSnapshot(map, cellSize) !== baselineSnapshot;

	const canRun =
		grid.start !== null &&
		grid.goal !== null &&
		isCellTraversable(grid, grid.start) &&
		isCellTraversable(grid, grid.goal);

	const result =
		run?.grid === grid && run.algorithm === algorithm ? run.result : null;

	const isStale =
		run !== null && (run.grid !== grid || run.algorithm !== algorithm);

	const canPlay = result !== null && visibleCount < result.explored.length;

	const canRestart = result !== null;

	const isPlaying = playRequested && canPlay;

	const canStep = canPlay && !isPlaying;

	const comparisonResults =
		comparisonRun !== null && comparisonRun.grid === grid
			? comparisonRun.results
			: null;

	/**
	 * pathfinding animation update mechanism.
	 */
	useEffect(() => {
		if (!isPlaying || result === null) {
			return;
		}

		const interval = window.setInterval(() => {
			// repeat this operation
			setVisibleCount((previous) => {
				return Math.min(
					result.explored.length,
					previous + cellsPerTick,
				);
			});
		}, 20);

		return () => {
			window.clearInterval(interval);
		};
	}, [isPlaying, result, cellsPerTick]);

	/**
	 * protects against unsaved browser refreshes.
	 */
	useEffect(() => {
		if (!isDirty) {
			return;
		}

		function handleBeforeUnload(event: BeforeUnloadEvent): void {
			event.preventDefault();
		}

		window.addEventListener("beforeunload", handleBeforeUnload);

		return () => {
			window.removeEventListener("beforeunload", handleBeforeUnload);
		};
	}, [isDirty]);

	function resizeMap(newWidth: number, newHeight: number) {
		setPersistenceError(null);
		if (
			newWidth < 300 ||
			newWidth > 2500 ||
			newHeight < 300 ||
			newHeight > 2500 ||
			!Number.isInteger(newWidth) ||
			!Number.isInteger(newHeight)
		) {
			setPersistenceError(
				"Map dimensions must be between 300x300 and 2500x2500 (Integers only).",
			);
			return;
		}

		if (newWidth === map.width && newHeight === map.height) {
			return;
		}

		const oldStart = map.start;
		const oldGoal = map.goal;
		const proposedStart =
			oldStart === null
				? null
				: {
						x: Math.min(Math.max(0, oldStart.x), newWidth - 1),
						y: Math.min(Math.max(0, oldStart.y), newHeight - 1),
					};
		const proposedGoal =
			oldGoal === null
				? null
				: {
						x: Math.min(Math.max(0, oldGoal.x), newWidth - 1),
						y: Math.min(Math.max(0, oldGoal.y), newHeight - 1),
					};
		const newStart =
			proposedStart !== null &&
			!isPointBlocked(proposedStart, map.obstacles)
				? proposedStart
				: null;

		const newGoal =
			proposedGoal !== null &&
			!isPointBlocked(proposedGoal, map.obstacles)
				? proposedGoal
				: null;

		if (
			(oldStart !== null && newStart === null) ||
			(oldGoal !== null && newGoal === null)
		) {
			setPersistenceError(
				"Goal/Start removed due to obstruction. Please reset marker(s).",
			);
		}

		setMap((prev) => {
			return {
				...prev,
				width: newWidth,
				height: newHeight,
				start: newStart,
				goal: newGoal,
			};
		});
	}

	function requestNewMap(): void {
		if (isDirty) {
			setPendingAction({ type: "new" });
		} else {
			newMap();
		}
	}

	function requestLoadMap(id: string): void {
		if (isDirty) {
			setPendingAction({ type: "load", id });
		} else {
			loadMap(id);
		}
	}

	/*
	------------------------------------
	"Unsaved Changes" Modal functions
	------------------------------------
	*/

	async function executePendingAction() {
		if (pendingAction?.type === "new") {
			newMap();
		} else {
			await loadMap(pendingAction!.id);
		}
		setPendingAction(null);
	}

	async function saveAndContinue() {
		if (pendingAction === null) return;
		await saveMap();
		await executePendingAction();
	}

	async function discardAndContinue() {
		if (pendingAction === null) return;
		executePendingAction();
	}

	async function cancelPendingAction() {
		setPendingAction(null);
	}

	/*
	-----------------------------------
	Persistence Mechanism Functions
	-----------------------------------
	*/

	function createEmptyMap(): MapData {
		return {
			id: crypto.randomUUID(),
			name: "Untitled",
			width: 750,
			height: 500,
			start: null,
			goal: null,
			obstacles: [],
			terrains: [],
		};
	}

	function createMapSnapshot(map: MapData, cellSize: number): string {
		return JSON.stringify({
			name: map.name,
			width: map.width,
			height: map.height,
			start: map.start,
			goal: map.goal,
			obstacles: map.obstacles,
			terrains: map.terrains,
			cellSize: cellSize,
		});
	}

	function newMap() {
		setMap(createEmptyMap);
		setPersistedMapId(null);
		setCellSize(DEFAULT_CELL_SIZE);
		setSelection(null);
		setRun(null);
		setComparisonRun(null);
		setPlayRequested(false);
		setPersistenceError(null);

		setBaselineSnapshot(
			createMapSnapshot(createEmptyMap(), DEFAULT_CELL_SIZE),
		);
	}

	function renameMap(name: string) {
		setMap((previous) => {
			return { ...previous, name };
		});
	}

	async function saveMap(): Promise<boolean> {
		setPersistenceError(null);

		if (map.name.trim().length === 0) {
			setPersistenceError("Map name cannot be empty.");
			return false;
		}
		let saveSuccess = false;
		setIsSaving(true);

		const mapState: UserInputtedMap = {
			...map,
			cellSize,
		};

		try {
			// PUT Method
			if (persistedMapId !== null) {
				await updateMap(mapState, persistedMapId);
			}
			// POST Method
			else {
				const postedMapId = await createMap(mapState);
				setPersistedMapId(postedMapId);
				setMap((prev) => {
					return { ...prev, id: postedMapId };
				});
			}

			refreshSavedMaps();
			/* 
			Supplying a placeholder ID to satisfy the MapData type.

			ID is excluded from snapshots, as we are solely looking
			at unsaved change detection in this context.
			*/
			setBaselineSnapshot(
				createMapSnapshot({ ...mapState, id: "" }, cellSize),
			);
			saveSuccess = true;
		} catch (error) {
			setPersistenceError(
				error instanceof Error
					? error.message
					: "An unexpected error has occurred.",
			);
		} finally {
			setIsSaving(false);
		}
		if (saveSuccess) {
			setSelection(null);
		}
		return saveSuccess;
	}

	async function handleDeleteMap(id: string): Promise<void> {
		if (!window.confirm("Permanently delete this map?")) {
			return;
		}
		setIsDeleting(true);
		setPersistenceError(null);
		try {
			await deleteMap(id);
			refreshSavedMaps();
			if (persistedMapId === id) {
				setMap(createEmptyMap);
				setPersistedMapId(null);
			}
		} catch (error) {
			setPersistenceError(
				error instanceof Error
					? error.message
					: `An unexpected error occurred.`,
			);
		} finally {
			setIsDeleting(false);
		}
	}

	async function loadMap(id: string): Promise<void> {
		if (isSaving) {
			return;
		}

		setPersistenceError(null);

		try {
			const savedMap = await getMapById(id);
			setMap(savedMap);
			setCellSize(savedMap.cellSize);
			setPersistedMapId(savedMap.id);
			setBaselineSnapshot(createMapSnapshot(savedMap, savedMap.cellSize));
			setSelection(null);
		} catch (error) {
			setPersistenceError(
				error instanceof Error
					? error.message
					: "An unexpected error occurred.",
			);
		}
	}

	async function refreshSavedMaps(): Promise<void> {
		setPersistenceError(null);
		setIsLoadingMaps(true);

		try {
			const mapSummaries = await listMaps();
			setSavedMaps(mapSummaries);
		} catch (error) {
			if (error instanceof Error) {
				setPersistenceError(error.message);
			} else {
				setPersistenceError("An unexpected error occurred.");
			}
		} finally {
			setIsLoadingMaps(false);
		}
	}

	/*
	-----------------------------
	Playback control functions
	-----------------------------
	*/

	function handleSkipAnimation(): void {
		if (result === null) {
			return;
		}
		setVisibleCount(result.explored.length);
		setPlayRequested(false);
	}

	function togglePlayback(): void {
		setPlayRequested((previous) => !previous);
	}

	function restartPlayback(): void {
		setVisibleCount(0);
		setPlayRequested(false);
	}

	function runPathfinding(): void {
		setVisibleCount(0);
		setPlayRequested(false);

		const result: PathfindingResult = findPath(grid, algorithm);
		setRun({ grid, result, algorithm });
	}

	function stepSearchFunction(): void {
		setVisibleCount((previous) => {
			if (result === null) {
				return 0;
			}
			return Math.min(previous + 1, result.explored.length);
		});
	}

	/* 
	-------------------------
	Misc toolbar operations
	-------------------------
	*/

	function handleOpenBenchmark(): void {
		setIsBenchmarkOpen(true);
		refreshSavedMaps();
	}

	function handleCompareAlgorithms(): void {
		const comparisonResult = compareAlgorithms(grid);
		setComparisonRun({ grid: grid, results: comparisonResult });
	}

	function handleSetAlgorithm(newAlgorithm: PathfindingAlgorithm): void {
		setPlayRequested(false);
		setAlgorithm(newAlgorithm);
	}

	function handleSetMode(mode: string): void {
		if (mode !== "select" && mode !== "goal" && mode !== "start") return;

		if (mode === "goal" || mode === "start") {
			setSelection(null);
		}
		setMode(mode);
	}

	/*
	---------------------
	Shape manipulation
	---------------------
	*/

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

	function deleteSelectedShape(): void {
		if (selection === null) return;

		setMap((previous) => ({
			...previous,
			obstacles: map.obstacles.filter((o) => o.id !== selection.id),
			terrains: map.terrains.filter((t) => t.id !== selection.id),
		}));

		setSelection(null);
	}

	/*
	------------------------
	Map editing operations
	------------------------
	*/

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

	function addObstacle(obstacle: Obstacle): void {
		setMap((previous) => {
			const proposed = findSpawnPosition(
				obstacle,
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

	function addCircle(): void {
		addObstacle(createCircle(5, 5, 50));
	}

	function addRectangle(): void {
		addObstacle(createRectangle(5, 5, 100, 100));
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

	function placeStart(point: Point): void {
		if (
			isPointBlocked(point, map.obstacles) ||
			!isPointWithinMap(point, map.width, map.height)
		) {
			return;
		}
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
		) {
			return;
		}
		const newGoal = point;
		setMap((previous) => ({
			...previous,
			goal: newGoal,
		}));
	}

	return (
		<div>
			<div inert={pendingAction !== null || isBenchmarkOpen}>
				<Toolbar
					onAddRectangle={addRectangle}
					onAddCircle={addCircle}
					onClearMap={clearMap}
					onDeleteSelected={deleteSelectedShape}
					canDelete={selection !== null}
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
					onAlgorithmChange={handleSetAlgorithm}
					selectedTerrainType={terrainType}
					onSelectedTerrainTypeChange={setTerrainType}
					onAddRectangleTerrain={addRectangleTerrain}
					onAddCircleTerrain={addCircleTerrain}
					onStepSearchFunction={stepSearchFunction}
					onTogglePlayback={togglePlayback}
					canPlay={canPlay}
					isPlaying={isPlaying}
					onRestartPlayback={restartPlayback}
					animationDelay={cellsPerTick}
					onAnimationDelayChange={setCellsPerTick}
					onSkipAnimation={handleSkipAnimation}
					canStep={canStep}
					canRestart={canRestart}
					onCompareAlgorithms={handleCompareAlgorithms}
					onOpenBenchmarking={handleOpenBenchmark}
				/>

				<MapManagementPanel
					savedMaps={savedMaps}
					currentMap={map}
					persistenceError={persistenceError}
					isSaving={isSaving}
					isDeleting={isDeleting}
					onSaveMap={saveMap}
					onRequestLoadMap={requestLoadMap}
					onHandleDeleteMap={handleDeleteMap}
					isDirty={isDirty}
					onRenameMap={renameMap}
					onRequestNewMap={requestNewMap}
					onRefreshSavedMaps={refreshSavedMaps}
					onResizeMap={resizeMap}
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
				<div className="editor-workspace">
					<div className="editor-canvas">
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
							visibleCount={visibleCount}
						/>
					</div>

					<aside className="editor-analysis">
						{result !== null &&
							visibleCount === result.explored.length && (
								<MetricsPanel
									algorithm={algorithm}
									pathFound={result.found}
									executionTime={result.elapsedMs}
									exploreCount={result.explored.length}
									pathLength={result.path.length}
									pathCost={result.pathCost}
								/>
							)}

						{comparisonResults && (
							<ComparisonPanel results={comparisonResults} />
						)}
					</aside>
				</div>
			</div>
			{pendingAction !== null && (
				<div className="dialog-backdrop">
					<div className="unsaved-changes-dialog">
						<h3>Unsaved changes</h3>

						<p>
							Would you like to save your changes before
							continuing?
						</p>

						<button
							onClick={saveAndContinue}
							disabled={isSaving}
						>
							Save & Continue
						</button>

						<button
							onClick={discardAndContinue}
							disabled={isSaving}
						>
							Discard Changes
						</button>

						<button
							onClick={cancelPendingAction}
							disabled={isSaving}
						>
							Cancel
						</button>
					</div>
					{persistenceError && <span>{persistenceError}</span>}
				</div>
			)}
			{isBenchmarkOpen && (
				<BenchmarkModal
					savedMaps={savedMaps}
					isLoadingMaps={isLoadingMaps}
					persistenceError={persistenceError}
					onClose={() => setIsBenchmarkOpen(false)}
				/>
			)}
		</div>
	);
}

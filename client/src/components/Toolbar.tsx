import "./Toolbar.css";
import type { EditorMode } from "../types/editor";
import type { PathfindingAlgorithm } from "../types/pathfinding";
import type { TerrainType } from "../types/terrain";

type ToolbarProps = {
	onAddRectangle: () => void;
	onAddCircle: () => void;
	onClearMap: () => void;
	onDeleteSelected: () => void;
	canDelete: boolean;
	mode: EditorMode;
	onModeChange: (mode: EditorMode) => void;
	showGrid: boolean;
	onToggleGrid: () => void;
	cellSize: number;
	onCellSizeChange: (newCellSize: number) => void;
	canRun: boolean;
	onRunPathfinding: () => void;
	algorithm: string;
	onAlgorithmChange: (newAlgorithm: PathfindingAlgorithm) => void;
	selectedTerrainType: TerrainType;
	onSelectedTerrainTypeChange: (newTerrainType: TerrainType) => void;
	onAddRectangleTerrain: () => void;
	onAddCircleTerrain: () => void;
	onStepSearchFunction: () => void;
	canPlay: boolean;
	isPlaying: boolean;
	onTogglePlayback: () => void;
	onRestartPlayback: () => void;
	animationDelay: number;
	onAnimationDelayChange: (newDelay: number) => void;
	onSkipAnimation: () => void;
	canRestart: boolean;
	canStep: boolean;
	onCompareAlgorithms: () => void;
	onOpenBenchmarking: () => void;
};

export default function Toolbar(props: ToolbarProps) {
	return (
		<div className="toolbar">
			<div className="toolbar-group">
				<span className="toolbar-label">Editor Mode</span>
				<div className="toolbar-controls">
					<button
						onClick={() => props.onModeChange("start")}
						disabled={props.mode === "start"}
					>
						Place Start
					</button>
					<button
						onClick={() => props.onModeChange("goal")}
						disabled={props.mode === "goal"}
					>
						Place Goal
					</button>
					<button
						onClick={() => props.onModeChange("select")}
						disabled={props.mode === "select"}
					>
						Select Mode
					</button>
				</div>
			</div>

			<div className="toolbar-group">
				<span className="toolbar-label">Obstacles</span>
				<div className="toolbar-controls">
					<button onClick={props.onAddRectangle}>+ Rectangle</button>
					<button onClick={props.onAddCircle}>+ Circle</button>
				</div>
			</div>

			<div className="toolbar-group">
				<span className="toolbar-label">Terrain</span>
				<div className="toolbar-controls">
					<select
						value={props.selectedTerrainType}
						onChange={(e) =>
							props.onSelectedTerrainTypeChange(
								e.target.value as TerrainType,
							)
						}
					>
						<option value={"rough"}>{`Rough (3)`}</option>
						<option value={"difficult"}>{`Difficult (5)`}</option>
					</select>
					<button onClick={props.onAddRectangleTerrain}>
						+ Rectangle
					</button>
					<button onClick={props.onAddCircleTerrain}>+ Circle</button>
				</div>
			</div>

			<div className="toolbar-group">
				<span className="toolbar-label">Map Actions</span>
				<div className="toolbar-controls">
					<button onClick={props.onClearMap}>Clear Map</button>
					<button
						onClick={props.onDeleteSelected}
						disabled={!props.canDelete}
					>
						Delete
					</button>
				</div>
			</div>

			<div className="toolbar-group">
				<span className="toolbar-label">Grid</span>
				<div className="toolbar-controls">
					<button onClick={props.onToggleGrid}>Show Grid</button>
					<select
						value={props.cellSize}
						onChange={(e) =>
							props.onCellSizeChange(Number(e.target.value))
						}
					>
						<option value={10}>10</option>
						<option value={15}>15</option>
						<option value={20}>20</option>
						<option value={25}>25</option>
					</select>
				</div>
			</div>

			<div className="toolbar-group">
				<span className="toolbar-label">Pathfinding</span>
				<div className="toolbar-controls">
					<select
						value={props.algorithm}
						onChange={(e) =>
							props.onAlgorithmChange(
								e.target.value as PathfindingAlgorithm,
							)
						}
					>
						<option value={"bfs"}>BFS</option>
						<option value={"dijkstra"}>Dijkstra</option>
						<option value={"astar"}>A*</option>
					</select>
					<button
						disabled={!props.canRun}
						onClick={props.onRunPathfinding}
					>
						Run
					</button>
					<button
						disabled={!props.canStep}
						onClick={props.onStepSearchFunction}
					>
						Step
					</button>
					<button
						disabled={!props.canPlay}
						onClick={props.onTogglePlayback}
					>
						{props.isPlaying ? `Pause` : `Play`}
					</button>
					<button
						disabled={!props.canRestart}
						onClick={props.onRestartPlayback}
					>
						Restart
					</button>
					<select
						value={props.animationDelay}
						onChange={(e) =>
							props.onAnimationDelayChange(Number(e.target.value))
						}
					>
						<option value={1}>Slow</option>
						<option value={5}>Normal</option>
						<option value={25}>Fast</option>
						<option value={100}>Very Fast</option>
					</select>
					<button
						disabled={!props.canPlay}
						onClick={props.onSkipAnimation}
					>
						Skip
					</button>
					<button
						disabled={!props.canPlay}
						onClick={props.onCompareAlgorithms}
					>
						Compare Algorithms
					</button>
					<button onClick={props.onOpenBenchmarking}>
						Benchmarking
					</button>
				</div>
			</div>
		</div>
	);
}

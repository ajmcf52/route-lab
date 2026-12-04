import type { EditorMode } from "../types/editor";
import type { PathfindingAlgorithm } from "../types/pathfinding";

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
};

export default function Toolbar(props: ToolbarProps) {
	return (
		<div>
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
			<button onClick={props.onAddRectangle}>Add Rectangle</button>
			<button onClick={props.onAddCircle}>Add Circle</button>
			<button onClick={props.onClearMap}>Clear Map</button>
			<button
				onClick={props.onDeleteSelected}
				disabled={!props.canDelete}
			>
				Delete
			</button>
			<button onClick={props.onToggleGrid}>Show Grid</button>
			<select
				value={props.cellSize}
				onChange={(e) => props.onCellSizeChange(Number(e.target.value))}
			>
				<option value={10}>10</option>
				<option value={15}>15</option>
				<option value={20}>20</option>
				<option value={25}>25</option>
			</select>
			<button
				disabled={!props.canRun}
				onClick={props.onRunPathfinding}
			>
				Run
			</button>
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
			</select>
		</div>
	);
}

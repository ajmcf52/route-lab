import type { EditorMode } from "../types/editor";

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
		</div>
	);
}

import type { PathfindingAlgorithm } from "../types/pathfinding";
import "./MetricsPanel.css";

type MetricsPanelProps = {
	algorithm: PathfindingAlgorithm;
	pathFound: boolean;
	executionTime: number;
	exploreCount: number;
	pathLength: number | null;
	pathCost: number | null;
};

export default function MetricsPanel(props: MetricsPanelProps) {
	const algorithmText =
		props.algorithm === "bfs"
			? "BFS"
			: props.algorithm === "astar"
				? "A*"
				: "Dijkstra";

	return (
		<div className="metrics-panel">
			<div className="top-horizontal-panel">
				<span className="main-label">
					Search Results -- {algorithmText}
				</span>
				<span className="path-found-label">
					{props.pathFound ? `Path found` : `Path not found`}
				</span>
			</div>
			<div className="data-containers">
				<div className="output-container">
					<span className="data-label">Execution time</span>
					<span className="data-output">
						{props.executionTime.toFixed(2)} ms
					</span>
				</div>
				<div className="output-container">
					<span className="data-label">Cells explored</span>
					<span className="data-output">{props.exploreCount}</span>
				</div>
				<div className="output-container">
					<span className="data-label">Path length</span>
					<span className="data-output">
						{props.pathLength ? props.pathLength - 1 : `N/A`}
					</span>
				</div>
				<div className="output-container">
					<span className="data-label">Traversal cost</span>
					<span className="data-output">
						{props.pathCost ?? `N/A`}
					</span>
				</div>
			</div>
		</div>
	);
}

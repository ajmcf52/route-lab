import "./ComparisonPanel.css";
import type { ComparisonResult } from "../types/pathfinding";

type ComparisonPanelProps = {
	results: ComparisonResult;
};

export default function ComparisonPanel({ results }: ComparisonPanelProps) {
	const bfs = results.bfs;
	const astar = results.astar;
	const dijkstra = results.dijkstra;

	const algorithms = [results.bfs, results.dijkstra, results.astar];

	return (
		<section className="comparison-panel">
			<h3>Algorithm Comparison</h3>
			<table className="comparison-table">
				<thead>
					<tr>
						<th>Metric</th>
						<th>BFS</th>
						<th>Dijkstra</th>
						<th>A*</th>
					</tr>
				</thead>
				<tbody>
					<tr>
						<td>Path found</td>
						{algorithms.map((result, i) => (
							<td key={i}>{result.found ? "Yes" : "No"}</td>
						))}
					</tr>
					<tr>
						<td>Execution time (ms)</td>
						{algorithms.map((result, i) => (
							<td key={i}>{result.elapsedMs.toFixed(2)}</td>
						))}
					</tr>
					<tr>
						<td>Explored cells</td>
						{algorithms.map((result, i) => (
							<td key={i}>{result.explored.length}</td>
						))}
					</tr>
					<tr>
						<td>Path length</td>
						{algorithms.map((result, i) => (
							<td key={i}>
								{result.found ? result.path.length - 1 : "—"}
							</td>
						))}
					</tr>
					<tr>
						<td>Traversal cost</td>
						{algorithms.map((result, i) => (
							<td key={i}>
								{result.found ? result.pathCost : "—"}
							</td>
						))}
					</tr>
				</tbody>
			</table>
		</section>
	);
}

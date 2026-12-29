import { Activity, useState } from "react";
import type {
	BenchmarkAggregate,
	BenchmarkMetric,
	BenchmarkMetrics,
	BenchmarkResult,
} from "../../types/benchmark";

import "./BenchmarkResults.css";
import type { PathfindingAlgorithm } from "../../types/pathfinding";

const ALGORITHMS: PathfindingAlgorithm[] = ["bfs", "dijkstra", "astar"];

const ALGORITHM_NAMES = {
	bfs: "BFS",
	dijkstra: "Dijkstra",
	astar: "A*",
};

const METRIC_TABS: {
	id: BenchmarkMetric;
	label: string;
}[] = [
	{ id: "executionTime", label: "Execution Time" },
	{ id: "exploredCount", label: "Explored Count" },
	{ id: "pathCost", label: "Path Cost" },
	{ id: "pathLength", label: "Path Length" },
	{ id: "successRate", label: "Success Rate" },
];

type BenchmarkResultsProps = {
	result: BenchmarkResult;
};

function getAggregateValue(
	aggregate: BenchmarkAggregate,
	metric: BenchmarkMetric,
): number | null {
	switch (metric) {
		case "executionTime":
			return aggregate.avgElapsedMs;
		case "exploredCount":
			return aggregate.avgExploredCount;
		case "pathLength":
			return aggregate.avgPathLength;
		case "pathCost":
			return aggregate.avgPathCost;
		case "successRate":
			return aggregate.totalRunCount === 0
				? null
				: (aggregate.successfulRunCount / aggregate.totalRunCount) *
						100;
	}
}

function getMapValue(
	metrics: BenchmarkMetrics,
	metric: BenchmarkMetric,
): number | boolean | null {
	switch (metric) {
		case "executionTime":
			return metrics.executionTime;
		case "exploredCount":
			return metrics.exploredCount;
		case "pathLength":
			return metrics.pathLength;
		case "pathCost":
			return metrics.pathCost;
		case "successRate":
			return metrics.pathFound;
	}
}

function formatMetricValue(
	value: number | boolean | null,
	metric: BenchmarkMetric,
	isAggregate: boolean,
): string {
	if (value === null) return "N/A";

	if (typeof value === "boolean") {
		return value === true ? "Found" : "Not Found";
	}

	if (
		!isAggregate &&
		(metric === "exploredCount" || metric === "pathLength")
	) {
		return value.toFixed(0);
	}

	let returnValue = value.toFixed(2);
	if (metric === "executionTime") {
		returnValue += " ms";
	}
	if (metric === "successRate") {
		returnValue += "%";
	}
	return returnValue;
}

export default function BenchmarkResults({ result }: BenchmarkResultsProps) {
	const [activeMetric, setActiveMetric] =
		useState<BenchmarkMetric>("executionTime");

	return (
		<div>
			<div className="benchmark-tabs">
				{METRIC_TABS.map((tab) => {
					return (
						<button
							key={tab.id}
							onClick={() => setActiveMetric(tab.id)}
							className={activeMetric === tab.id ? "active" : ""}
						>
							{tab.label}
						</button>
					);
				})}
			</div>
			<div className="benchmark-aggregate">
				<h3>Aggregate Results</h3>

				<div className="benchmark-aggregate-grid">
					{ALGORITHMS.map((algorithm) => {
						const aggregate = result.aggregateResults[algorithm];

						const value = getAggregateValue(
							aggregate,
							activeMetric,
						);

						return (
							<div
								key={algorithm}
								className="benchmark-stat"
							>
								<h4>{ALGORITHM_NAMES[algorithm]}</h4>
								<p>
									{formatMetricValue(
										value,
										activeMetric,
										true,
									)}
								</p>
							</div>
						);
					})}
				</div>
			</div>
			<div className="benchmark-per-map">
				<h3>Per-Map Results</h3>

				<table className="benchmark-table">
					<thead>
						<tr>
							<th>Map</th>
							{ALGORITHMS.map((algorithm) => (
								<th key={algorithm}>
									{ALGORITHM_NAMES[algorithm]}
								</th>
							))}
						</tr>
					</thead>

					<tbody>
						{result.mapResults.map((mapResult) => (
							<tr key={mapResult.mapId}>
								<td>{mapResult.mapName}</td>

								{ALGORITHMS.map((algorithm) => {
									const metrics =
										mapResult.results[algorithm];
									const value = getMapValue(
										metrics,
										activeMetric,
									);

									return (
										<td key={algorithm}>
											{formatMetricValue(
												value,
												activeMetric,
												false,
											)}
										</td>
									);
								})}
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</div>
	);
}

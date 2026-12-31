import { useState } from "react";

import type { BenchmarkResult } from "../../types/benchmark";
import type { MapSummary } from "../../types/map";

import { getMapById } from "../../api/mapApi";
import { runBenchmark } from "../../utils/benchmark";

import "./BenchmarkModal.css";
import BenchmarkResults from "./BenchmarkResults";

type BenchmarkModalProps = {
	savedMaps: MapSummary[];
	isLoadingMaps: boolean;
	persistenceError: string | null;
	onClose: () => void;
};

/**
 * manages the multi-map benchmarking workflow:
 *   - selection of saved maps to benchmark
 *   - retrieval of complete selected map data
 *   - benchmark execution and results
 *   - loading and error handling
 */
export default function BenchmarkModal({
	savedMaps,
	isLoadingMaps,
	persistenceError: errorMsg,
	onClose,
}: BenchmarkModalProps) {
	const [selectedMapIds, setSelectedMapIds] = useState<string[]>([]);
	const [benchmarkResult, setBenchmarkResult] =
		useState<BenchmarkResult | null>(null);

	const [isBenchmarking, setIsBenchmarking] = useState(false);
	const [benchmarkError, setBenchmarkError] = useState<string | null>(null);

	function toggleMapSelection(id: string) {
		setSelectedMapIds((previous) => {
			if (previous.includes(id)) {
				return previous.filter((mapId) => mapId !== id);
			}
			return [...previous, id];
		});
	}

	/**
	 * benchmark flow function
	 */
	async function handleRunBenchmark() {
		if (selectedMapIds.length === 0) {
			setBenchmarkError(
				"Please select at least one map for benchmarking.",
			);
			return;
		}
		setBenchmarkError(null);
		setBenchmarkResult(null);

		setIsBenchmarking(true);
		try {
			const maps = await Promise.all(
				selectedMapIds.map((id) => getMapById(id)),
			);

			const result = runBenchmark(maps);
			setBenchmarkResult(result);
		} catch (error) {
			setBenchmarkError(
				error instanceof Error
					? error.message
					: "An unexpected error occurred while benchmarking.",
			);
		} finally {
			setIsBenchmarking(false);
		}
	}

	return (
		<div className="dialog-backdrop">
			<div className="benchmark-modal">
				<div className="benchmark-header">
					<h2>Multi-Map Benchmark</h2>
					<button onClick={onClose}>Close</button>
				</div>
				<div className="benchmark-map-selection">
					<label>Select maps</label>
					<div>
						{savedMaps.map((map) => {
							return (
								<div key={map.id}>
									<input
										type="checkbox"
										checked={selectedMapIds.includes(
											map.id,
										)}
										onChange={() =>
											toggleMapSelection(map.id)
										}
										disabled={isBenchmarking}
									/>
									<label key={map.id}>{map.name}</label>
								</div>
							);
						})}
					</div>

					<div className="benchmark-footer">
						<p>{selectedMapIds.length} maps selected</p>
						<button
							onClick={handleRunBenchmark}
							disabled={
								selectedMapIds.length === 0 ||
								isBenchmarking ||
								isLoadingMaps
							}
						>
							{isBenchmarking
								? "Benchmarking..."
								: "Run Benchmark"}
						</button>
					</div>
					<div>
						{benchmarkResult !== null && (
							<BenchmarkResults result={benchmarkResult} />
						)}
					</div>
					<p
						role="alert"
						style={{ color: "crimson" }}
						hidden={!benchmarkError}
					>
						{benchmarkError}
					</p>
				</div>
			</div>
		</div>
	);
}

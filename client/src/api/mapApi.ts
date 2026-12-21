import type { MapSummary, SavedMap } from "../types/map";

export async function listMaps(): Promise<MapSummary[]> {
	const response = await fetch("/api/maps");

	if (!response.ok || response.body === null) {
		console.error("Error fetching /api/maps: ", response.body);
	}

	// body of the response is an array of MapSummary objects.

	const mapSummaries: MapSummary[] = await response.json();

	return mapSummaries;
}

export async function getMapById(id: string): Promise<SavedMap> {
	const response = await fetch(`/api/maps/${id}`);

	if (!response.ok || response.body === null) {
		console.error(`Error fetching /api/maps/${id}: `, response.body);
	}

	const savedMap = await response.json();

	return savedMap;
}

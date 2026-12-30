import type { MapSummary, SavedMap, UserInputtedMap } from "../types/map";

export async function listMaps(): Promise<MapSummary[]> {
	const response = await fetch("/api/maps");

	if (!response.ok || response.body === null) {
		const errorBody = await response.text();
		console.error(errorBody);
		throw new Error(`Request failed: ${response.status}`);
	}

	// body of the response is an array of MapSummary objects.

	const mapSummaries: MapSummary[] = await response.json();

	return mapSummaries;
}

export async function deleteMap(id: string): Promise<void> {
	const response = await fetch(`/api/maps/${id}`, {
		method: "DELETE",
		headers: {
			"Content-Type": "application/json",
		},
	});

	if (!response.ok) {
		const errorBody = await response.text();
		console.error(errorBody);
		throw new Error(`DELETE Request failed: ${response.status}`);
	}
}

/*
Returns a "Saved Map" representation. This includes more 
detail than what is returns per map in listMaps().
*/

export async function getMapById(id: string): Promise<SavedMap> {
	const response = await fetch(`/api/maps/${id}`);

	if (!response.ok || response.body === null) {
		const errorBody = await response.text();
		console.error(errorBody);
		throw new Error(`Request failed: ${response.status}`);
	}

	const savedMap = await response.json();

	return savedMap;
}

export async function createMap(map: UserInputtedMap): Promise<string> {
	const response = await fetch("/api/maps/", {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
		},
		body: JSON.stringify(map),
	});

	if (!response.ok || response.body === null) {
		const errorBody = await response.text();
		console.error(errorBody);
		throw new Error(`Request failed: ${response.status}`);
	}

	const postedMapId = await response.json();

	return postedMapId;
}

export async function updateMap(
	map: UserInputtedMap,
	id: string,
): Promise<void> {
	const response = await fetch(`/api/maps/${id}`, {
		method: "PUT",
		headers: {
			"Content-Type": "application/json",
		},
		body: JSON.stringify(map),
	});

	if (!response.ok) {
		const errorBody = await response.text();
		console.error(errorBody);
		throw new Error(`Request failed: ${response.status}`);
	}
}

import { useState } from "react";
import type { MapData, MapSummary } from "../types/map";
import "./MapManagementPanel.css";

type MapDimensionsInputProps = {
	width: number;
	height: number;
	onResizeMap: (width: number, height: number) => void;
};

function MapDimensionsInput({
	width,
	height,
	onResizeMap,
}: MapDimensionsInputProps) {
	const [draftWidth, setDraftWidth] = useState(String(width));
	const [draftHeight, setDraftHeight] = useState(String(height));

	return (
		<div className="dimensions-management">
			<label htmlFor="map-width">Width</label>
			<input
				id="map-width"
				type="number"
				min={300}
				max={2500}
				step={1}
				value={draftWidth}
				onChange={(evt) => setDraftWidth(evt.target.value)}
			/>

			<label htmlFor="map-height">Height</label>
			<input
				id="map-height"
				type="number"
				min={300}
				max={2500}
				step={1}
				value={draftHeight}
				onChange={(evt) => setDraftHeight(evt.target.value)}
			/>
			<button
				onClick={() => {
					onResizeMap(Number(draftWidth), Number(draftHeight));
				}}
			>
				Resize Map
			</button>
		</div>
	);
}

type MapManagementProps = {
	savedMaps: MapSummary[];
	currentMap: MapData;
	persistenceError: string | null;
	isSaving: boolean;
	isDeleting: boolean;
	isDirty: boolean;
	onSaveMap: () => Promise<boolean>;
	onRequestLoadMap: (id: string) => void;
	onHandleDeleteMap: (id: string) => Promise<void>;
	onRenameMap: (newName: string) => void;
	onRequestNewMap: () => void;
	onRefreshSavedMaps: () => Promise<void>;
	onResizeMap: (newWidth: number, newHeight: number) => void;
};

export function MapManagementPanel({
	savedMaps,
	currentMap,
	persistenceError,
	isSaving,
	isDeleting,
	isDirty,
	onSaveMap,
	onRequestLoadMap,
	onHandleDeleteMap,
	onRenameMap,
	onRequestNewMap,
	onRefreshSavedMaps,
	onResizeMap,
}: MapManagementProps) {
	const [selectedMapId, setSelectedMapId] = useState<string>("");

	return (
		<div className="map-management-panel">
			<div className="map-management-current">
				<label htmlFor="map-name">Map name</label>
				<input
					id="map-name"
					type="text"
					value={currentMap.name}
					onChange={(evt) => onRenameMap(evt.target.value)}
					placeholder="Enter map name.."
				/>

				<MapDimensionsInput
					key={`${currentMap.id}-${currentMap.width}-${currentMap.height}`}
					width={currentMap.width}
					height={currentMap.height}
					onResizeMap={onResizeMap}
				/>

				<div className="map-management-actions">
					<button
						disabled={isSaving}
						onClick={onSaveMap}
					>
						Save Map
					</button>
					<button onClick={onRequestNewMap}>New Map</button>
				</div>
				<span style={{ visibility: isDirty ? "visible" : "hidden" }}>
					Unsaved changes
				</span>
			</div>
			<div className="map-management-saved">
				<select
					id="saved-maps"
					value={selectedMapId}
					onChange={(evt) => setSelectedMapId(evt.target.value)}
				>
					<option value={""}>Select a saved map</option>
					{savedMaps.map((map) => (
						<option
							key={map.id}
							value={map.id}
						>
							{map.name}
						</option>
					))}
				</select>
				<div>
					<button
						onClick={() => {
							onRequestLoadMap(selectedMapId);
						}}
						disabled={
							isDeleting || isSaving || selectedMapId.length === 0
						}
					>
						Load
					</button>
					<button
						onClick={() => {
							onHandleDeleteMap(selectedMapId);
						}}
						disabled={
							isDeleting || isSaving || selectedMapId.length === 0
						}
					>
						Delete
					</button>
					<button onClick={onRefreshSavedMaps}>Refresh</button>
				</div>
				{persistenceError !== null && (
					<div className="persistence-error">{persistenceError}</div>
				)}
			</div>
		</div>
	);
}

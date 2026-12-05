import type { PathfindingResult } from "../types/pathfinding";
import type { GridPoint } from "../types/grid";
import { getCellBounds } from "../utils/rasterization";

type PathOverlayProps = {
	result: PathfindingResult;
	cellSize: number;
	mapWidth: number;
	mapHeight: number;
};

export default function PathOverlay({
	result,
	cellSize,
	mapWidth,
	mapHeight,
}: PathOverlayProps) {
	return (
		<g pointerEvents="none">
			{
				// explored cells
				result.explored.map((gPoint: GridPoint, index: number) => {
					const cell = getCellBounds(
						gPoint,
						cellSize,
						mapWidth,
						mapHeight,
					);

					return (
						<rect
							key={`explored-${index}`}
							x={cell.x}
							y={cell.y}
							width={cell.width}
							height={cell.height}
							fill="#2EADDB"
							fillOpacity={0.33}
						/>
					);
				})
			}
			{
				// final path
				result.path.map((gPoint: GridPoint, index: number) => {
					const cell = getCellBounds(
						gPoint,
						cellSize,
						mapWidth,
						mapHeight,
					);

					return (
						<rect
							key={`path-${index}`}
							x={cell.x}
							y={cell.y}
							width={cell.width}
							height={cell.height}
							fill="#DBD22E"
						/>
					);
				})
			}
		</g>
	);
}

import type { PathfindingResult } from "../types/pathfinding";
import type { GridPoint } from "../types/grid";
import { getCellBounds } from "../utils/rasterization";

type PathOverlayProps = {
	result: PathfindingResult;
	cellSize: number;
	mapWidth: number;
	mapHeight: number;
	visibleCount: number;
};

export default function PathOverlay({
	result,
	cellSize,
	mapWidth,
	mapHeight,
	visibleCount,
}: PathOverlayProps) {
	return (
		<g pointerEvents="none">
			{
				// showing only what's been visibly counted by the animation thus far
				result.explored
					.slice(0, visibleCount)
					.map((gPoint: GridPoint, index: number) => {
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
				visibleCount >= result.explored.length &&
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

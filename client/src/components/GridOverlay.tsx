import type { OccupancyGrid } from "../types/grid";

type GridOverlayProps = {
	grid: OccupancyGrid;
	mapWidth: number;
	mapHeight: number;
};

export default function GridOverlay({
	grid,
	mapWidth,
	mapHeight,
}: GridOverlayProps) {
	return (
		<g pointerEvents="none">
			{grid.cells.map((row: boolean[], rowIndex: number) =>
				row.map((blocked: boolean, colIndex: number) => {
					// determine x, y, height, width.

					const x = colIndex * grid.cellSize;
					const y = rowIndex * grid.cellSize;
					const width = Math.min(grid.cellSize, mapWidth - x);
					const height = Math.min(grid.cellSize, mapHeight - y);

					return (
						<rect
							key={`${rowIndex}-${colIndex}`}
							x={x}
							y={y}
							width={width}
							height={height}
							fill={blocked ? "rgba(220, 38, 38, 0.25)" : "none"}
							stroke="rgba(128,128,128,0.3)"
							strokeWidth={0.5}
						/>
					);
				}),
			)}
		</g>
	);
}

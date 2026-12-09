export type GridPoint = {
	row: number;
	col: number;
};

export type OccupancyGrid = {
	rows: number;
	cols: number;
	cellSize: number;
	cells: boolean[][];
	start: GridPoint | null;
	goal: GridPoint | null;
	costs: number[][];
};

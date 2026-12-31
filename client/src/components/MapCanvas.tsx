import type { MapData } from "../types/map";
import type {
	Obstacle,
	Point,
	ResizeDimensions,
	Shape,
	ShapeKind,
} from "../types/geometry";
import { useRef } from "react";
import type { PointerEvent } from "react";
import type { EditorMode, ShapeSelection } from "../types/editor";
import type { OccupancyGrid } from "../types/grid";
import GridOverlay from "./GridOverlay";
import type { PathfindingResult } from "../types/pathfinding";
import PathOverlay from "../components/PathOverlay";
import { TERRAIN_COLORS } from "../types/terrain";

type MapCanvasProps = {
	map: MapData;
	selection: ShapeSelection | null;
	onSelectShape: (selection: ShapeSelection | null) => void;
	onMoveShape: (
		selection: ShapeSelection | null,
		x: number,
		y: number,
	) => void;
	onResizeShape: (
		selection: ShapeSelection | null,
		dimensions: ResizeDimensions,
	) => void;
	mode: EditorMode;
	onPlaceStart: (point: Point) => void;
	onPlaceGoal: (point: Point) => void;
	grid: OccupancyGrid;
	showGrid: boolean;
	result: PathfindingResult | null;
	visibleCount: number;
};

type InteractionState = ShapeSelection & {
	offsetX: number;
	offsetY: number;
};

export default function MapCanvas({
	map,
	selection,
	onSelectShape,
	onMoveShape,
	onResizeShape,
	mode,
	onPlaceStart,
	onPlaceGoal,
	grid,
	showGrid,
	result,
	visibleCount,
}: MapCanvasProps) {
	const svgRef = useRef<SVGSVGElement>(null);

	const dragRef = useRef<InteractionState | null>(null);

	const resizeRef = useRef<InteractionState | null>(null);

	/* 
	We use a transformation matrix to move from a global
	coordinate to an on-canvas SVG coordinate system.
	*/

	function toMapCoordinates(mouseX: number, mouseY: number): Point | null {
		if (svgRef.current === null) return null;

		const mat = svgRef.current.getScreenCTM();
		if (mat === null) return null;

		const pt = svgRef.current.createSVGPoint();
		pt.x = mouseX;
		pt.y = mouseY;

		const domPoint = pt.matrixTransform(mat.inverse());

		return {
			x: domPoint.x,
			y: domPoint.y,
		};
	}

	function endInteraction(): void {
		dragRef.current = null;
		resizeRef.current = null;
	}

	function handleCanvasPointerDown(evt: PointerEvent<SVGElement>): void {
		if (mode === "select") {
			onSelectShape(null);
			return;
		}
		if (svgRef.current === null) return;

		const pt = toMapCoordinates(evt.clientX, evt.clientY);
		if (pt === null) return;

		if (mode === "goal") {
			onPlaceGoal(pt);
		} else {
			onPlaceStart(pt);
		}
	}

	function handlePointerDown(
		evt: PointerEvent<SVGElement>,
		shape: Shape,
		kind: ShapeKind,
	): void {
		if (mode !== "select") return;

		evt.stopPropagation();

		const svgPt = toMapCoordinates(evt.clientX, evt.clientY);

		if (svgPt === null) return;

		let oX, oY;
		if (shape.type === "circle") {
			oX = shape.cx;
			oY = shape.cy;
		} else {
			oX = shape.x;
			oY = shape.y;
		}

		dragRef.current = {
			...{ id: shape.id, kind },
			offsetX: svgPt.x - oX,
			offsetY: svgPt.y - oY,
		};

		onSelectShape({ id: shape.id, kind: kind });

		if (svgRef.current === null) return;
		svgRef.current.setPointerCapture(evt.pointerId);
	}

	/*
	Using resize and drag refs to keep track of and 
	allow continuous user actions. 
	*/

	function handlePointerMove(evt: PointerEvent<SVGElement>): void {
		if (dragRef.current === null && resizeRef.current === null) return;

		const svgPt = toMapCoordinates(evt.clientX, evt.clientY);

		if (svgPt === null) return;

		if (dragRef.current !== null) {
			const newPos = {
				x: svgPt.x - dragRef.current.offsetX,
				y: svgPt.y - dragRef.current.offsetY,
			};

			onMoveShape(
				{ id: dragRef.current.id, kind: dragRef.current.kind },
				newPos.x,
				newPos.y,
			);
		} else if (resizeRef.current !== null) {
			const resize = resizeRef.current;

			const shape =
				resize.kind === "obstacle"
					? map.obstacles.find((o) => o.id === resize.id)
					: map.terrains.find((t) => t.id === resize.id);

			if (shape === undefined) return;

			const newPos = {
				x: svgPt.x - resize.offsetX,
				y: svgPt.y - resize.offsetY,
			};

			if (shape.type === "circle") {
				onResizeShape(
					{ id: resize.id, kind: resize.kind },
					{
						type: shape.type,
						radius: Math.max(10, newPos.x - shape.cx),
					},
				);
			} else {
				onResizeShape(
					{ id: resize.id, kind: resize.kind },
					{
						type: shape.type,
						width: Math.max(10, newPos.x - shape.x),
						height: Math.max(10, newPos.y - shape.y),
					},
				);
			}
		}
	}

	function handleResizeStart(
		evt: PointerEvent<SVGElement>,
		shape: Shape,
		kind: ShapeKind,
	): void {
		if (mode !== "select") return;

		evt.stopPropagation();

		const svgPt = toMapCoordinates(evt.clientX, evt.clientY);

		if (svgPt === null || svgRef.current === null) return;

		/* 
		to resize, we calculate the positional difference
		between the resize handle and the current position of
		the mouse.

		This offset is then added to the current dimensions of
		the shape we are currently interacting with--all of this
		is done in handlePointerMove().
		*/

		const resizeCtr =
			shape.type === "rectangle"
				? {
						x: shape.x + shape.width,
						y: shape.y + shape.height,
					}
				: {
						x: shape.cx + shape.radius,
						y: shape.cy,
					};

		const ptOffset = {
			x: svgPt.x - resizeCtr.x,
			y: svgPt.y - resizeCtr.y,
		};

		resizeRef.current = {
			...{ id: shape.id, kind },
			offsetX: ptOffset.x,
			offsetY: ptOffset.y,
		};

		svgRef.current.setPointerCapture(evt.pointerId);
	}

	function renderShape(shape: Shape, kind: ShapeKind, fill: string) {
		const isSelected =
			selection !== null &&
			selection.id === shape.id &&
			selection.kind === kind;

		switch (shape.type) {
			case "circle":
				return (
					<g key={shape.id}>
						<circle
							r={shape.radius}
							cx={shape.cx}
							cy={shape.cy}
							onPointerDown={(evt) => {
								handlePointerDown(evt, shape, kind);
							}}
							fill={fill}
							stroke={isSelected ? "dodgerblue" : "none"}
							strokeWidth={3}
							cursor="pointer"
						/>
						{isSelected && (
							<rect
								x={shape.cx + shape.radius - 4}
								y={shape.cy - 4}
								width={8}
								height={8}
								fill="white"
								stroke="dodgerblue"
								cursor="ew-resize"
								onPointerDown={(evt) =>
									handleResizeStart(evt, shape, kind)
								}
							/>
						)}
					</g>
				);
			case "rectangle":
				return (
					<g key={shape.id}>
						<rect
							x={shape.x}
							y={shape.y}
							width={shape.width}
							height={shape.height}
							onPointerDown={(evt) => {
								handlePointerDown(evt, shape, kind);
							}}
							fill={fill}
							stroke={isSelected ? "dodgerblue" : "none"}
							strokeWidth={3}
							cursor="pointer"
						/>

						{isSelected && (
							<rect
								x={shape.x + shape.width - 4}
								y={shape.y + shape.height - 4}
								width={8}
								height={8}
								fill="white"
								stroke="dodgerblue"
								cursor="ew-resize"
								onPointerDown={(evt) =>
									handleResizeStart(evt, shape, kind)
								}
							/>
						)}
					</g>
				);
		}
	}

	return (
		<svg
			ref={svgRef}
			viewBox={`0 0 ${map.width} ${map.height}`}
			width={map.width}
			height={map.height}
			style={{ border: "1px solid gray" }}
			onPointerDown={handleCanvasPointerDown}
			onPointerMove={handlePointerMove}
			onPointerUp={endInteraction}
			onPointerCancel={endInteraction}
			onLostPointerCapture={endInteraction}
		>
			{map.terrains.map((t) => {
				return renderShape(t, "terrain", TERRAIN_COLORS[t.terrain]);
			})}

			{result !== null && (
				<PathOverlay
					result={result}
					cellSize={grid.cellSize}
					mapWidth={map.width}
					mapHeight={map.height}
					visibleCount={visibleCount}
				/>
			)}

			{showGrid && (
				<GridOverlay
					grid={grid}
					mapWidth={map.width}
					mapHeight={map.height}
				/>
			)}

			{map.obstacles.map((obstacle) => {
				return renderShape(obstacle, "obstacle", "black");
			})}

			{map.start !== null && (
				<circle
					cx={map.start.x}
					cy={map.start.y}
					r={8}
					fill="green"
					stroke="white"
					strokeWidth={2}
					pointerEvents="none"
				/>
			)}
			{map.goal !== null && (
				<circle
					cx={map.goal.x}
					cy={map.goal.y}
					r={8}
					fill="red"
					stroke="white"
					strokeWidth={2}
					pointerEvents="none"
				/>
			)}
		</svg>
	);
}

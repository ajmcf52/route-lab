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
};

type DragState = ShapeSelection & {
	offsetX: number;
	offsetY: number;
};

type ResizeState = ShapeSelection & {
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
}: MapCanvasProps) {
	const svgRef = useRef<SVGSVGElement>(null);

	const dragRef = useRef<DragState | null>(null);

	const resizeRef = useRef<ResizeState | null>(null);

	function toMapCoordinates(mouseX: number, mouseY: number): Point | null {
		if (svgRef.current === null) return null;

		const mat = svgRef.current.getScreenCTM();
		if (mat === null) return null;

		const pt = svgRef.current.createSVGPoint();
		pt.x = mouseX;
		pt.y = mouseY;

		return pt.matrixTransform(mat.inverse());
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
			if (resizeRef.current.kind === "obstacle") {
				const resize = resizeRef.current;
				const obstacle = map.obstacles.find((o) => o.id === resize.id);

				if (obstacle === undefined) return;

				const newPos = {
					x: svgPt.x - resize.offsetX,
					y: svgPt.y - resize.offsetY,
				};

				if (obstacle.type === "rectangle") {
					onResizeShape(selection, {
						type: "rectangle",
						width: Math.max(10, newPos.x - obstacle.x),
						height: Math.max(10, newPos.y - obstacle.y),
					});
				} else {
					onResizeShape(selection, {
						type: "circle",
						radius: Math.max(10, newPos.x - obstacle.cx),
					});
				}
			} else {
				const resize = resizeRef.current;
				const terrain = map.terrains.find((t) => t.id === resize.id);

				if (terrain === undefined) return;

				const newPos = {
					x: svgPt.x - resize.offsetX,
					y: svgPt.y - resize.offsetY,
				};

				if (terrain.type === "rectangle") {
					onResizeShape(selection, {
						type: "rectangle",
						width: Math.max(10, newPos.x - terrain.x),
						height: Math.max(10, newPos.y - terrain.y),
					});
				} else {
					onResizeShape(selection, {
						type: "circle",
						radius: Math.max(10, newPos.x - terrain.cx),
					});
				}
			}
		}
	}

	function handleResizeStart(
		evt: PointerEvent<SVGElement>,
		shape: Shape,
		kind: ShapeKind,
	): void {
		console.log(
			shape.id,

			kind,
		);

		if (mode !== "select") return;

		evt.stopPropagation();

		const svgPt = toMapCoordinates(evt.clientX, evt.clientY);

		if (svgPt === null || svgRef.current === null) return;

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
				switch (t.type) {
					case "circle":
						return (
							<g key={t.id}>
								<circle
									r={t.radius}
									cx={t.cx}
									cy={t.cy}
									onPointerDown={(evt) => {
										handlePointerDown(evt, t, "terrain");
									}}
									fill={TERRAIN_COLORS[t.terrain]}
									stroke={
										selection?.id === t.id
											? "dodgerblue"
											: "none"
									}
									strokeWidth={3}
									cursor="pointer"
								/>
								{t.id === selection?.id && (
									<rect
										x={t.cx + t.radius - 4}
										y={t.cy - 4}
										width={8}
										height={8}
										fill="white"
										stroke="dodgerblue"
										cursor="ew-resize"
										onPointerDown={(evt) =>
											handleResizeStart(evt, t, "terrain")
										}
									/>
								)}
							</g>
						);
					case "rectangle":
						return (
							<g key={t.id}>
								<rect
									x={t.x}
									y={t.y}
									width={t.width}
									height={t.height}
									onPointerDown={(evt) => {
										handlePointerDown(evt, t, "terrain");
									}}
									fill={TERRAIN_COLORS[t.terrain]}
									stroke={
										selection?.id === t.id
											? "dodgerblue"
											: "none"
									}
									strokeWidth={3}
									cursor="pointer"
								/>
								{selection?.id === t.id && (
									<rect
										x={t.x + t.width - 4}
										y={t.y + t.height - 4}
										width={8}
										height={8}
										fill="white"
										stroke="dodgerblue"
										cursor="nwse-resize"
										onPointerDown={(evt) =>
											handleResizeStart(evt, t, "terrain")
										}
									/>
								)}
							</g>
						);
				}
			})}

			{result !== null && (
				<PathOverlay
					result={result}
					cellSize={grid.cellSize}
					mapWidth={map.width}
					mapHeight={map.height}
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
				switch (obstacle.type) {
					case "circle":
						return (
							<g key={obstacle.id}>
								<circle
									r={obstacle.radius}
									cx={obstacle.cx}
									cy={obstacle.cy}
									onPointerDown={(event) =>
										handlePointerDown(
											event,
											obstacle,
											"obstacle",
										)
									}
									stroke={
										selection?.id === obstacle.id
											? "dodgerblue"
											: "none"
									}
									strokeWidth={3}
									cursor="pointer"
								/>

								{obstacle.id === selection?.id && (
									<rect
										x={obstacle.cx + obstacle.radius - 4}
										y={obstacle.cy - 4}
										width={8}
										height={8}
										fill="white"
										stroke="dodgerblue"
										cursor="ew-resize"
										onPointerDown={(evt) =>
											handleResizeStart(
												evt,
												obstacle,
												"obstacle",
											)
										}
									/>
								)}
							</g>
						);
					case "rectangle":
						return (
							<g key={obstacle.id}>
								<rect
									x={obstacle.x}
									y={obstacle.y}
									width={obstacle.width}
									height={obstacle.height}
									onPointerDown={(event) =>
										handlePointerDown(
											event,
											obstacle,
											"obstacle",
										)
									}
									stroke={
										selection?.id === obstacle.id
											? "dodgerblue"
											: "none"
									}
									strokeWidth={3}
									cursor="pointer"
								/>

								{selection?.id === obstacle.id && (
									<rect
										x={obstacle.x + obstacle.width - 4}
										y={obstacle.y + obstacle.height - 4}
										width={8}
										height={8}
										fill="white"
										stroke="dodgerblue"
										cursor="nwse-resize"
										onPointerDown={(evt) =>
											handleResizeStart(
												evt,
												obstacle,
												"obstacle",
											)
										}
									/>
								)}
							</g>
						);
					default:
						return <>Invalid option</>;
				}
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

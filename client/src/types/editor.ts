import type { ShapeKind } from "./geometry";

export type EditorMode = "select" | "start" | "goal";

export type ShapeSelection = {
	id: string;
	kind: ShapeKind;
};

import { describe, it, expect } from "vitest";
import { MinHeap } from "./MinHeap";
import type { QueueEntry } from "../algorithms/pathfinding/dijkstra";

describe("MinHeap", () => {
	it("Test empty heap", () => {
		const heap = new MinHeap<number>((a, b) => {
			return a - b;
		});

		expect(heap.peek()).toBe(undefined);
		expect(heap.pop()).toBe(undefined);
	});

	it("Test single element", () => {
		const heap = new MinHeap<number>((a, b) => {
			return a - b;
		});

		heap.push(5);

		expect(heap.pop()).toBe(5);
	});

	it("Unordered Insertion", () => {
		const heap = new MinHeap<number>((a, b) => {
			return a - b;
		});

		heap.push(7);
		heap.push(3);
		heap.push(8);
		heap.push(1);
		heap.push(5);

		expect(heap.pop()).toEqual(1);
		expect(heap.pop()).toEqual(3);
		expect(heap.pop()).toEqual(5);
		expect(heap.pop()).toEqual(7);
		expect(heap.pop()).toEqual(8);
	});

	it("Duplicate values", () => {
		const heap = new MinHeap<number>((a, b) => {
			return a - b;
		});

		heap.push(3);
		heap.push(1);
		heap.push(3);
		heap.push(1);

		expect(heap.pop()).toEqual(1);
		expect(heap.pop()).toEqual(1);
		expect(heap.pop()).toEqual(3);
		expect(heap.pop()).toEqual(3);
	});

	it("Interleaved operations", () => {
		const heap = new MinHeap<number>((a, b) => {
			return a - b;
		});

		heap.push(5);
		heap.push(8);

		expect(heap.pop()).toEqual(5);

		heap.push(2);
		heap.push(10);

		expect(heap.pop()).toEqual(2);

		heap.push(1);

		expect(heap.pop()).toEqual(1);

		expect(heap.pop()).toEqual(8);
		expect(heap.pop()).toEqual(10);
		expect(heap.peek()).toBe(undefined);
		expect(heap.length).toEqual(0);
	});

	it("Peek", () => {
		const heap = new MinHeap<number>((a, b) => {
			return a - b;
		});

		heap.push(1);
		heap.push(0);
		heap.push(5);
		heap.push(3);

		expect(heap.length).toEqual(4);
		expect(heap.peek()).toEqual(0);
		expect(heap.length).toEqual(4);
	});

	it("Object comparator", () => {
		const heap = new MinHeap<QueueEntry>((a, b) => {
			return a.cost - b.cost;
		});

		heap.push({ index: 0, cost: 10 });
		heap.push({ index: 1, cost: 5 });
		heap.push({ index: 2, cost: 3 });
		heap.push({ index: 3, cost: 6 });
		heap.push({ index: 4, cost: 4 });
		heap.push({ index: 5, cost: 2 });
		heap.push({ index: 6, cost: 7 });

		expect(heap.pop()?.cost).toEqual(2);
		expect(heap.pop()?.cost).toEqual(3);
		expect(heap.pop()?.cost).toEqual(4);
		expect(heap.pop()?.cost).toEqual(5);
		expect(heap.pop()?.cost).toEqual(6);
		expect(heap.pop()?.cost).toEqual(7);
		expect(heap.pop()?.cost).toEqual(10);
		expect(heap.peek()).toBe(undefined);
		expect(heap.length).toEqual(0);
	});
});

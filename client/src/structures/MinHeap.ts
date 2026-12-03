export class MinHeap<T> {
	private heap: T[] = [];
	private readonly compare: (a: T, b: T) => number;

	constructor(comp: (a: T, b: T) => number) {
		this.compare = comp;
	}

	get length(): number {
		return this.heap.length;
	}

	push(item: T): void {
		this.heap.push(item);
		this.siftUpwards(this.heap.length - 1);
	}

	pop(): T | undefined {
		if (this.heap.length === 0) {
			return undefined;
		}
		this.swap(0, this.heap.length - 1);
		const toReturn = this.heap.pop();

		if (this.heap.length > 0) {
			this.siftDownwards(0);
		}

		return toReturn;
	}

	peek(): T | undefined {
		if (this.heap.length === 0) {
			return undefined;
		}
		return this.heap[0];
	}

	private siftDownwards(index: number): void {
		if (!this.checkRange(index)) {
			throw new RangeError(`out of bounds in siftDownwards(${index})`);
		}
		while (true) {
			const leftIndex = this.leftChild(index);
			const rightIndex = this.rightChild(index);
			if (!this.checkRange(leftIndex)) {
				break;
			}

			let smallerChild = leftIndex;
			if (
				this.checkRange(rightIndex) &&
				this.compare(this.heap[rightIndex], this.heap[leftIndex]) < 0
			) {
				smallerChild = rightIndex;
			}

			if (this.compare(this.heap[smallerChild], this.heap[index]) >= 0) {
				break;
			}
			this.swap(smallerChild, index);
			index = smallerChild;
		}
	}

	private siftUpwards(index: number): void {
		while (true) {
			const parent = this.parent(index);
			if (
				!this.checkRange(parent) ||
				this.compare(this.heap[parent], this.heap[index]) <= 0
			) {
				break;
			}
			this.swap(parent, index);
			index = parent;
		}
	}

	private leftChild(index: number): number {
		return 2 * index + 1;
	}

	private rightChild(index: number): number {
		return 2 * index + 2;
	}

	private parent(index: number): number {
		return Math.floor((index - 1) / 2);
	}

	private checkRange(index: number): boolean {
		return index >= 0 && index < this.heap.length;
	}

	private swap(a: number, b: number): void {
		if (!this.checkRange(a) || !this.checkRange(b)) {
			throw new RangeError(`out of bounds access in swap(${a}, ${b})`);
		}
		const temp = this.heap[a];
		this.heap[a] = this.heap[b];
		this.heap[b] = temp;
	}
}

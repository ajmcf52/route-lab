# RouteLab — Interactive Pathfinding & Algorithm Visualization

RouteLab is an interactive pathfinding sandbox for designing geometric environments, visualizing graph search algorithms, and analyzing their behaviour across weighted and unweighted search spaces.

Users can design custom maps, manipulate obstacles + terrain regions, configure grid resolution, and observe how different algorithms navigate the resulting environment.

**Project status:** Under active development.

## Demonstration

### Interactive Search Visualization

![RouteLab pathfinding visualization](media/RouteLab-Pathfinding.gif)

### Map Configuration

![Initial map with obstacles and weighted terrain](media/Pathfinding-Initial.png)

### Completed Search

![Completed A* search with performance metrics](media/Pathfinding-End.png)

## Features

### Interactive Map Editor

- Create, select, move, resize, and delete rectangular and circular obstacles.
- Create weighted terrain regions with varying traversal costs.
- Position start and goal markers.
- Configure grid resolution and toggle grid visibility.
- Prevent obstacles from intersecting start and goal markers.

### Pathfinding Engine

- Breadth-First Search (BFS)
- Dijkstra's Algorithm
- A\* Search with Manhattan distance heuristic
- Custom generic binary min-heap priority queue
- Four-directional grid traversal
- Weighted traversal cost calculation
- Path reconstruction via predecessor tracking

### Search Visualization

- Animated exploration of the search space + visualization of the resulting path.
- Play, pause, restart, and manual stepping controls.
- Adjustable animation speed using batch-based cell rendering.
- Option to skip animation and display the complete result.
- Automatic invalidation of outdated search results when pathfinding inputs change.

### Performance Metrics

- Algorithm execution time.
- Number of explored cells.
- Path length in movements.
- Total weighted traversal cost.
- Search outcome.

## Algorithm Behaviour

| Algorithm | Optimization Objective      | Search Strategy           |
| --------- | --------------------------- | ------------------------- |
| BFS       | Minimum number of movements | FIFO queue                |
| Dijkstra  | Minimum traversal cost      | Cost-prioritized min-heap |
| A\*       | Minimum traversal cost      | Heuristic-guided min-heap |

BFS minimizes the number of movements without considering terrain weights during exploration. Dijkstra and A\* account for weighted traversal costs, allowing them to identify longer but less expensive routes.

## Technical Design

### Hybrid Geometric and Grid Representation

RouteLab separates continuous map geometry from discrete pathfinding computation.

Obstacles and terrain regions are represented geometrically and rasterized into two matrices:

- An occupancy matrix representing blocked and traversable cells.
- A cost matrix representing terrain traversal costs.

Obstacle rasterization uses rectangle-rectangle and circle-rectangle intersection tests. Cells intersecting multiple terrain regions inherit the maximum applicable traversal cost.

### Weighted Terrain

| Terrain   | Traversal Cost |
| --------- | -------------: |
| Normal    |              1 |
| Rough     |              3 |
| Difficult |              5 |
| Obstacle  |     Impassable |

Movement cost is determined by the destination cell. The starting cell incurs no initial traversal cost.

### Computation and Visualization

Pathfinding execution is independent of visualization playback. Each algorithm produces a complete result containing its exploration history, reconstructed path, traversal cost, and execution time.

The visualization progressively renders this result without rerunning the algorithm, allowing playback speed to be adjusted independently of computational performance.

### Architecture

The application separates:

- Geometric types and utilities.
- Grid rasterization.
- Pathfinding algorithms and data structures.
- Editor state and interaction management.
- Visualization and presentation components.

## Technology Stack

- TypeScript
- React
- SVG
- CSS
- Vite
- Vitest

## Running Locally

Requirements:

- Node.js
- npm

From the repository root:

```bash
cd client
npm install
npm run dev
```

## Testing

Run the automated test suite:

```bash
cd client
npm test
```

The test suite covers pathfinding correctness, weighted traversal, unreachable destinations, rasterization, and priority queue operations.

Create a production build:

```bash
npm run build
```

## Challenges

### SVG Coordinate Serialization

#### Problem

During the process of crafting the POST and PUT requests for the frontend API, I encountered a mysterious 400 Bad Request response from the Express server.

I inspected the Network tab in the browser developer tools and saw that Zod was identifying map.start and map.goal as the sources of the issue. Somehow, their coordinate properties were missing from the serialized request, despite having been assigned numeric values.

This was particularly odd because the marker coordinate system had been working for several weeks without issue.

#### Investigation

I introduced logging statements before the HTTP requests and confirmed that the x and y properties could indeed be accessed from both marker objects.

By comparing the original objects with their serialized representations, the issue was narrowed down to serialization rather than coordinate calculation or React state management.

Digging deeper, the coordinate transformation function in MapCanvas was returning a browser-native point object that was structurally compatible with our custom TypeScript Point type.

#### Resolution

Instead of returning the transformed object directly, I constructed a plain JavaScript object containing only its x and y properties:

```
const domPoint = pt.matrixTransform(mat.inverse());

return {
    x: domPoint.x,
    y: domPoint.y,
};
```

#### Lessons learned

- Structural type compatibility in TypeScript does not guarantee equivalent runtime behavior.

- An object's accessible properties are not necessarily reflected in its serialized representation.

- Normalizing browser-native objects into plain application data structures can provide more predictable behavior across system boundaries.

- Debugging through elimination helps isolate an unfamiliar problem without requiring prior knowledge of its exact cause.

This problem only surfaced when connecting the frontend to the backend Express service. The marker system had worked correctly for weeks before persistence was introduced, making this a particularly interesting bug to investigate and resolve.

## Development Roadmap

- [x] Interactive geometric map editor
- [x] Grid rasterization
- [x] BFS, Dijkstra, and A\* implementations
- [x] Weighted terrain
- [x] Search animation and playback controls
- [x] Individual algorithm performance metrics
- [ ] Comparative algorithm analysis and benchmarking
- [ ] REST API using Node.js and Express
- [ ] PostgreSQL database integration
- [ ] Map saving and loading
- [ ] Full-stack integration and testing
- [ ] Final interface refinement

```

```

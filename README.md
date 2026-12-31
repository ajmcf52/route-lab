# RouteLab — Interactive Pathfinding & Algorithm Visualization

RouteLab is a full-stack, interactive pathfinding sandbox for designing geometric environments, visualizing graph search algorithms, and comparing their performance across weighted and unweighted search spaces.

Users can design and save custom maps, manipulate obstacles and weighted terrain regions, configure grid resolution, and observe how different algorithms navigate the resulting environment.

The application supports both individual map analysis and multi-map benchmarking, enabling users to investigate algorithmic trade-offs across different search environments.

**Project status:** Version 1.0 — Feature complete.

## Demonstration

### Interactive Search Visualization

Design custom environments and visualize the exploration and path reconstruction of graph search algorithms.

![RouteLab pathfinding visualization](media/RouteLab-Pathfinding.gif)

### Map Configuration and Search Results

![Initial map with obstacles and weighted terrain](media/Pathfinding-Initial.png)

![Completed A* search with performance metrics](media/Pathfinding-End.png)

### Comparative Algorithm Analysis

Compare BFS, Dijkstra, and A\* within the same weighted environment to investigate differences in search behaviour, path length, and traversal cost.

![Algorithm Comparison](media/Algorithm-Comparison.gif)

### Multi-Map Benchmarking

Evaluate algorithms across multiple saved environments, with aggregate statistics and individual map results.

![Algorithm multi-map benchmarking](media/Multi-Map-Benchmark.png)

### Persistent Map Storage

Save, retrieve, update, and delete custom map configurations through the PostgreSQL-backed REST API.

![Map configuration and search results](media/Saved-Maps.png)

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

### Comparative Algorithm Analysis

- Compare BFS, Dijkstra, and A\* on the same map configuration.
- Evaluate execution time, explored cells, path length, weighted traversal cost, and search outcome.
- Automatically invalidate outdated results when pathfinding inputs change.

### Multi-Map Benchmarking

- Select multiple saved maps for comparative algorithm benchmarking.
- Execute all three pathfinding algorithms across the selected environments.
- Calculate aggregate performance metrics and search success rates.
- Inspect individual map results alongside aggregate statistics.
- Navigate between performance metrics using a tabbed results interface.

### Map Persistence

- Save, load, update, and delete custom maps.
- Persist map geometry, weighted terrain, start/goal positions, and grid resolution.
- Communicate with a backend REST API for database operations.
- Validate incoming map data on the server.
- Detect unsaved modifications through map snapshot comparison.
- Protect unsaved work when navigating between maps or leaving the application.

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

### Benchmarking Methodology

RouteLab supports two levels of comparative algorithm analysis:

- Single-map comparison, where all three algorithms execute against the same map configuration.
- Multi-map benchmarking, where all three algorithms execute across a collection of saved maps.

Each algorithm operates on the same rasterized environment and traversal cost model for a given map, providing a consistent basis for comparison.

Benchmark results include aggregate statistics and individual map results, allowing users to investigate both overall algorithm behaviour and performance differences within specific environments.

Execution time measures algorithm computation independently of visualization playback. Benchmark timings are intended for exploratory comparison rather than rigorous statistical performance measurement.

### Persistence and State Management

RouteLab uses a client-server architecture, with the React frontend communicating with an Express REST API backed by a PostgreSQL database.

Incoming map data is validated server-side using Zod before persistence operations are performed.

The application distinguishes between editable map state and persisted map identity. Unsaved modifications are detected by comparing a serialized snapshot of the current map configuration against a baseline representing its last saved or loaded state.

Database identifiers are intentionally excluded from the snapshot comparisons, ensuring that changes in the persistence identity do not register as modifications to map content.

This approach provides unsaved-change protection without requiring individual modification flags for every editor operation.

### Relational Database Design

Map configurations are stored in a relational PostgreSQL schema consisting of three tables:

- **MAP:** Map identity, name, dimensions, grid resolution, and creation/modification timestamps.
- **MARKER:** Start and goal coordinates associated with a map.
- **SHAPE:** Geometric obstacles and weighted terrain regions associated with a map.

The schema enforces data integrity through primary keys, foreign keys, and database-level check constraints.

Shape-specific constraints ensure that circles and rectangles contain the appropriate geometric properties and positive dimensions. A composite primary key prevents duplicate start or goal markers within a map.

Map deletion cascades to associated markers and shapes, preventing orphaned records. An index on the shape table's map identifier supports efficient retrieval of associated geometry.

UUID identifiers are generated by PostgreSQL.

```mermaid
erDiagram
    MAP ||--o{ MARKER : contains
    MAP ||--o{ SHAPE : contains

    MAP {
        UUID map_id PK
        TEXT name
        INTEGER width
        INTEGER height
        INTEGER cell_size
        TIMESTAMPTZ created_at
        TIMESTAMPTZ modified_at
    }

    MARKER {
        UUID map_id PK, FK
        TEXT marker_type PK
        DOUBLE x
        DOUBLE y
    }

    SHAPE {
        UUID shape_id PK
        UUID map_id FK
        TEXT shape_type
        TEXT terrain_type
        DOUBLE x
        DOUBLE y
        DOUBLE cx
        DOUBLE cy
        DOUBLE width
        DOUBLE height
        DOUBLE radius
    }

```

### Architecture

The application separates responsibilities across several layers.

- **Presentation:** React components, SVG rendering, editor controls, and results visualization.
- **Editor state:** Map configuration, geometric interactions, playback state, and unsaved-change detection.
- **Computation:** Geometric utilities, grid rasterization, pathfinding algorithms, and benchmark aggregation.
- **Data structures:** Custom generic binary min-heap used by priority-based search algorithms.
- **API communication:** Frontend HTTP operations for map persistence.
- **Backend:** REST endpoints, request validation, and database operations.
- **Storage:** PostgreSQL-backed persistent map storage.

Pathfinding computation occurs client-side and does not depend on the backend service. The backend is responsible for map persistence rather than algorithm execution.

```mermaid

flowchart TD
    U[User] --> UI[React and SVG Interface]
    UI <--> E[Map Editor State]

    subgraph Client
        UI
        E
        E --> R[Grid Rasterization]
        R --> P[Pathfinding Engine]
        P --> V[Search Visualization]
        P --> B[Comparative Analysis and Benchmarking]
        V --> UI
        B --> UI
        E <--> A[Map API Client]
        A --> B
    end

    subgraph Server
        S[Express REST API]
        Z[Zod Validation]
        D[(PostgreSQL)]
        S --> Z
        Z --> D
    end

    A <-->|HTTP / JSON| S

```

## Technology Stack

| Layer                     | Technologies                   |
| ------------------------- | ------------------------------ |
| Frontend                  | React, TypeScript, SVG, CSS    |
| Backend                   | Node.js, Express, TypeScript   |
| Database                  | PostgreSQL, node-postgres (pg) |
| Environment configuration | dotenv                         |
| Request validation        | Zod                            |
| Build tooling             | Vite                           |
| Automated testing         | Vitest                         |
| Static analysis           | ESLint                         |

## Running Locally

### Prerequisites

- Node.js and npm
- PostgreSQL
- Git

#### 1. Clone the Repository

```bash
git clone https://github.com/ajmcf52/route-lab.git
cd route-lab
```

#### 2. Initialize the Database

Ensure PostgreSQL is installed and running.

Create a database named `routelab`:

```bash
psql -U postgres -c "CREATE DATABASE routelab;"
```

From the repository root, initialize the database schema:

```bash
psql -U postgres -d routelab -f ./server/db/migrations/001_initial_schema.sql
```

Replace postgres with your PostgreSQL username if necessary.

The initialization script creates the required tables, constraints, relationships, and indexes. It should be executed once against a newly created database.

#### 3. Configure the Backend

Navigate to the server directory:

```bash
cd server
npm install
```

Copy `.env.example` to a new file named `.env` and configure your local PostgreSQL credentials:

```
PORT=3001

PGHOST=localhost
PGPORT=5432
PGDATABASE=routelab
PGUSER=your_username
PGPASSWORD=your_password
```

Ensure the configured PostgreSQL user has the necessary permissions to access and modify the database.

Start the backend development server:

```bash
npm run dev
```

The Express server runs on `http://localhost:3001`.

#### 4. Start the Frontend

Open a separate terminal and navigate to the client directory from the repository root:

```bash
cd client
npm install
npm run dev
```

Open `http://localhost:5173` in your browser, or use the URL displayed by Vite.

The Vite development server proxies `/api` requests to the Express backend on port 3001.

Both development servers and PostgreSQL must remain running for full application functionality.

## Testing

#### Automated Tests

Run the Vitest test suite from the repository root:

```bash
cd client
npm test
```

The automated test suite covers:

- Pathfinding correctness
- Weighted traversal costs
- Unreachable destinations
- Geometric rasterization
- Custom priority queue operations
- Multi-map benchmark execution and aggregation

#### Manual Regression Testing

The application has also undergone manual regression testing across its major workflows, including map editing, animation playback, comparative algorithm analysis, database persistence, unsaved-change protection, and multi-map benchmarking.

#### Production Builds

Build the frontend from the repository root:

```bash
cd client
npm run build
```

Build the backend from the repository root:

```bash
cd server
npm run build
```

The frontend build performs TypeScript compilation and generates optimized static assets using Vite. The backend build compiles TypeScript into JavaScript.

Start the compiled backend from the server directory:

```bash
npm start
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

```typescript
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

## Development Status and Future Improvements

### Completed — Version 1.0

- [x] Interactive geometric map editor
- [x] Grid rasterization
- [x] BFS, Dijkstra, and A\* implementations
- [x] Custom generic binary min-heap
- [x] Weighted terrain
- [x] Search animation and playback controls
- [x] Individual algorithm performance metrics
- [x] Single-map comparative algorithm analysis
- [x] Multi-map benchmarking and aggregate statistics
- [x] REST API using Node.js and Express
- [x] PostgreSQL database integration
- [x] Server-side request validation
- [x] Map creation, retrieval, updating, and deletion
- [x] Unsaved-change detection and protection
- [x] Automated testing and manual regression testing
- [x] Technical documentation

### Potential Future Improvements

- Additional pathfinding algorithms and heuristic strategies.
- Repeated benchmark trials and statistical performance analysis.
- Benchmark result export and persistence.
- Import and export of map configurations.
- Further decomposition of editor state management and interaction logic.
- Containerized setup and deployment.

Version 1.0 is feature complete. Future improvements represent potential extensions rather than outstanding requirements.

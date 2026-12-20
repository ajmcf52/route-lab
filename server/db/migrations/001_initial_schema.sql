CREATE TABLE MAP(
    map_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    width INTEGER NOT NULL,
    height INTEGER NOT NULL,
    cell_size INTEGER NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    modified_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CHECK (cell_size > 0),
    CHECK (width > 0 AND height > 0)
);

CREATE TABLE MARKER(
    map_id UUID NOT NULL,
    marker_type TEXT NOT NULL CHECK (
        marker_type IN ('start', 'goal')
    ),
    x DOUBLE PRECISION NOT NULL,
    y DOUBLE PRECISION NOT NULL,
    FOREIGN KEY (map_id) REFERENCES MAP(map_id) ON DELETE CASCADE,
    PRIMARY KEY (map_id, marker_type)
);

CREATE TABLE SHAPE(
    shape_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    map_id UUID NOT NULL,
    shape_type TEXT NOT NULL CHECK (
        shape_type IN ('circle', 'rectangle')
    ),
    terrain_type TEXT NOT NULL CHECK (
        terrain_type IN ('obstacle', 'rough', 'difficult')
    ),
    x DOUBLE PRECISION,
    y DOUBLE PRECISION,
    cx DOUBLE PRECISION,
    cy DOUBLE PRECISION,
    width DOUBLE PRECISION,
    height DOUBLE PRECISION,
    radius DOUBLE PRECISION,
    FOREIGN KEY (map_id) REFERENCES MAP(map_id) ON DELETE CASCADE,
    CHECK ((shape_type = 'circle' 
    AND cx IS NOT NULL 
    AND cy IS NOT NULL 
    AND radius IS NOT NULL 
    AND radius > 0 
    AND x IS NULL 
    AND y IS NULL 
    AND width IS NULL 
    AND height IS NULL) OR 
    (shape_type = 'rectangle' 
    AND cx IS NULL 
    AND cy IS NULL 
    AND radius IS NULL 
    AND x IS NOT NULL 
    AND y IS NOT NULL 
    AND width IS NOT NULL 
    AND width > 0 
    AND height IS NOT NULL 
    AND height > 0))
);

CREATE INDEX idx_shape_map_id ON SHAPE(map_id);
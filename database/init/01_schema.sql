-- Task Management Schema (idempotent / repeatable)

CREATE TABLE IF NOT EXISTS tasks (
    id SERIAL PRIMARY KEY,
    title VARCHAR(150) NOT NULL CHECK (char_length(trim(title)) > 0),
    description TEXT NOT NULL DEFAULT '',
    completed BOOLEAN NOT NULL DEFAULT FALSE,
    priority VARCHAR(10) NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_tasks_created_at ON tasks (created_at DESC);

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_tasks_updated_at ON tasks;
CREATE TRIGGER trg_tasks_updated_at
BEFORE UPDATE ON tasks
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

-- Seed initial sample tasks only if the table is empty
INSERT INTO tasks (title, description, completed, priority)
SELECT * FROM (
    VALUES
        ('Review Docker architecture', 'Verify frontend, backend, and PostgreSQL separation.', true, 'high'),
        ('Create multi-stage Dockerfiles', 'Build lightweight production images for React and Express.', false, 'high'),
        ('Test database persistence', 'Confirm tasks survive container restarts using a named volume.', false, 'medium')
) AS seed(title, description, completed, priority)
WHERE NOT EXISTS (SELECT 1 FROM tasks LIMIT 1);

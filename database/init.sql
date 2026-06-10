-- Kanban Board Database Schema
-- This file is automatically executed by PostgreSQL on first startup

CREATE TABLE IF NOT EXISTS tasks (
    id          SERIAL PRIMARY KEY,
    title       VARCHAR(255)  NOT NULL,
    description TEXT,
    status      VARCHAR(50)   NOT NULL DEFAULT 'TODO'
                              CHECK (status IN ('TODO', 'IN_PROGRESS', 'DONE')),
    priority    VARCHAR(20)   NOT NULL DEFAULT 'MEDIUM'
                              CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH')),
    created_at  TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- Trigger to automatically update updated_at on row changes
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_updated_at
BEFORE UPDATE ON tasks
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- Seed some example tasks
INSERT INTO tasks (title, description, status, priority) VALUES
    ('Set up Docker Compose',        'Orchestrate all three services with docker-compose.yml', 'DONE',        'HIGH'),
    ('Design database schema',       'Create PostgreSQL tables and seed data',                  'DONE',        'HIGH'),
    ('Build Express REST API',       'CRUD endpoints for task management',                      'IN_PROGRESS', 'HIGH'),
    ('Create Vite React frontend',   'Kanban board UI with drag and drop',                      'IN_PROGRESS', 'MEDIUM'),
    ('Add authentication',           'JWT-based login and protected routes',                    'TODO',        'MEDIUM'),
    ('Write unit tests',             'Test API endpoints with Jest and Supertest',              'TODO',        'LOW'),
    ('Deploy to production',         'Deploy containers to a cloud provider',                   'TODO',        'LOW');

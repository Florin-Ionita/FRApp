SET search_path = project, pg_catalog;

CREATE TABLE projects (
    id uuid,
    name TEXT NOT NULL,
    description TEXT,
    goal_amount DECIMAL(15, 2) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE,
    status TEXT NOT NULL DEFAULT 'DRAFT',
    manager_id uuid,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    PRIMARY KEY (id),
    FOREIGN KEY (manager_id) REFERENCES project.users (id)
);

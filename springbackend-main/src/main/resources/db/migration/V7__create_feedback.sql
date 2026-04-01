SET search_path = project, pg_catalog;

CREATE TABLE feedback (
    id uuid,
    company_id uuid NOT NULL,
    user_id uuid NOT NULL,
    rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    category TEXT NOT NULL,
    comment TEXT,
    would_recommend BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    PRIMARY KEY (id),
    FOREIGN KEY (company_id) REFERENCES project.companies (id),
    FOREIGN KEY (user_id) REFERENCES project.users (id)
);

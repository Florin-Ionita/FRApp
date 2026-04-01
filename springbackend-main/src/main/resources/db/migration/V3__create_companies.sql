SET search_path = project, pg_catalog;

CREATE TABLE companies (
    id uuid,
    name TEXT NOT NULL,
    industry TEXT,
    address TEXT,
    phone TEXT,
    website TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    PRIMARY KEY (id)
);

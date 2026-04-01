SET search_path = project, pg_catalog;

CREATE TABLE contact_persons (
    id uuid,
    company_id uuid NOT NULL,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    email TEXT,
    phone TEXT,
    position TEXT,
    PRIMARY KEY (id),
    FOREIGN KEY (company_id) REFERENCES project.companies (id) ON DELETE CASCADE
);

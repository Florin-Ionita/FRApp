SET search_path = project, pg_catalog;

CREATE TABLE donations (
    id uuid,
    company_id uuid NOT NULL,
    project_id uuid NOT NULL,
    amount DECIMAL(15, 2) NOT NULL,
    donation_date DATE NOT NULL,
    notes TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    PRIMARY KEY (id),
    FOREIGN KEY (company_id) REFERENCES project.companies (id),
    FOREIGN KEY (project_id) REFERENCES project.projects (id)
);

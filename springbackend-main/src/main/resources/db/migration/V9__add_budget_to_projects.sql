SET search_path = project, pg_catalog;

ALTER TABLE projects ADD COLUMN budget DECIMAL(15, 2);

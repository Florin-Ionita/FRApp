SET search_path = project, pg_catalog;

INSERT INTO roles (id, name)
VALUES
(nextval('roles_seq'), 'MANAGER'),
(nextval('roles_seq'), 'VIEWER');

INSERT IGNORE INTO roles(name) VALUES ('USER'), ('ADMIN'), ('TECHNICIAN');

INSERT INTO resources(name, type, capacity, location, availability, status, available_from, available_to, created_at, updated_at, created_by, updated_by)
SELECT 'Main Lecture Hall', 'ROOM', 120, 'Building A - 1F', true, 'ACTIVE', '08:00:00', '18:00:00', NOW(), NOW(), 'system', 'system'
WHERE NOT EXISTS (SELECT 1 FROM resources WHERE name = 'Main Lecture Hall');

INSERT INTO resources(name, type, capacity, location, availability, status, available_from, available_to, created_at, updated_at, created_by, updated_by)
SELECT 'Chemistry Lab 2', 'LAB', 35, 'Science Block - 2F', true, 'ACTIVE', '08:00:00', '18:00:00', NOW(), NOW(), 'system', 'system'
WHERE NOT EXISTS (SELECT 1 FROM resources WHERE name = 'Chemistry Lab 2');


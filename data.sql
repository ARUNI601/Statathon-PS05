-- Create database
CREATE DATABASE IF NOT EXISTS prototype_db;

-- Use the database
USE prototype_db;

-- Create table
CREATE TABLE IF NOT EXISTS prototype_table (
    code INT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL
);

-- Insert data
INSERT INTO prototype_table (code, title, description) VALUES
(1330, 'Information and Communications Technology Professionals', 'Professionals engaged in software, hardware, and ICT services.'),
(2511, 'Software Developers', 'Develop, test, and maintain software applications.'),
(2512, 'Applications Programmers', 'Write and maintain code for software applications.'),
(2513, 'Web and Multimedia Developers', 'Create websites and multimedia content.'),
(2514, 'Applications System Analysts', 'Analyse and develop system requirements.'),
(2519, 'Software and Application Developers Not Elsewhere Classified', 'Other software specialists.'),
(2521, 'Database Designers and Administrators', 'Design and maintain databases.');

-- Fix users where name equals email (Auth0 default)
-- Set their name to NULL so they'll be prompted to complete their profile

UPDATE "User"
SET name = NULL
WHERE name = email;

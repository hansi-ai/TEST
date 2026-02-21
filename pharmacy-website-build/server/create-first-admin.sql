-- Script to promote a user to ADMIN role
-- Replace 'your-email@example.com' with the actual email address

-- Method 1: Update by email
UPDATE "User" 
SET role = 'ADMIN' 
WHERE email = 'your-email@example.com';

-- Method 2: Update by auth0Id (if you know it)
-- UPDATE "User" 
-- SET role = 'ADMIN' 
-- WHERE "auth0Id" = 'auth0|xxxxxxxxxxxxxxxxxxxxx';

-- Verify the update
SELECT id, email, name, role, "createdAt", "updatedAt"
FROM "User" 
WHERE email = 'your-email@example.com';

-- List all admin users
SELECT id, email, name, role, "createdAt"
FROM "User" 
WHERE role = 'ADMIN'
ORDER BY "createdAt" DESC;

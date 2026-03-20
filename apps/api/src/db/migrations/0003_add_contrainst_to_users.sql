BEGIN;
ALTER TABLE learning_app.users
ADD CONSTRAINT password_hash_check CHECK (LENGTH(password_hash) >= 8);
COMMIT;

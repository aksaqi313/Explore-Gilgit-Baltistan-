# Database Migrations

This directory contains database migration files for schema changes.

## Available Migrations

- `001_add_is_available_column.js` - Adds the `is_available` boolean column to the `cars` table with a default value of `true`.
- `002_update_guides_schema.js` - Adds missing columns to the `guides` table:
  - `description` - Text field (NOT NULL with default empty string)
  - `specialties` - JSONB field
  - `experience` - Integer field (NOT NULL with default 1)
  - `city` - Text field (NOT NULL with default empty string)
  - `country` - Text field (NOT NULL with default empty string)
  - `is_available` - Boolean field (NOT NULL with default true)
- `003_update_guides_bio.js` - Modifies the `bio` column in the `guides` table:
  - Makes the column nullable
  - Sets a default value of empty string

## Manual Migration Process

If you need to manually apply a migration, you can run:

```bash
psql <database-url> -c "<SQL command>"
```

Example:
```bash
psql postgres://postgres:4678@localhost:5432/smartdb -c "ALTER TABLE cars ADD COLUMN is_available BOOLEAN DEFAULT true"
```

## Running Migrations Through Code

To run migrations programmatically, the application handles migrations through the `runMigrations()` function in the `storage.ts` file. 
// Migration to add missing columns to guides table
import { db } from "../db";
import { sql } from "drizzle-orm";

export async function up() {
  await db.execute(sql`
    ALTER TABLE guides ADD COLUMN IF NOT EXISTS description TEXT NOT NULL DEFAULT '';
    ALTER TABLE guides ADD COLUMN IF NOT EXISTS specialties JSONB;
    ALTER TABLE guides ADD COLUMN IF NOT EXISTS experience INTEGER NOT NULL DEFAULT 1;
    ALTER TABLE guides ADD COLUMN IF NOT EXISTS city TEXT NOT NULL DEFAULT '';
    ALTER TABLE guides ADD COLUMN IF NOT EXISTS country TEXT NOT NULL DEFAULT '';
    ALTER TABLE guides ADD COLUMN IF NOT EXISTS is_available BOOLEAN NOT NULL DEFAULT true;
  `);
}

export async function down() {
  // Not removing columns as it might break existing data
  // If needed, this could be implemented to drop these columns
} 
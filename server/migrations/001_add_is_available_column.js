// Migration to add is_available column to cars table
import { db } from "../db";
import { sql } from "drizzle-orm";

export async function up() {
  await db.execute(sql`
    ALTER TABLE cars ADD COLUMN IF NOT EXISTS is_available BOOLEAN DEFAULT true;
  `);
}

export async function down() {
  await db.execute(sql`
    ALTER TABLE cars DROP COLUMN IF EXISTS is_available;
  `);
} 
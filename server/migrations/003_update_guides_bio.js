// Migration to make the bio column in guides table nullable with a default value
import { db } from "../db";
import { sql } from "drizzle-orm";

export async function up() {
  await db.execute(sql`
    ALTER TABLE guides ALTER COLUMN bio DROP NOT NULL;
    ALTER TABLE guides ALTER COLUMN bio SET DEFAULT '';
  `);
}

export async function down() {
  await db.execute(sql`
    ALTER TABLE guides ALTER COLUMN bio SET NOT NULL;
  `);
} 
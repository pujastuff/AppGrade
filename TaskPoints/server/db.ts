import { drizzle } from 'drizzle-orm/neon-serverless';
import { neon, neonConfig } from '@neondatabase/serverless';
import * as schema from './shared/schema';

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL must be set. Please add a database.');
}

export const sql = neon(process.env.DATABASE_URL);
export const db = drizzle(sql, { schema });

import 'dotenv/config';
import pg from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client.ts';

const connectionString = process.env.DATABASE_URL;

const pool = new pg.Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

/**
 * A bridge function to maintain compatibility with existing raw SQL queries 
 * during the migration to Prisma Client.
 */
export const query = async (text, params = []) => {
  console.log('Executing raw query:', text);
  try {
    const result = await prisma.$queryRawUnsafe(text.replace(/\$(\d+)/g, '$$$1'), ...params);
    return { rows: result };
  } catch (error) {
    console.error('Database error:', error);
    throw error;
  }
};

export default prisma;
export { pool };

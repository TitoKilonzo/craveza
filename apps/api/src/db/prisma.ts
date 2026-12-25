import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client.js';

const connectionString = process.env.DATABASE_URL?.trim();

if (process.env.NODE_ENV === 'production' && !connectionString) {
  throw new Error('DATABASE_URL is required in production. Refusing to start in demo-memory mode.');
}

const configuredPoolSize = Number.parseInt(process.env.DB_POOL_MAX || '5', 10);
const poolSize = Number.isInteger(configuredPoolSize) && configuredPoolSize > 0 ? configuredPoolSize : 5;

const adapter = connectionString
  ? new PrismaPg({
      connectionString,
      max: poolSize,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 5_000,
    })
  : null;

export const prisma = adapter ? new PrismaClient({ adapter }) : null;
export const demoMode = prisma === null;

import dotenv from 'dotenv';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, env } from 'prisma/config';

const configDirectory = fileURLToPath(new URL('.', import.meta.url));
dotenv.config({ path: process.env.ENV_FILE || resolve(configDirectory, '../../.env') });
dotenv.config();

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  datasource: {
    // One connection variable is used by both Prisma CLI and the API.
    url: env('DATABASE_URL'),
  },
});

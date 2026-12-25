import './env.js';
import { prisma } from './db/prisma.js';

if (!prisma) {
  console.error('DATABASE_URL is empty. Add the Prisma Postgres pooled connection string to the root .env file.');
  process.exit(1);
}

try {
  await prisma.$connect();
  const [users, categories, products, orders] = await Promise.all([
    prisma.user.count(),
    prisma.category.count(),
    prisma.product.count(),
    prisma.order.count(),
  ]);
  console.log('Prisma Postgres connection successful.');
  console.log({ users, categories, products, orders });
} catch (error) {
  console.error('Could not connect to Prisma Postgres with DATABASE_URL. Check the pooled URL, encoded password and network access.');
  console.error(error);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}

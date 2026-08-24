require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

const u = process.env.DATABASE_URL || '';
console.log('host', (u.match(/@([^/?]+)/) || [])[1]);
console.log('hasSsl', /sslmode=require/i.test(u));

const prisma = new PrismaClient({
  log: ['error', 'warn'],
});

prisma
  .$connect()
  .then(async () => {
    console.log('CONNECT_OK');
    const n = await prisma.user.count().catch(() => -1);
    console.log('userCount', n);
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error('CONNECT_FAIL', e.errorCode || '', e.message);
    try {
      await prisma.$disconnect();
    } catch (_) {}
    process.exit(1);
  });

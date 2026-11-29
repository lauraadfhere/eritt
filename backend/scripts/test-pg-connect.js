require('dotenv').config();
const { Client } = require('pg');

async function tryConnect(label, connectionString) {
  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false },
    connectionTimeoutMillis: 15000,
  });
  try {
    await client.connect();
    const res = await client.query('SELECT 1 AS ok');
    console.log(label, 'OK', res.rows[0]);
    await client.end();
    return true;
  } catch (e) {
    console.log(label, 'FAIL', e.code || '', e.message);
    try {
      await client.end();
    } catch (_) {}
    return false;
  }
}

(async () => {
  const pooled = process.env.DATABASE_URL;
  if (!pooled) {
    console.error('No DATABASE_URL');
    process.exit(1);
  }
  const direct =
    process.env.DIRECT_URL ||
    pooled.replace('@pooled.db.prisma.io', '@db.prisma.io');

  console.log('Trying pooled...');
  const a = await tryConnect('POOLED', pooled);
  console.log('Trying direct...');
  const b = await tryConnect('DIRECT', direct);
  process.exit(a || b ? 0 : 1);
})();

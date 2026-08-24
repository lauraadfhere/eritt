require('dotenv').config();
const fs = require('fs');

const path = require('path').join(__dirname, '..', '.env');
let text = fs.readFileSync(path, 'utf8');

if (/^\s*DIRECT_URL=/m.test(text)) {
  console.log('DIRECT_URL already present');
  process.exit(0);
}

const match = text.match(/^\s*DATABASE_URL=(.*)$/m);
if (!match) {
  console.error('DATABASE_URL not found in .env');
  process.exit(1);
}

let value = match[1].trim();
if (
  (value.startsWith('"') && value.endsWith('"')) ||
  (value.startsWith("'") && value.endsWith("'"))
) {
  value = value.slice(1, -1);
}

const direct = value.replace('@pooled.db.prisma.io', '@db.prisma.io');
const insertion = `${match[0]}\n# Direct Prisma Postgres host (migrations / CLI)\nDIRECT_URL="${direct}"`;
text = text.replace(match[0], insertion);
fs.writeFileSync(path, text);
console.log('DIRECT_URL added from DATABASE_URL (pooled -> direct host)');

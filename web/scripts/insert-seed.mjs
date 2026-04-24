import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import pg from 'pg';

const { Pool } = pg;

const __dirname = dirname(fileURLToPath(import.meta.url));
const seedDir = join(__dirname, '../data/seed');

const DB_URL = 'postgresql://postgres.khhtgxoknqaffutysuem:uabomingbe123@aws-1-us-east-1.pooler.supabase.com:6543/postgres';
const BATCH_SIZE = 500;

const pool = new Pool({ connectionString: DB_URL });

function load(name) {
  return JSON.parse(readFileSync(join(seedDir, `${name}.json`), 'utf8'));
}

async function batchInsert(client, table, rows, columns) {
  if (rows.length === 0) return;
  let inserted = 0;

  for (let i = 0; i < rows.length; i += BATCH_SIZE) {
    const batch = rows.slice(i, i + BATCH_SIZE);
    const values = [];
    const placeholders = batch.map((row, rowIdx) => {
      const rowPlaceholders = columns.map((_, colIdx) => `$${rowIdx * columns.length + colIdx + 1}`);
      columns.forEach(col => values.push(row[col] ?? null));
      return `(${rowPlaceholders.join(', ')})`;
    });

    const sql = `INSERT INTO ${table} (${columns.join(', ')}) VALUES ${placeholders.join(', ')} ON CONFLICT DO NOTHING`;
    await client.query(sql, values);
    inserted += batch.length;
    process.stdout.write(`\r  ${table}: ${inserted.toLocaleString()} / ${rows.length.toLocaleString()}`);
  }
  console.log(`\r  ${table}: ${rows.length.toLocaleString()} rows inserted`);
}

async function main() {
  const client = await pool.connect();
  try {
    console.log('Loading seed files...');
    const characters              = load('characters');
    const romanizations           = load('romanizations');
    const definitions             = load('definitions');
    const character_romanizations = load('character_romanizations');
    const character_definitions   = load('character_definitions');

    console.log('Inserting...');

    await batchInsert(client, 'characters', characters, [
      'id', 'created_at', 'updated_at', 'simple', 'traditional', 'word_group', 'created_by',
    ]);

    await batchInsert(client, 'romanizations', romanizations, [
      'id', 'created_at', 'updated_at', 'peng_im', 'sound_link', 'created_by',
    ]);

    await batchInsert(client, 'definitions', definitions, [
      'id', 'created_at', 'updated_at', 'definition', 'created_by',
    ]);

    await batchInsert(client, 'character_romanizations', character_romanizations, [
      'id', 'created_at', 'updated_at', 'char_id', 'romanization_id',
      'symbol', 'accepted', 'accepted_at', 'created_by', 'notes',
    ]);

    await batchInsert(client, 'character_definitions', character_definitions, [
      'id', 'created_at', 'updated_at', 'char_id', 'definition_id',
      'accepted', 'accepted_at', 'created_by', 'notes',
    ]);

    console.log('\nDone.');
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch(err => { console.error(err); process.exit(1); });

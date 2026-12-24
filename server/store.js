// Persistence abstraction — one load/save interface, two backends:
//  1. Turso (libSQL) when TURSO_DATABASE_URL is set — the Vercel production path.
//     State lives in a single-row kv table (JSON + version + updated_at), seeded
//     automatically on first use. Version increments on every save and drives
//     the frontend polling endpoint (/api/changes).
//  2. JSON file otherwise — local dev / Render / Railway. Path from DATA_FILE env
//     (point it at a persistent-disk mount on Render) or server/data.json.
//     Writes are atomic (tmp file + rename).
// Swapping in a normalized DB later means replacing only this module.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { seed, normalize } from './core.js';

const here = path.dirname(fileURLToPath(import.meta.url));
export const usingTurso = () => !!process.env.TURSO_DATABASE_URL;
const dataFile = () => process.env.DATA_FILE || path.join(here, 'data.json');

let client = null;
async function turso() {
  if (!client) {
    const { createClient } = await import('@libsql/client');
    client = createClient({ url: process.env.TURSO_DATABASE_URL, authToken: process.env.TURSO_AUTH_TOKEN || undefined });
    await client.execute(`CREATE TABLE IF NOT EXISTS dp_kv (
      id INTEGER PRIMARY KEY CHECK (id = 1), data TEXT NOT NULL,
      version INTEGER NOT NULL, updated_at TEXT NOT NULL)`);
  }
  return client;
}

export async function load() {
  if (usingTurso()) {
    const db = await turso();
    const rs = await db.execute('SELECT data, version FROM dp_kv WHERE id = 1');
    if (!rs.rows.length) {
      const state = seed();
      await db.execute({ sql: 'INSERT INTO dp_kv (id, data, version, updated_at) VALUES (1, ?, 1, ?)',
        args: [JSON.stringify(state), new Date().toISOString()] });
      return { state, version: 1 };
    }
    return { state: normalize(JSON.parse(rs.rows[0].data)), version: Number(rs.rows[0].version) };
  }
  try {
    const raw = JSON.parse(fs.readFileSync(dataFile(), 'utf8'));
    if (raw && raw.state) return { state: normalize(raw.state), version: raw.version || 1 };
    return { state: normalize(raw), version: 1 }; // tolerate a bare state file
  } catch {
    const state = seed();
    await save(state, 0);
    return { state, version: 1 };
  }
}

export async function save(state, prevVersion = 0) {
  const version = prevVersion + 1;
  if (usingTurso()) {
    const db = await turso();
    const rs = await db.execute({ sql: `INSERT INTO dp_kv (id, data, version, updated_at) VALUES (1, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET data = excluded.data, version = dp_kv.version + 1, updated_at = excluded.updated_at
      RETURNING version`, args: [JSON.stringify(state), version, new Date().toISOString()] });
    return Number(rs.rows[0]?.version ?? version);
  }
  const file = dataFile();
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = file + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify({ version, state }));
  fs.renameSync(tmp, file);
  return version;
}

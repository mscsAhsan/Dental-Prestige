// Persistence abstraction — one load/save interface, three backends:
//  1. Turso (libSQL) when a Turso URL env var is set — the Vercel production
//     path. ALL common aliases are accepted because the Turso Vercel
//     integration and manual setups use different names:
//       URL:   TURSO_DATABASE_URL | TURSO_URL | DATABASE_URL (libsql/turso only)
//       Token: TURSO_AUTH_TOKEN | TURSO_TOKEN | DATABASE_AUTH_TOKEN
//     Values are trimmed and unquoted (copy-paste artefacts). libsql:// is
//     converted to https:// and the pure-JS @libsql/client/web build is used
//     for remote URLs, so no native binary is needed in serverless.
//  2. In-memory when running on Vercel/serverless WITHOUT Turso env — the
//     filesystem there is read-only/ephemeral, so we never attempt fs writes
//     (that crash is what used to take the whole API offline). Data lives for
//     the lifetime of the warm function instance; /api/health reports this
//     mode so the admin panel can tell the owner to add the env vars.
//  3. JSON file otherwise — local dev / Render / Railway (DATA_FILE or
//     server/data.json), atomic tmp+rename writes. If the file write fails
//     (read-only FS anywhere), we fall back to in-memory instead of crashing.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { seed, normalize } from './core.js';

const here = path.dirname(fileURLToPath(import.meta.url));

const clean = v => {
  if (v == null) return '';
  let s = String(v).trim();
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'")))
    s = s.slice(1, -1).trim();
  return s;
};
const firstEnv = names => {
  for (const n of names) { const v = clean(process.env[n]); if (v) return { name: n, value: v }; }
  return { name: null, value: '' };
};
const isTursoUrl = u => /^libsql:\/\//i.test(u) || /^https?:\/\/[^/]*turso\.io/i.test(u) || /^file:/i.test(u);

export function tursoConfig() {
  let url = firstEnv(['TURSO_DATABASE_URL', 'TURSO_URL']);
  if (!url.value) {
    const db = firstEnv(['DATABASE_URL']);
    if (db.value && isTursoUrl(db.value)) url = db;
  }
  const token = firstEnv(['TURSO_AUTH_TOKEN', 'TURSO_TOKEN', 'DATABASE_AUTH_TOKEN']);
  return { url: url.value, urlVar: url.name, token: token.value, tokenVar: token.name };
}

export const onVercel = () => !!(process.env.VERCEL || process.env.VERCEL_ENV || process.env.AWS_LAMBDA_FUNCTION_NAME);
export const usingTurso = () => !!tursoConfig().url;

let fsBroken = false;
export function storeMode() {
  if (usingTurso()) return 'turso';
  if (onVercel() || fsBroken) return 'memory';
  return 'file';
}

const dataFile = () => process.env.DATA_FILE || path.join(here, 'data.json');

let client = null, clientKey = '';
async function turso() {
  const { url, token } = tursoConfig();
  const key = url + '|' + (token ? 't' : '');
  if (client && clientKey === key) return client;
  let createClient;
  if (/^file:/i.test(url)) {
    ({ createClient } = await import('@libsql/client'));
    client = createClient({ url, authToken: token || undefined });
  } else {
    ({ createClient } = await import('@libsql/client/web'));
    const httpsUrl = url.replace(/^libsql:\/\//i, 'https://').replace(/^wss:\/\//i, 'https://');
    client = createClient({ url: httpsUrl, authToken: token || undefined });
  }
  clientKey = key;
  await client.execute(`CREATE TABLE IF NOT EXISTS dp_kv (
    id INTEGER PRIMARY KEY CHECK (id = 1), data TEXT NOT NULL,
    version INTEGER NOT NULL, updated_at TEXT NOT NULL)`);
  return client;
}

let mem = null;
function memLoad() {
  if (!mem) mem = { state: seed(), version: 1 };
  return { state: normalize(structuredClone(mem.state)), version: mem.version };
}

export async function load() {
  const mode = storeMode();
  if (mode === 'turso') {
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
  if (mode === 'memory') return memLoad();
  try {
    const raw = JSON.parse(fs.readFileSync(dataFile(), 'utf8'));
    if (raw && raw.state) return { state: normalize(raw.state), version: raw.version || 1 };
    return { state: normalize(raw), version: 1 };
  } catch {
    const state = seed();
    await save(state, 0);
    return { state, version: 1 };
  }
}

export async function save(state, prevVersion = 0) {
  const version = prevVersion + 1;
  const mode = storeMode();
  if (mode === 'turso') {
    const db = await turso();
    const rs = await db.execute({ sql: `INSERT INTO dp_kv (id, data, version, updated_at) VALUES (1, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET data = excluded.data, version = dp_kv.version + 1, updated_at = excluded.updated_at
      RETURNING version`, args: [JSON.stringify(state), version, new Date().toISOString()] });
    return Number(rs.rows[0]?.version ?? version);
  }
  if (mode === 'memory') {
    mem = { state: structuredClone(state), version: (mem?.version || prevVersion) + 1 };
    return mem.version;
  }
  try {
    const file = dataFile();
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const tmp = file + '.tmp';
    fs.writeFileSync(tmp, JSON.stringify({ version, state }));
    fs.renameSync(tmp, file);
    return version;
  } catch {
    fsBroken = true;
    mem = { state: structuredClone(state), version };
    return version;
  }
}

export function diagnostics() {
  const c = tursoConfig();
  return {
    turso: !!c.url,
    store: storeMode(),
    env: { url: !!c.url, token: !!c.token, urlVar: c.urlVar, tokenVar: c.tokenVar },
    vercel: onVercel(),
  };
}

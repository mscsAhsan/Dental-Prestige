// Turso/Vercel env-alias tests. Each scenario runs in a fresh child process
// with a simulated Vercel environment and a local libSQL file database,
// exercising the real api handlers (health / login / booking / state).
// Run: node scripts/test-turso.mjs
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const child = `
import { handleHealth, handleLogin, handleBooking, handleState } from ${JSON.stringify(path.join(here, '../server/handlers.js'))};
const out = {};
const h = await handleHealth();
out.health = { status: h.status, ...h.json };
if (process.env.SCENARIO !== 'wrong-token') {
  const login = await handleLogin({ role: 'admin', pin: '1234' });
  out.login = login.status;
  const d = new Date(); d.setDate(d.getDate() + 1); while (d.getDay() === 0) d.setDate(d.getDate() + 1);
  const date = d.toISOString().slice(0, 10);
  const book = await handleBooking({ patient: 'Test Patient', email: 'test@example.com', phone: '0300 1234567',
    service: 'implants', doctor: 'zeeshan-tahir', date, time: '5:00 PM', mode: 'In-person', notes: '' });
  out.book = book.status;
  const dup = await handleBooking({ patient: 'Other', email: 'other@example.com', phone: '0300 1234567',
    service: 'implants', doctor: 'zeeshan-tahir', date, time: '5:00 PM', mode: 'In-person', notes: '' });
  out.doubleBook = dup.status;
  const sunday = new Date(); while (sunday.getDay() !== 0) sunday.setDate(sunday.getDate() + 1);
  const sun = await handleBooking({ patient: 'Sun', email: 'sun@example.com', phone: '0300 1234567',
    service: 'implants', doctor: 'zeeshan-tahir', date: sunday.toISOString().slice(0, 10), time: '5:00 PM', mode: 'In-person', notes: '' });
  out.sunday = sun.status;
  const st = await handleState({ token: login.json.token, guest: '' });
  out.adminSeesBooking = st.json.state.appointments.some(a => a.patient === 'Test Patient');
}
console.log(JSON.stringify(out));
`;

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'dp-turso-test-'));
let pass = 0, fail = 0;
function run(name, env, check) {
  const db = `file:${path.join(tmp, name.replace(/\W+/g, '-') + '.db')}`;
  const fullEnv = { ...process.env, VERCEL: '1', VERCEL_ENV: 'production', SCENARIO: name,
    TURSO_DATABASE_URL: '', TURSO_URL: '', DATABASE_URL: '',
    TURSO_AUTH_TOKEN: '', TURSO_TOKEN: '', DATABASE_AUTH_TOKEN: '' };
  for (const [k, v] of Object.entries(env)) fullEnv[k] = v.replaceAll('{DB}', db);
  const r = spawnSync(process.execPath, ['--input-type=module', '-e', child],
    { env: fullEnv, encoding: 'utf8', timeout: 60000 });
  let out = null;
  try { out = JSON.parse(r.stdout.trim().split('\n').pop()); } catch {}
  const problems = [];
  if (!out) problems.push('no JSON output: ' + (r.stderr || r.stdout || '').slice(0, 400));
  else check(out, problems);
  if (problems.length) { fail++; console.log(`FAIL ${name}: ${problems.join('; ')}`); }
  else { pass++; console.log(`PASS ${name}: health=${JSON.stringify(out.health)} book=${out.book} dup=${out.doubleBook} sun=${out.sunday}`); }
}
const expectTurso = varName => (o, p) => {
  if (!o.health.ok || !o.health.turso || o.health.store !== 'turso') p.push('health not turso-ok');
  if (o.health.env.urlVar !== varName) p.push(`urlVar=${o.health.env.urlVar} != ${varName}`);
  if (o.login !== 200 || o.book !== 201) p.push(`login/book ${o.login}/${o.book}`);
  if (o.doubleBook !== 409) p.push(`doubleBook=${o.doubleBook} != 409`);
  if (o.sunday >= 200 && o.sunday < 300) p.push(`sunday accepted ${o.sunday}`);
  if (!o.adminSeesBooking) p.push('admin does not see booking');
};

run('canonical', { TURSO_DATABASE_URL: '{DB}', TURSO_AUTH_TOKEN: 'tok' }, expectTurso('TURSO_DATABASE_URL'));
run('turso-url-alias', { TURSO_URL: '{DB}', TURSO_TOKEN: 'tok' }, expectTurso('TURSO_URL'));
run('database-url-alias', { DATABASE_URL: '{DB}', DATABASE_AUTH_TOKEN: 'tok' }, expectTurso('DATABASE_URL'));
run('quoted-spaces', { TURSO_DATABASE_URL: '  "{DB}"  ', TURSO_AUTH_TOKEN: " 'tok' " }, expectTurso('TURSO_DATABASE_URL'));
run('postgres-database-url-ignored', { DATABASE_URL: 'postgres://user:pass@host/db' }, (o, p) => {
  if (o.health.turso) p.push('postgres DATABASE_URL hijacked as turso');
  if (o.health.store !== 'memory' || !o.health.ok) p.push('expected memory mode ok');
  if (o.book !== 201) p.push('booking failed in memory mode');
});
run('vercel-no-env-memory', {}, (o, p) => {
  if (!o.health.ok || o.health.store !== 'memory' || o.health.turso) p.push('expected ok memory health');
  if (o.health.env.url || o.health.env.token) p.push('env presence should be false');
  if (o.book !== 201 || !o.adminSeesBooking) p.push('memory booking/state failed');
});
run('wrong-token', { TURSO_DATABASE_URL: 'https://localhost:9', TURSO_AUTH_TOKEN: 'bad-token' }, (o, p) => {
  if (o.health.status !== 200) p.push(`health status ${o.health.status} != 200 (must not crash)`);
  if (o.health.ok !== false) p.push('health ok should be false for unreachable DB');
  if (!['auth', 'network', 'database'].includes(o.health.error)) p.push('missing error category');
  if (JSON.stringify(o.health).includes('bad-token')) p.push('SECRET LEAKED in health');
});

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);

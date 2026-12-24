// Shared adapter: Vercel (req, res) -> transport-agnostic handlers in server/.
export const wrap = (fn, method) => async (req, res) => {
  if (method && req.method !== method) return res.status(405).json({ ok: false, error: 'Method not allowed' });
  const body = typeof req.body === 'string' ? safeParse(req.body) : (req.body || {});
  const r = await fn({
    token: req.headers?.['x-session'] || req.query?.token || '',
    guest: req.query?.guest || body.guest || '',
    since: req.query?.since, body,
  });
  res.status(r.status).json(r.json);
};
const safeParse = s => { try { return JSON.parse(s); } catch { return {}; } };

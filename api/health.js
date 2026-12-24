import { handleHealth } from '../server/handlers.js';
export default async (req, res) => { const r = await handleHealth(); res.status(r.status).json(r.json); };

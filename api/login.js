import { wrap } from './_util.js';
import { handleLogin } from '../server/handlers.js';
export default wrap(({ body }) => handleLogin(body), 'POST');

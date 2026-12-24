import { wrap } from './_util.js';
import { handleReset } from '../server/handlers.js';
export default wrap(({ token }) => handleReset({ token }), 'POST');

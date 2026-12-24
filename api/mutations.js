import { wrap } from './_util.js';
import { handleMutations } from '../server/handlers.js';
export default wrap(({ token, guest, body }) => handleMutations({ token, guest, body }), 'POST');

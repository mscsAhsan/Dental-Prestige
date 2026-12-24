import { wrap } from './_util.js';
import { handleChanges } from '../server/handlers.js';
export default wrap(({ token, guest, since }) => handleChanges({ token, guest, since }), 'GET');

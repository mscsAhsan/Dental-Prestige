import { wrap } from './_util.js';
import { handleState } from '../server/handlers.js';
export default wrap(({ token, guest }) => handleState({ token, guest }), 'GET');

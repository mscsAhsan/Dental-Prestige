import { wrap } from './_util.js';
import { handleBooking } from '../server/handlers.js';
export default wrap(({ body }) => handleBooking(body), 'POST');

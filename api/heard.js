// What people heard, counted from their answers.
import { tally } from '../lib/answers.js';
import { names } from '../lib/store.js';

export const GET = async () => Response.json(tally(await names('heard')), { headers: { 'cache-control': 'public, s-maxage=60' } });

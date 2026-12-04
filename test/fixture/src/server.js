import { route } from './router.js';

export function createServer(options) {
  return { options, route };
}

export class Cache {
  get(key) { return key; }
}

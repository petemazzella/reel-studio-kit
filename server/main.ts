import { serve } from '@hono/node-server';
import { getDb, seedBrands } from './db/index.ts';
import { env } from './config.ts';
import { api } from './api.ts';
import { listBrandFolders, resumeInterrupted, startWatcher } from './watcher.ts';
import { getStorage } from './storage.ts';
import { loadTokens } from './brand.ts';
import { resumeDirections } from './directions.ts';

const db = getDb();
seedBrands(db, listBrandFolders().map((slug) => ({ slug, name: loadTokens(slug).name })));

try {
  console.log(`[storage] ${getStorage().kind}`);
} catch (err) {
  console.warn(`[storage] ${(err as Error).message}`);
}

startWatcher();
const resumed = resumeInterrupted();
if (resumed) console.log(`[queue] resumed ${resumed} interrupted job(s)`);
const ideas = resumeDirections();
if (ideas) console.log(`[directions] making directions for ${ideas} approved idea(s)`);

serve({ fetch: api.fetch, port: env.port, hostname: '127.0.0.1' }, (info) => {
  console.log(`[api] http://127.0.0.1:${info.port}`);
});

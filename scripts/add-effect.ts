// Add an effect to the library: the editor's "My effects" plus a library_graphics row.
//   npm run add-effect -- <effect.js> [tag,tag,…] [--brand <slug>] [--update]
// Without --brand every brand can use it. --update replaces one already there under the same name.
import { existsSync } from 'node:fs';
import { seedBrands, getDb } from '../server/db/index.ts';
import { loadTokens } from '../server/brand.ts';
import { listBrandFolders } from '../server/watcher.ts';
import { addEffect } from '../server/library.ts';

const args = process.argv.slice(2), at = args.indexOf('--brand');
const brand = at >= 0 ? args.splice(at, 2)[1] : null;
const [file, tags = ''] = args.filter((a) => !a.startsWith('--'));
if (!file || !existsSync(file)) {
  console.error('Usage: npm run add-effect -- <effect.js> [tag,tag,…] [--brand <slug>] [--update]');
  process.exit(1);
}
seedBrands(getDb(), listBrandFolders().map((slug) => ({ slug, name: loadTokens(slug).name })));
const r = await addEffect(file, brand, tags.split(','), args.includes('--update'));
console.log(`${r.name}: ${r.result}${r.result.startsWith('already') ? ' (add --update to replace its code)' : ''}`);

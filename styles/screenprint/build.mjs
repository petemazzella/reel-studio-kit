// Joins each drawn scene in source/ with source/ink-kit.js into one self-contained effect in effects/
// (editor effects can't import other files). Run after editing source/: npm run build:screenprint
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const here = import.meta.dirname, kit = readFileSync(join(here, 'source/ink-kit.js'), 'utf8');
for (const f of readdirSync(join(here, 'source')).filter((n) => n !== 'ink-kit.js' && n.endsWith('.js'))) {
  writeFileSync(join(here, 'effects', f), `// Built by build.mjs from source/${f}. Edit that file, not this one.\n${readFileSync(join(here, 'source', f), 'utf8')}\n${kit}`);
  console.log(`effects/${f}`);
}

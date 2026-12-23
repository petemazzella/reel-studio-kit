import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { checkEffectCode } from '../server/pipeline/editorFormat.ts';
import { getPostingStorage } from '../server/storage.ts';

afterEach(() => vi.unstubAllEnvs());
describe('kit graphics', () => {
  const root = join(import.meta.dirname, '..', 'styles');
  for (const s of readdirSync(root)) {
    const dir = join(root, s, 'effects');
    if (existsSync(dir)) for (const f of readdirSync(dir)) it(`${s}/${f} is self-contained`, () => expect(checkEffectCode(readFileSync(join(dir, f), 'utf8'))).toBeNull());
  }
});
describe('posting', () => {
  it('says what is missing without R2 keys', () => { vi.stubEnv('R2_ACCOUNT_ID', ''); expect(() => getPostingStorage()).toThrow(/instagram-setup/); });
  it('uses R2 even when storage is local', () => {
    for (const k of ['R2_ACCOUNT_ID', 'R2_ACCESS_KEY_ID', 'R2_SECRET_ACCESS_KEY']) vi.stubEnv(k, 'x');
    vi.stubEnv('STORAGE_DRIVER', 'local'); expect(getPostingStorage().kind).toBe('r2');
  });
});

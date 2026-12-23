import { createReadStream, createWriteStream, existsSync, mkdirSync, statSync, copyFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { pipeline } from 'node:stream/promises';
import type { Readable } from 'node:stream';
import { S3Client, PutObjectCommand, GetObjectCommand, CopyObjectCommand, HeadObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { paths } from './config.ts';

// One interface for media storage. `local` (storage-local/) is the default and needs no account.
// Set STORAGE_DRIVER=r2 to keep media in a private Cloudflare R2 bucket instead.
export interface Storage {
  readonly kind: 'r2' | 'local';
  put(key: string, file: string, contentType?: string): Promise<void>;
  download(key: string, file: string): Promise<void>;
  copy(fromKey: string, toKey: string): Promise<void>;
  exists(key: string): Promise<boolean>;
  size(key: string): Promise<number | null>; // bytes, null when missing
  // URL the dashboard can play. R2: presigned (bucket stays private). Local: served by the API.
  mediaUrl(key: string): Promise<string>;
}

export class StorageNotConfigured extends Error {}

class R2Storage implements Storage {
  readonly kind = 'r2' as const;
  private client: S3Client;
  constructor(private bucket: string, accountId: string, accessKeyId: string, secretAccessKey: string) {
    this.client = new S3Client({
      region: 'auto',
      endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
      credentials: { accessKeyId, secretAccessKey },
    });
  }
  // The SDK can't retry a streamed body, so a dropped connection (EPIPE, ECONNRESET) is retried
  // here with a fresh stream.
  async put(key: string, file: string, contentType?: string) {
    for (let attempt = 1; ; attempt++) {
      try {
        await this.client.send(new PutObjectCommand({
          Bucket: this.bucket, Key: key, Body: createReadStream(file),
          ContentLength: statSync(file).size, ContentType: contentType ?? guessType(key),
        }));
        return;
      } catch (err) {
        if (attempt >= 3) throw err;
        console.warn(`[storage] upload of ${key} failed (${(err as Error).message}), retrying`);
        await new Promise((r) => setTimeout(r, attempt * 2000));
      }
    }
  }
  async download(key: string, file: string) {
    const res = await this.client.send(new GetObjectCommand({ Bucket: this.bucket, Key: key }));
    mkdirSync(dirname(file), { recursive: true });
    await pipeline(res.Body as Readable, createWriteStream(file));
  }
  async copy(fromKey: string, toKey: string) {
    await this.client.send(new CopyObjectCommand({ Bucket: this.bucket, CopySource: `${this.bucket}/${fromKey}`, Key: toKey }));
  }
  async exists(key: string) {
    return (await this.size(key)) != null;
  }
  async size(key: string) {
    try {
      return (await this.client.send(new HeadObjectCommand({ Bucket: this.bucket, Key: key }))).ContentLength ?? null;
    } catch {
      return null;
    }
  }
  mediaUrl(key: string) {
    return getSignedUrl(this.client, new GetObjectCommand({ Bucket: this.bucket, Key: key }), { expiresIn: 3600 });
  }
}

class LocalStorage implements Storage {
  readonly kind = 'local' as const;
  constructor(private dir: string) {}
  path(key: string) {
    if (key.includes('..')) throw new Error(`Bad storage key: ${key}`);
    return join(this.dir, key);
  }
  async put(key: string, file: string) {
    const dest = this.path(key);
    mkdirSync(dirname(dest), { recursive: true });
    copyFileSync(file, dest);
  }
  async download(key: string, file: string) {
    mkdirSync(dirname(file), { recursive: true });
    copyFileSync(this.path(key), file);
  }
  async copy(fromKey: string, toKey: string) {
    await this.put(toKey, this.path(fromKey));
  }
  async exists(key: string) {
    return existsSync(this.path(key));
  }
  async size(key: string) {
    return existsSync(this.path(key)) ? statSync(this.path(key)).size : null;
  }
  async mediaUrl(key: string) {
    return `/api/local-media/${key.split('/').map(encodeURIComponent).join('/')}`;
  }
}

// Instagram downloads the video from a link, so posting needs R2 even when everything else is local.
export function getPostingStorage(): Storage {
  const { R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET } = process.env;
  if (!R2_ACCOUNT_ID || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY) {
    throw new StorageNotConfigured('Posting needs a Cloudflare R2 bucket: Instagram downloads the video from it. Add the R2_ values to .env (docs/instagram-setup.md, part 2), then restart.');
  }
  return new R2Storage(R2_BUCKET || 'studio-media', R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY);
}

let storage: Storage | null = null;

export function getStorage(): Storage {
  if (storage) return storage;
  const driver = process.env.STORAGE_DRIVER ?? 'local';
  if (driver === 'local') {
    storage = new LocalStorage(paths.localStorage);
    return storage;
  }
  const { R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET } = process.env;
  if (!R2_ACCOUNT_ID || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY) {
    throw new StorageNotConfigured('R2 is not set up yet. Add R2_ACCOUNT_ID, R2_ACCESS_KEY_ID and R2_SECRET_ACCESS_KEY to .env, then restart.');
  }
  storage = new R2Storage(R2_BUCKET || 'studio-media', R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY);
  return storage;
}

export function localStoragePath(key: string): string {
  return new LocalStorage(paths.localStorage).path(key);
}

function guessType(key: string) {
  if (key.endsWith('.mp4')) return 'video/mp4';
  if (key.endsWith('.mov')) return 'video/quicktime';
  if (key.endsWith('.png')) return 'image/png';
  if (key.endsWith('.jpg')) return 'image/jpeg';
  if (key.endsWith('.json')) return 'application/json';
  return 'application/octet-stream';
}

export const keys = {
  raw: (brand: string, jobId: string, ext: string) => `raw/${brand}/${jobId}/source${ext}`,
  render: (brand: string, jobId: string, renderId: string) => `renders/${brand}/${jobId}/${renderId}.mp4`,
  thumb: (brand: string, jobId: string) => `renders/${brand}/${jobId}/thumb.jpg`,
};

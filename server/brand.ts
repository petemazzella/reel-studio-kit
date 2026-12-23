import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { paths } from './config.ts';

export interface BrandTokens {
  name: string;
  status?: string;
  default_style?: string; // style pack new videos start in (styles/<slug>/)
  colors: Record<string, string>;
  fonts: Record<string, { family: string; file: string | null }>;
  captions: {
    font: string;
    size_pct_of_height: number;
    words_per_group: [number, number];
    fill: string;
    stroke: string;
    stroke_px: number;
    highlight: string;
    glow: string | null;
    pop_scale: number;
    y_pct: number;
    uppercase: boolean;
  };
  grade: string | null;
  safe_zone_9x16: { top_pct: number; bottom_pct: number; right_pct: number };
}

export function loadTokens(brandSlug: string): BrandTokens {
  return JSON.parse(readFileSync(join(paths.brand, brandSlug, 'tokens.json'), 'utf8'));
}

export function brandFile(brandSlug: string, rel: string) {
  return join(paths.brand, brandSlug, rel);
}

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { isAbsolute, join } from 'node:path';
import { paths } from './config.ts';
import { brandFile, loadTokens, type BrandTokens } from './brand.ts';

// A style pack (styles/<slug>/style.json) is chosen per video. It sets the look of the captions,
// overlays and B-roll for that video. With no style, the brand's own caption tokens apply.

export type CaptionTokens = BrandTokens['captions'] & {
  weight?: number;
  letter_spacing?: string;
  highlight_glow?: string | null;
  box?: { kind: 'torn-paper'; bg: string; edge: string; rotate_deg?: number } | null;
};

export interface StylePack {
  name: string;
  slug: string;
  summary: string;
  engines?: Record<string, string>;
  palette: Record<string, string>;
  fonts: Record<string, { family: string; file: string | null }>;
  captions: CaptionTokens;
  rules?: string[];
}

export const stylesDir = join(paths.root, 'styles');

export function listStyles(): { slug: string; name: string; summary: string }[] {
  if (!existsSync(stylesDir)) return [];
  return readdirSync(stylesDir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && existsSync(join(stylesDir, d.name, 'style.json')))
    .map((d) => {
      const s = loadStyle(d.name);
      return { slug: s.slug, name: s.name, summary: s.summary };
    });
}

export function loadStyle(slug: string): StylePack {
  if (!/^[a-z0-9-]+$/.test(slug)) throw new Error(`Bad style name: ${slug}`);
  const file = join(stylesDir, slug, 'style.json');
  if (!existsSync(file)) throw new Error(`Unknown style "${slug}". Add styles/${slug}/style.json.`);
  return JSON.parse(readFileSync(file, 'utf8'));
}

// Caption look for a job: the style pack if one is set, else the brand tokens.
export function captionLook(brandSlug: string, style: string | null) {
  if (style) {
    const s = loadStyle(style);
    const font = s.fonts[s.captions.font];
    return {
      captions: s.captions,
      fontFamily: font.family,
      fontFile: font.file ? (isAbsolute(font.file) ? font.file : join(stylesDir, style, font.file)) : null,
      safeRight: 0.15,
    };
  }
  const t = loadTokens(brandSlug);
  const font = t.fonts[t.captions.font] ?? t.fonts.display;
  return {
    captions: t.captions as CaptionTokens,
    fontFamily: font.family,
    fontFile: font.file ? (isAbsolute(font.file) ? font.file : brandFile(brandSlug, font.file)) : null,
    safeRight: t.safe_zone_9x16.right_pct,
  };
}

/**
 * Converts the client's page banners (≈2170×725 PNGs, 2–3 MB each) into WebP at several
 * widths for <PageBanner>'s srcset. Next.js image optimisation is off (next.config.ts
 * images.unoptimized), so the site serves these files as they are.
 *
 * Usage:
 *   npx tsx scripts/build-hero-images.ts [sourceDir]
 *
 * sourceDir defaults to client-brief-2026-12/heroes. Output: public/Images/heroes/<name>-<width>.webp.
 * The widest file is kept under ~250 KB by lowering the quality step by step if needed.
 * The images are only resized: never cropped or recoloured.
 */
import * as fs from 'fs';
import * as path from 'path';
import sharp from 'sharp';
import { BANNER_WIDTHS } from '../src/lib/banners';

const SOURCE_DIR = process.argv[2] ?? 'client-brief-2026-12/heroes';
const OUT_DIR = 'public/Images/heroes';
const MAX_BYTES = 250 * 1024;
const QUALITIES = [80, 76, 72, 68, 64];

async function encode(input: string, width: number, quality: number) {
  return sharp(input)
    .resize({ width, withoutEnlargement: true })
    .webp({ quality, effort: 6, smartSubsample: true })
    .toBuffer();
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const files = fs.readdirSync(SOURCE_DIR).filter((f) => f.toLowerCase().endsWith('.png'));
  if (files.length === 0) throw new Error(`No PNG banners in ${SOURCE_DIR}`);

  const widest = Math.max(...BANNER_WIDTHS);
  for (const file of files) {
    const name = path.basename(file, path.extname(file));
    const input = path.join(SOURCE_DIR, file);

    // Pick the highest quality that keeps the widest file under the budget; use it for every width.
    let quality = QUALITIES[QUALITIES.length - 1];
    for (const q of QUALITIES) {
      if ((await encode(input, widest, q)).length <= MAX_BYTES) {
        quality = q;
        break;
      }
    }

    const sizes: string[] = [];
    for (const width of BANNER_WIDTHS) {
      const buffer = await encode(input, width, quality);
      fs.writeFileSync(path.join(OUT_DIR, `${name}-${width}.webp`), buffer);
      sizes.push(`${width}: ${Math.round(buffer.length / 1024)} KB`);
    }
    console.log(`${name} (q${quality})  ${sizes.join('  ')}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

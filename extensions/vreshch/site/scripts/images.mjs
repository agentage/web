// Writes out/_img/<source>.<width>.webp for each image address the exported pages name.
import { globSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import sharp from 'sharp';

const ADDRESS = /\/_img(\/[^"\s,]+?)\.(\d+)\.webp/g;
const QUALITY = 75;

const pages = globSync('out/**/*.html').map((file) => readFileSync(file, 'utf8'));
const wanted = new Map(
  pages.flatMap((html) =>
    [...html.matchAll(ADDRESS)].map(([path, src, width]) => [path, { src, width }])
  )
);

const write = async ([path, { src, width }]) => {
  const file = join('out', path);
  mkdirSync(dirname(file), { recursive: true });
  await sharp(join('public', src))
    .resize({ width: Number(width), withoutEnlargement: true })
    .webp({ quality: QUALITY })
    .toFile(file);
};

await Promise.all([...wanted].map(write));
console.log(`${wanted.size} images written to out/_img`);

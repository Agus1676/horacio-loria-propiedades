import sharp from 'sharp';
import path from 'path';

const input = 'C:\\Users\\pepo\\Desktop\\Alquileres HORACIO ALI\\casa 9\\WhatsApp Image 2026-12-11 at 1.18.19 AM (1).jpeg';
const output = path.resolve(process.cwd(), '..', 'client', 'public', 'images', 'hero-house.webp');

const meta = await sharp(input).metadata();
console.log('Original dimensions:', meta.width, 'x', meta.height);

await sharp(input)
  .rotate()
  .resize({ width: 1920, kernel: sharp.kernel.lanczos3 })
  .sharpen({ sigma: 0.85, m1: 0.5, m2: 1.5 })
  .webp({ quality: 92 })
  .toFile(output);

const outMeta = await sharp(output).metadata();
console.log('Output hero-house.webp:', outMeta.width, 'x', outMeta.height);

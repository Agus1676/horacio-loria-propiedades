import sharp from 'sharp';
import path from 'path';

const input = 'C:\\Users\\pepo\\Desktop\\Alquileres HORACIO ALI\\casa 9\\WhatsApp Image 2026-12-11 at 1.18.19 AM (1).jpeg';
const output = path.resolve(process.cwd(), '..', 'client', 'public', 'images', 'hero-house.webp');

await sharp(input)
  .rotate()
  // Gentle pre-blur removes WhatsApp JPEG blockiness before upscaling
  .blur(0.55)
  .resize({ width: 2560, kernel: sharp.kernel.lanczos3 })
  .sharpen({ sigma: 0.65, m1: 0.2, m2: 0.9 })
  .webp({ quality: 95 })
  .toFile(output);

const outMeta = await sharp(output).metadata();
console.log('Smoothed hero-house.webp:', outMeta.width, 'x', outMeta.height, 'bytes:', outMeta.size);

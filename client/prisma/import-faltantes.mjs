import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { createRequire } from 'module';
import { PrismaClient } from '@prisma/client';

const require = createRequire(import.meta.url);
const sharp = require(path.resolve(process.cwd(), '..', 'server', 'node_modules', 'sharp'));

const prisma = new PrismaClient();

const SOURCE_DIR = 'C:\\Users\\pepo\\Desktop\\Alquileres HORACIO ALI\\FALTANTES';
const CLIENT_PUBLIC_CATALOG = path.resolve(process.cwd(), 'public', 'catalog');
const CLIENT_CATALOG_JSON = path.resolve(process.cwd(), 'src', 'services', 'catalogData.json');
const FFMPEG_BIN =
  'C:\\Users\\pepo\\AppData\\Local\\Microsoft\\WinGet\\Packages\\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\\ffmpeg-9.0-full_build\\bin\\ffmpeg.exe';

const IMG_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp']);
const VID_EXTS = new Set(['.mp4', '.mov', '.webm', '.m4v']);

function naturalSort(a, b) {
  return a.localeCompare(b, 'es', { numeric: true, sensitivity: 'base' });
}

function stripEmojis(str) {
  return str
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, '')
    .replace(/[ \t]+/g, ' ')
    .trim();
}

function slugify(text) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function parseSaleInfo(folderName, rawText) {
  const cleanText = stripEmojis(rawText || '');
  const lower = cleanText.toLowerCase();
  const folderLower = folderName.toLowerCase();

  let propertyType = 'DEPARTAMENTO';
  if (folderLower.startsWith('casa')) propertyType = /chalet/i.test(lower) ? 'CHALET' : 'CASA';
  else if (folderLower.startsWith('lote')) propertyType = 'LOTE';

  let zone = 'Villa Balnearia';
  if (/quequ[eé]n|pinocho/i.test(lower)) zone = 'Quequén';
  else if (/67\b|69\b|14\s*n/i.test(lower)) zone = 'Centro';
  else if (/parque|bosque/i.test(lower)) zone = 'Parque Miguel Lillo';

  let address = `${zone}, Necochea`;
  const addrMatch = cleanText.match(
    /(?:en\s+)((?:av\.?|avenida|calle)\s*\d+[^\n,]*|\d+\s*(?:y|casi|entre|n[°º]?)\s*\d+[^\n,]*)/i
  );
  if (addrMatch && addrMatch[1]) {
    address = addrMatch[1].trim().replace(/\.$/, '');
  } else if (/edificio\s+soli/i.test(lower)) {
    address = 'Edificio Soli, Necochea';
  } else if (/pinocho/i.test(lower)) {
    address = 'Edificio Pinocho, Quequén';
  }

  let price = null;
  let consultPrice = false;
  const usdMatch =
    cleanText.match(/\$\s*([\d.,]+)\s*\.?\s*usd/i) ||
    cleanText.match(/usd\s*([\d.,]+)/i) ||
    cleanText.match(/\$\s*([\d.,]+)/);
  if (usdMatch) {
    const val = parseFloat(usdMatch[1].replace(/[.,](?=\d{3}\b)/g, '').replace(',', '.'));
    if (val > 0) price = val;
  }
  if (!price) consultPrice = true;

  const wordToNum = { un: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6 };
  const ambMatch = cleanText.match(/(\d+|un|dos|tres|cuatro|cinco)\s*ambientes?/i);
  const rooms = ambMatch ? wordToNum[ambMatch[1].toLowerCase()] || parseInt(ambMatch[1], 10) : null;

  const bedMatch = cleanText.match(/(\d+|un|dos|tres|cuatro|cinco)\s*(?:dormitorios?|habitaciones?)/i);
  const bedrooms = bedMatch ? wordToNum[bedMatch[1].toLowerCase()] || parseInt(bedMatch[1], 10) : null;

  const bathMatch = cleanText.match(/(\d+|un|dos|tres)\s*ba[ñn]os?/i);
  const bathrooms = bathMatch ? wordToNum[bathMatch[1].toLowerCase()] || parseInt(bathMatch[1], 10) : null;

  const garages = /cochera|garaje|garage|estacionamiento/i.test(lower) ? 1 : 0;

  let totalSurface = null;
  const dimMatch = cleanText.match(/(\d+)\s*x\s*(\d+)/i);
  if (dimMatch) totalSurface = parseInt(dimMatch[1], 10) * parseInt(dimMatch[2], 10);
  else {
    const mtMatch = cleanText.match(/(\d+)\s*m(?:ts?|2|²)/i);
    if (mtMatch && parseInt(mtMatch[1], 10) >= 20) totalSurface = parseInt(mtMatch[1], 10);
  }

  const amenities = [];
  if (/vista al mar/i.test(lower)) amenities.push('Vista al mar');
  if (/piscina/i.test(lower)) amenities.push('Piscina');
  if (/parrilla/i.test(lower)) amenities.push('Parrilla');
  if (garages) amenities.push('Cochera');
  if (/balc[oó]n/i.test(lower)) amenities.push('Balcón');
  if (/quincho/i.test(lower)) amenities.push('Quincho');
  if (/patio/i.test(lower)) amenities.push('Patio');
  if (/baulera/i.test(lower)) amenities.push('Baulera');

  const isDuplex = /dupl[eé][xs]/i.test(lower);
  const baseLabel = isDuplex
    ? 'Dúplex en Venta'
    : propertyType === 'CHALET'
    ? 'Chalet en Venta'
    : propertyType === 'CASA'
    ? 'Casa en Venta'
    : 'Departamento en Venta';

  const ambStr = rooms ? ` ${rooms} Ambientes` : '';
  const title = `${baseLabel}${ambStr} — ${zone}`;

  const description = cleanText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .join('\n');

  return {
    title,
    description: description || `${title}. Ubicada en ${zone}, Necochea.`,
    operation: 'VENTA',
    propertyType,
    price,
    currency: 'USD',
    consultPrice,
    address,
    zone,
    totalSurface,
    rooms,
    bedrooms,
    bathrooms,
    garages,
    amenities,
  };
}

async function enhanceImage(inputPath, outputPath) {
  await sharp(inputPath)
    .rotate()
    .resize({ width: 1400, height: 1050, fit: 'inside', withoutEnlargement: true })
    .normalize()
    .modulate({ brightness: 1.03, saturation: 1.05 })
    .sharpen({ sigma: 0.7 })
    .webp({ quality: 82 })
    .toFile(outputPath);
}

function transcodeVideo(inputPath, outputPath) {
  execFileSync(
    FFMPEG_BIN,
    [
      '-y',
      '-i',
      inputPath,
      '-vcodec',
      'libx264',
      '-crf',
      '28',
      '-preset',
      'fast',
      '-vf',
      "scale='min(1280,iw)':-2",
      '-movflags',
      '+faststart',
      '-acodec',
      'aac',
      '-b:a',
      '96k',
      outputPath,
    ],
    { stdio: 'ignore' }
  );
}

function extractVideoPoster(videoPath, outputPath) {
  const tmpPng = outputPath.replace(/\.webp$/, '.tmp.png');
  execFileSync(FFMPEG_BIN, ['-y', '-ss', '00:00:01', '-i', videoPath, '-vframes', '1', tmpPng], {
    stdio: 'ignore',
  });
  return enhanceImage(tmpPng, outputPath).finally(() => {
    if (fs.existsSync(tmpPng)) fs.unlinkSync(tmpPng);
  });
}

async function main() {
  const folders = fs
    .readdirSync(SOURCE_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort(naturalSort);

  const existingProps = await prisma.property.findMany({ select: { refCode: true, slug: true } });
  let maxNum = 158;
  const usedSlugs = new Set(existingProps.map((p) => p.slug));
  for (const r of existingProps) {
    const m = r.refCode.match(/(\d+)/);
    if (m) {
      const n = parseInt(m[1], 10);
      if (n > maxNum) maxNum = n;
    }
  }

  const catalog = JSON.parse(fs.readFileSync(CLIENT_CATALOG_JSON, 'utf-8'));
  const added = [];

  for (let i = 0; i < folders.length; i++) {
    const folderName = folders[i];
    const refCode = `HL-${maxNum + 1 + i}`;
    const folderPath = path.join(SOURCE_DIR, folderName);
    const outFolder = path.join(CLIENT_PUBLIC_CATALOG, refCode);
    fs.mkdirSync(outFolder, { recursive: true });

    const entries = fs.readdirSync(folderPath, { withFileTypes: true }).filter((f) => f.isFile());
    const txtFile = entries.find((f) => f.name.toLowerCase().endsWith('.txt'));
    const rawInfo = txtFile ? fs.readFileSync(path.join(folderPath, txtFile.name), 'utf-8') : '';
    const parsed = parseSaleInfo(folderName, rawInfo);

    const imgFiles = entries
      .filter((f) => IMG_EXTS.has(path.extname(f.name).toLowerCase()))
      .map((f) => f.name)
      .sort(naturalSort);

    const vidFiles = entries
      .filter((f) => VID_EXTS.has(path.extname(f.name).toLowerCase()))
      .map((f) => f.name)
      .sort(naturalSort);

    const processedImages = [];
    for (let j = 0; j < imgFiles.length; j++) {
      const outName = `${String(j + 1).padStart(2, '0')}.webp`;
      await enhanceImage(path.join(folderPath, imgFiles[j]), path.join(outFolder, outName));
      processedImages.push({ url: `/catalog/${refCode}/${outName}`, isMain: j === 0, order: j });
    }

    const processedVideos = [];
    for (let v = 0; v < vidFiles.length; v++) {
      const outName = `video-${v + 1}.mp4`;
      transcodeVideo(path.join(folderPath, vidFiles[v]), path.join(outFolder, outName));
      processedVideos.push({ url: `/catalog/${refCode}/${outName}`, title: `Recorrido ${v + 1}`, order: v });
    }

    if (processedImages.length === 0 && processedVideos.length > 0) {
      await extractVideoPoster(path.join(outFolder, 'video-1.mp4'), path.join(outFolder, '01.webp'));
      processedImages.push({ url: `/catalog/${refCode}/01.webp`, isMain: true, order: 0 });
    }

    const baseSlug = slugify(`${parsed.title}-${refCode}`);
    let slug = baseSlug;
    let c = 1;
    while (usedSlugs.has(slug)) slug = `${baseSlug}-${c++}`;
    usedSlugs.add(slug);

    const created = await prisma.property.create({
      data: {
        slug,
        title: parsed.title,
        description: parsed.description,
        operation: 'VENTA',
        propertyType: parsed.propertyType,
        price: parsed.price,
        currency: 'USD',
        consultPrice: parsed.consultPrice,
        address: parsed.address,
        zone: parsed.zone,
        city: 'Necochea',
        state: 'Buenos Aires',
        totalSurface: parsed.totalSurface,
        rooms: parsed.rooms,
        bedrooms: parsed.bedrooms,
        bathrooms: parsed.bathrooms,
        garages: parsed.garages,
        status: 'DISPONIBLE',
        featured: false,
        refCode,
        amenities: JSON.stringify(parsed.amenities),
        images: { create: processedImages },
        videos: { create: processedVideos },
      },
      include: {
        images: { orderBy: [{ isMain: 'desc' }, { order: 'asc' }] },
        videos: { orderBy: { order: 'asc' } },
        bookings: { orderBy: { startDate: 'asc' } },
      },
    });

    catalog.push(created);
    added.push(created);
    console.log(
      `[${i + 1}/${folders.length}] ${refCode} (${folderName}) -> ${parsed.title} | ${parsed.price ? parsed.price + ' USD' : 'Consultar'} | imgs=${processedImages.length} vids=${processedVideos.length}`
    );
  }

  fs.writeFileSync(CLIENT_CATALOG_JSON, JSON.stringify(catalog, null, 2), 'utf-8');
  console.log(`\n✓ ${added.length} propiedades en venta agregadas a Neon PostgreSQL y catalogData.json!`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import sharp from 'sharp';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const SOURCE_DIR = 'C:\\Users\\pepo\\Desktop\\Alquileres HORACIO ALI';
const CLIENT_PUBLIC_CATALOG = path.resolve(process.cwd(), '..', 'client', 'public', 'catalog');
const CLIENT_CATALOG_JSON = path.resolve(process.cwd(), '..', 'client', 'src', 'services', 'catalogData.json');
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

function parseFolderInfo(folderName, rawText) {
  const cleanText = stripEmojis(rawText || '');
  const lower = cleanText.toLowerCase();
  const folderLower = folderName.toLowerCase();

  // Operation
  const isLote = folderLower.startsWith('lote');
  const hasPerDay = /por\s*d[ií]a|diciembre|enero|febrero|marzo/i.test(lower);
  const hasUsd = /usd/i.test(lower);
  const hasVentaWord = /\ben\s+venta\b|\bventa\b/i.test(lower);
  const operation = isLote || hasVentaWord || (hasUsd && !hasPerDay) ? 'VENTA' : 'TEMPORARIO';

  // Property Type
  let propertyType = 'DEPARTAMENTO';
  if (isLote) propertyType = 'LOTE';
  else if (folderLower.startsWith('casa')) propertyType = /chalet/i.test(lower) ? 'CHALET' : 'CASA';
  else if (folderLower.startsWith('cabaña') || folderLower.startsWith('cabana')) propertyType = 'CHALET';
  else if (folderLower.startsWith('depto')) propertyType = 'DEPARTAMENTO';

  // Zone
  let zone = 'Villa Balnearia';
  if (/quequ[eé]n|502\b|r[ií]o quequ[eé]n/i.test(lower)) zone = 'Quequén';
  else if (/parque|bosque|91\b|99\b|117\b/i.test(lower)) zone = 'Parque Miguel Lillo';
  else if (/centro|peatonal|61\b|67\b/i.test(lower)) zone = 'Centro';
  else if (/frente al mar|av\.?\s*2\b|av 2|81\b|83\b|85\b|77\b|79\b|71\b|75\b/i.test(lower)) zone = 'Villa Balnearia';

  // Address
  let address = `${zone}, Necochea`;
  const addrMatch = cleanText.match(
    /(?:ubicaci[oó]n:\s*|ubicad[oa]\s+en\s+|en\s+|edificio[^,\n]*\s+)?((?:av\.?|avenida|calle)\s*\d+[^\n,]*|\d+\s+(?:y|esq|casi|entre|n[°º]?)\s*\d+[^\n,]*)/i
  );
  if (addrMatch && addrMatch[1]) {
    address = addrMatch[1].trim().replace(/\.$/, '');
  }

  // Price & Currency
  let currency = hasUsd || operation === 'VENTA' ? 'USD' : 'ARS';
  let price = null;
  let consultPrice = false;

  if (operation === 'VENTA') {
    const usdMatch = cleanText.match(/\$\s*([\d.,]+)\s*usd/i) || cleanText.match(/usd\s*([\d.,]+)/i) || cleanText.match(/\$\s*([\d.,]+)/);
    if (usdMatch) {
      let val = parseFloat(usdMatch[1].replace(/[.,](?=\d{3}\b)/g, '').replace(',', '.'));
      if (val > 0) price = val;
    }
  } else {
    // Temporario: prefer Enero, then Diciembre, then any price
    const eneroMatch = cleanText.match(/enero[^\n$]*\$\s*([\d.,]+)\s*(usd)?/i);
    const dicMatch = cleanText.match(/diciembre[^\n$]*\$\s*([\d.,]+)\s*(usd)?/i);
    const anyMatch = cleanText.match(/\$\s*([\d.,]+)\s*(usd)?/i);
    const picked = eneroMatch || dicMatch || anyMatch;
    if (picked) {
      let val = parseFloat(picked[1].replace(/[.,](?=\d{3}\b)/g, '').replace(',', '.'));
      // Fix obvious extra-zero typos from WhatsApp (e.g. 1125000 -> 125000, 1400000 -> 140000)
      if (!picked[2] && val >= 900000) {
        const s = String(Math.round(val));
        if (s.startsWith('11') && s.length === 7) val = parseInt(s.slice(1), 10);
        else if (s.endsWith('0') && val >= 1000000) val = Math.round(val / 10);
      }
      if (val > 0) {
        price = val;
        if (picked[2] || /usd/i.test(picked[0])) currency = 'USD';
      }
    }
  }

  if (!price) consultPrice = true;

  // Rooms / bedrooms / bathrooms / garages / surface
  const ambMatch = cleanText.match(/(\d+|un|dos|tres|cuatro)\s*ambientes?/i);
  const wordToNum = { un: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6 };
  const rooms = ambMatch ? wordToNum[ambMatch[1].toLowerCase()] || parseInt(ambMatch[1], 10) : null;

  const bedMatch = cleanText.match(/(\d+|un|dos|tres|cuatro)\s*(?:dormitorios?|habitaciones?)/i);
  const bedrooms = bedMatch ? wordToNum[bedMatch[1].toLowerCase()] || parseInt(bedMatch[1], 10) : null;

  const bathMatch = cleanText.match(/(\d+)\s*ba[ñn]os?/i);
  const bathrooms = bathMatch ? parseInt(bathMatch[1], 10) : null;

  const garages = /cochera|garaje|garage|estacionamiento/i.test(lower) ? 1 : 0;

  let totalSurface = null;
  const dimMatch = cleanText.match(/(\d+)\s*x\s*(\d+)/i);
  if (dimMatch) totalSurface = parseInt(dimMatch[1], 10) * parseInt(dimMatch[2], 10);
  else {
    const mtMatch = cleanText.match(/(\d+)\s*m(?:ts?|2|²)/i);
    if (mtMatch && parseInt(mtMatch[1], 10) >= 30) totalSurface = parseInt(mtMatch[1], 10);
  }

  // Amenities
  const amenities = [];
  if (/frente al mar|vista al mar/i.test(lower)) amenities.push('Vista al mar');
  if (/piscina|pileta/i.test(lower)) amenities.push('Piscina');
  if (/parrilla/i.test(lower)) amenities.push('Parrilla');
  if (garages) amenities.push('Cochera');
  if (/wi-?fi/i.test(lower)) amenities.push('Wi-Fi');
  if (/balc[oó]n/i.test(lower)) amenities.push('Balcón');
  if (/quincho/i.test(lower)) amenities.push('Quincho');
  if (/ropa blanca|ropa de blanco/i.test(lower)) amenities.push('Ropa blanca');
  if (/seguridad 24/i.test(lower)) amenities.push('Seguridad 24 hs');
  if (/aire acondicionado/i.test(lower)) amenities.push('Aire acondicionado');
  if (/lavadero/i.test(lower)) amenities.push('Lavadero');
  if (/balneario/i.test(lower)) amenities.push('Uso de balneario');
  if (/pet friendly|acepta mascotas/i.test(lower) && !/sin mascotas/i.test(lower)) {
    amenities.push('Acepta mascotas (Pet Friendly)');
  }

  // Title generation
  const capLabel = folderName.charAt(0).toUpperCase() + folderName.slice(1);
  const firstLine = cleanText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .find((l) => l.length > 6 && !l.startsWith('$'));

  let title = '';
  if (isLote) {
    title = `Lote en Venta — ${zone}`;
  } else if (operation === 'VENTA') {
    const base = propertyType === 'CASA' ? 'Casa en Venta' : propertyType === 'CHALET' ? 'Chalet en Venta' : 'Departamento en Venta';
    title = bedrooms ? `${base} ${bedrooms} Dormitorios — ${zone}` : rooms ? `${base} ${rooms} Ambientes — ${zone}` : `${base} — ${zone}`;
  } else {
    const base =
      folderLower.startsWith('cabaña') || folderLower.startsWith('cabana')
        ? 'Cabaña'
        : propertyType === 'CASA' || propertyType === 'CHALET'
        ? 'Casa'
        : 'Departamento';
    const paxMatch = cleanText.match(/(\d+)\s*(?:o\s*\d+\s*)?(?:personas|pax)/i);
    const paxStr = paxMatch ? ` (${paxMatch[0].trim()})` : '';
    const extra = /frente al mar/i.test(lower) ? ' Frente al Mar' : /piscina/i.test(lower) ? ' con Piscina' : '';
    title = `${base}${extra}${paxStr} — ${zone}`;
  }

  // Avoid duplicate identical titles by appending address or folder tag if needed
  if (firstLine && firstLine.length <= 58 && !/^\$|\d{4,}/.test(firstLine) && !title.includes(firstLine)) {
    // Keep clean title, ensure uniqueness via slug/refCode
  }

  const description = cleanText
    ? cleanText
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean)
        .join('\n')
    : `${title}. Ubicada en ${zone}, Necochea. Consultanos por disponibilidad y detalles.`;

  return {
    title,
    description,
    operation,
    propertyType,
    price,
    currency,
    consultPrice,
    address,
    zone,
    totalSurface,
    rooms,
    bedrooms,
    bathrooms,
    garages,
    amenities,
    folderLabel: capLabel,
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
  if (!fs.existsSync(SOURCE_DIR)) {
    throw new Error(`No se encontró la carpeta origen: ${SOURCE_DIR}`);
  }

  if (fs.existsSync(CLIENT_PUBLIC_CATALOG)) {
    fs.rmSync(CLIENT_PUBLIC_CATALOG, { recursive: true, force: true });
  }
  fs.mkdirSync(CLIENT_PUBLIC_CATALOG, { recursive: true });

  const folders = fs
    .readdirSync(SOURCE_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort(naturalSort);

  console.log(`Encontradas ${folders.length} carpetas para importar desde HL-100...`);

  // Clear existing properties in DB (cascades images, videos, bookings)
  await prisma.propertyBooking.deleteMany();
  await prisma.propertyVideo.deleteMany();
  await prisma.propertyImage.deleteMany();
  await prisma.property.deleteMany();

  const exportedCatalog = [];
  const usedSlugs = new Set();

  for (let i = 0; i < folders.length; i++) {
    const folderName = folders[i];
    const refCode = `HL-${100 + i}`;
    const folderPath = path.join(SOURCE_DIR, folderName);
    const outFolder = path.join(CLIENT_PUBLIC_CATALOG, refCode);
    fs.mkdirSync(outFolder, { recursive: true });

    const entries = fs.readdirSync(folderPath, { withFileTypes: true }).filter((f) => f.isFile());
    const txtFile = entries.find((f) => f.name.toLowerCase().endsWith('.txt'));
    const rawInfo = txtFile ? fs.readFileSync(path.join(folderPath, txtFile.name), 'utf-8') : '';

    const parsed = parseFolderInfo(folderName, rawInfo);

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
      const inFile = path.join(folderPath, imgFiles[j]);
      const outFile = path.join(outFolder, outName);
      try {
        await enhanceImage(inFile, outFile);
        processedImages.push({
          url: `/catalog/${refCode}/${outName}`,
          isMain: j === 0,
          order: j,
        });
      } catch (err) {
        console.warn(`Error procesando imagen ${inFile}:`, err.message);
      }
    }

    const processedVideos = [];
    for (let v = 0; v < vidFiles.length; v++) {
      const outName = `video-${v + 1}.mp4`;
      const inFile = path.join(folderPath, vidFiles[v]);
      const outFile = path.join(outFolder, outName);
      try {
        transcodeVideo(inFile, outFile);
        processedVideos.push({
          url: `/catalog/${refCode}/${outName}`,
          title: `Recorrido ${v + 1}`,
          order: v,
        });
      } catch (err) {
        console.warn(`Error procesando video ${inFile}:`, err.message);
      }
    }

    // If property has 0 images and >= 1 video (e.g., depto 25), generate poster image
    if (processedImages.length === 0 && processedVideos.length > 0) {
      const posterPath = path.join(outFolder, '01.webp');
      const firstVidPath = path.join(outFolder, 'video-1.mp4');
      try {
        await extractVideoPoster(firstVidPath, posterPath);
        processedImages.push({
          url: `/catalog/${refCode}/01.webp`,
          isMain: true,
          order: 0,
        });
      } catch (err) {
        console.warn(`Error extrayendo portada del video ${firstVidPath}:`, err.message);
      }
    }

    let baseSlug = slugify(`${parsed.title}-${refCode}`);
    let slug = baseSlug;
    let c = 1;
    while (usedSlugs.has(slug)) {
      slug = `${baseSlug}-${c++}`;
    }
    usedSlugs.add(slug);

    const created = await prisma.property.create({
      data: {
        slug,
        title: parsed.title,
        description: parsed.description,
        operation: parsed.operation,
        propertyType: parsed.propertyType,
        price: parsed.price,
        currency: parsed.currency,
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
        featured: i < 6,
        refCode,
        amenities: JSON.stringify(parsed.amenities),
        images: {
          create: processedImages,
        },
        videos: {
          create: processedVideos,
        },
      },
      include: {
        images: { orderBy: [{ isMain: 'desc' }, { order: 'asc' }] },
        videos: { orderBy: { order: 'asc' } },
        bookings: { orderBy: { startDate: 'asc' } },
      },
    });

    exportedCatalog.push(created);
    console.log(
      `[${i + 1}/${folders.length}] ${refCode} (${folderName}) -> ${parsed.operation} | ${parsed.propertyType} | imgs=${processedImages.length} | vids=${processedVideos.length}`
    );
  }

  fs.writeFileSync(CLIENT_CATALOG_JSON, JSON.stringify(exportedCatalog, null, 2), 'utf-8');
  console.log(`\nImportación completa: ${exportedCatalog.length} propiedades guardadas en DB y ${CLIENT_CATALOG_JSON}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

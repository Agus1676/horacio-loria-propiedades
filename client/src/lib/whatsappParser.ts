import JSZip from 'jszip';

export interface ParsedPropertyDraft {
  id: string;
  selected: boolean;
  rawText: string;
  timestampLabel?: string;
  title: string;
  operation: 'TEMPORARIO' | 'VENTA' | 'ALQUILER';
  propertyType: 'DEPARTAMENTO' | 'CASA' | 'CHALET' | 'LOTE' | 'LOCAL';
  price: string;
  currency: 'USD' | 'ARS';
  consultPrice: boolean;
  zone: string;
  address: string;
  rooms: string;
  bedrooms: string;
  bathrooms: string;
  garages: string;
  disposition: string;
  description: string;
  amenities: string[];
  images: { id: string; file: File; previewUrl: string }[];
}

export interface ParseZipResult {
  drafts: ParsedPropertyDraft[];
  stats: {
    totalLines: number;
    parsedMessages: number;
    totalImagesInZip: number;
    matchedImages: number;
  };
}

/**
 * Comprime una imagen pesada de celular a ~200 KB JPEG (máx 1600px).
 */
export async function compressImage(file: File, maxDim = 1600, quality = 0.82): Promise<File> {
  if (!file.type.startsWith('image/') || file.type === 'image/svg+xml') return file;
  if (file.size < 250 * 1024) return file;

  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        if (width >= height) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return resolve(file);
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (!blob) return resolve(file);
          const newName = file.name.replace(/\.[^.]+$/, '') + '.jpg';
          resolve(new File([blob], newName, { type: 'image/jpeg' }));
        },
        'image/jpeg',
        quality
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(file);
    };
    img.src = url;
  });
}

const cleanText = (s: string) =>
  s
    .replace(/[\u200e\u200f\u202a-\u202e\ufeff]/g, '')
    .replace(/<Media omitted>|<Multimedia omitido>|imagen omitida|image omitted|video omitido/gi, '')
    .trim();

const NOISE_ONLY = /^(hola+|buen(?:os)?\s*d[ií]as?|buenas(?:\s*tardes|\s*noches)?|ok|dale+|si+|s[ií]|no|listo|gracias|muchas gracias|espera|ah[ií]\s*(?:va|te mando)|va\s*otra|esta\s*es\s*otra|perdon|perd[oó]n)[.!?\s]*$/i;

function isRealEstateText(text: string): boolean {
  if (!text) return false;
  if (NOISE_ONLY.test(text.trim())) return false;
  if (text.length >= 18) return true;
  return /\b(depto|dpto|casa|chalet|amb|dorm|alquil|venta|usd|\$|pesos|calle|av\.?|balneari|quequen|quequ[eé]n|centro|parque|cochera|wifi|parrilla|personas|hu[eé]spedes)\b/i.test(
    text
  );
}

export function extractPropertyFields(raw: string): Omit<ParsedPropertyDraft, 'id' | 'selected' | 'images'> {
  const text = cleanText(raw);
  const lower = text.toLowerCase();

  // 1. Operación
  let operation: 'TEMPORARIO' | 'VENTA' | 'ALQUILER' = 'TEMPORARIO';
  if (/\b(venta|vende|vendo)\b/i.test(text) && !/\btempor/i.test(text)) {
    operation = 'VENTA';
  } else if (/\b(alquiler anual|24 meses|36 meses|por año)\b/i.test(text)) {
    operation = 'ALQUILER';
  }

  // 2. Tipo de propiedad
  let propertyType: ParsedPropertyDraft['propertyType'] = 'DEPARTAMENTO';
  if (/\bchalet\b/i.test(lower)) propertyType = 'CHALET';
  else if (/\b(casa|duplex|dúplex|ph|cabaña|cabana)\b/i.test(lower)) propertyType = 'CASA';
  else if (/\b(lote|terreno)\b/i.test(lower)) propertyType = 'LOTE';
  else if (/\b(local|fondo de comercio)\b/i.test(lower)) propertyType = 'LOCAL';

  // 3. Zona (Necochea / Quequén)
  let zone = 'Villa Balnearia';
  if (/costa bonita/i.test(lower)) {
    zone = 'Costa Bonita';
  } else if (/quequ[eé]n|bah[ií]a de los vientos/i.test(lower)) {
    zone = 'Quequén';
  } else if (/parque|miguel lillo|lillo/i.test(lower)) {
    zone = 'Parque Miguel Lillo';
  } else if (/centro|peatonal 59|av\.?\s*59/i.test(lower)) {
    zone = 'Centro';
  } else if (/barrio norte/i.test(lower)) {
    zone = 'Barrio Norte';
  } else if (/balneari|playa|peatonal|83|85|av\.?\s*2\b|calle 4\b|calle 6\b|calle 8\b/i.test(lower)) {
    zone = 'Villa Balnearia';
  }

  // 4. Dirección (solo si parece calle/avenida real, nunca "4 personas")
  let address = '';
  const addrMatch = text.match(
    /(?:av\.?|avenida|calle|diag\.?|diagonal)\s*\d{1,3}\s*(?:(?:n[°º]?|al)\s*\d{2,5}|(?:e\/|entre)\s*\d{1,3}\s*y\s*\d{1,3})?/i
  ) || text.match(/\b\d{1,3}\s*(?:e\/|entre)\s*\d{1,3}\s*y\s*\d{1,3}\b/i);
  if (addrMatch) {
    address = addrMatch[0].replace(/\s+/g, ' ').trim();
  }

  // 5. Precio y moneda (estricto: requiere indicador monetario o contexto de tarifa)
  let price = '';
  let currency: 'USD' | 'ARS' = 'ARS';
  const usdMatch =
    text.match(/(?:u\$s|usd|u\$d|us\$)\s*([0-9][0-9.,]*)/i) ||
    text.match(/([0-9][0-9.,]*)\s*(?:u\$s|usd|u\$d|dólares?|dolares?)\b/i);
  const arsMatch =
    text.match(/(?:\$|ars)\s*([0-9][0-9.,]*)/i) ||
    text.match(/(?:valor|precio|tarifa|noche|d[ií]a|quincena)[:\s]+([0-9][0-9.,]{3,})/i);

  if (usdMatch) {
    currency = 'USD';
    price = usdMatch[1].replace(/[.,](?=\d{3}\b)/g, '').replace(',', '.');
  } else if (arsMatch) {
    currency = 'ARS';
    const rawNum = arsMatch[1].replace(/[.,](?=\d{3}\b)/g, '').replace(',', '.');
    const num = parseFloat(rawNum);
    if (!isNaN(num) && num < 500 && /mil\b/i.test(text.slice(arsMatch.index || 0, (arsMatch.index || 0) + 25))) {
      price = String(num * 1000);
    } else if (!isNaN(num) && num >= 50) {
      price = rawNum;
    }
  }

  // 6. Capacidad, dormitorios, ambientes, baños, cochera
  const guestsMatch =
    text.match(/(?:para|hasta|cap\.?|capacidad)\s*(?:\d+\s*\/\s*)?(\d{1,2})\s*(?:pers(?:onas)?|hu[eé]spedes|pax)/i) ||
    text.match(/(?:\d+\s*\/\s*)?(\d{1,2})\s*(?:pers(?:onas)?|hu[eé]spedes|pax)\b/i);
  const bedroomsMatch = text.match(/(\d{1,2})\s*(?:dorm(?:itorios?)?|hab(?:itaciones?)?|piezas?)/i);
  const roomsMatch = text.match(/(\d{1,2})\s*(?:amb(?:ientes?)?)/i);
  const bathsMatch = text.match(/(\d{1,2})\s*(?:bañ(?:o|os)|banios?)/i);

  const bedrooms = bedroomsMatch ? bedroomsMatch[1] : /monoambiente/i.test(lower) ? '1' : '';
  const rooms = roomsMatch
    ? roomsMatch[1]
    : /monoambiente/i.test(lower)
    ? '1'
    : bedrooms
    ? String(Number(bedrooms) + 1)
    : '';
  const bathrooms = bathsMatch ? bathsMatch[1] : '1';
  const garages = /\b(cochera|garage|estacionamiento|entrada (?:de|para) auto)/i.test(lower) ? '1' : '0';

  const dispParts: string[] = [];
  if (/frente al mar|vista al mar/i.test(lower)) dispParts.push('Frente al mar');
  else {
    const distMatch = text.match(/a\s*\d+\s*(?:cuadras?|metros?|m)\s*(?:de la playa|del mar)/i);
    if (distMatch) dispParts.push(distMatch[0]);
  }
  if (guestsMatch) dispParts.push(`Hasta ${guestsMatch[1]} huéspedes`);
  const disposition = dispParts.join(' · ');

  // 7. Amenities
  const amenities: string[] = [];
  if (guestsMatch) amenities.push(`Hasta ${guestsMatch[1]} personas`);
  if (/vista al mar|frente al mar/i.test(lower)) amenities.push('Vista al mar');
  if (/wifi|wi-fi|fibra/i.test(lower)) amenities.push('Wi-Fi fibra óptica');
  if (/parrilla|asador|chulengo|quincho/i.test(lower)) amenities.push('Parrilla');
  if (garages === '1') amenities.push('Cochera');
  if (/piscina|pileta/i.test(lower)) amenities.push('Piscina');
  if (/aire\s*acondicionado|\ba\/a\b|fr[ií]o.?calor/i.test(lower)) amenities.push('Aire acondicionado');
  if (/smart\s*tv|televisor|cable/i.test(lower)) amenities.push('Smart TV');
  if (/lavarropas/i.test(lower)) amenities.push('Lavarropas automático');
  if (/mascota|pet\s*friendly/i.test(lower)) amenities.push('Acepta mascotas (Pet Friendly)');

  // 8. Título limpio
  const firstMeaningfulLine =
    text
      .split(/\r?\n/)
      .map((l) => l.replace(/^[-*•\s]+/, '').trim())
      .find((l) => l.length >= 8 && !/^[\$\d.,\s]+$/.test(l)) || '';

  const typeLabel =
    propertyType === 'CHALET'
      ? 'Chalet'
      : propertyType === 'CASA'
      ? 'Casa'
      : propertyType === 'LOTE'
      ? 'Lote'
      : propertyType === 'LOCAL'
      ? 'Local'
      : /monoambiente/i.test(lower)
      ? 'Monoambiente'
      : 'Departamento';

  const fallbackTitle = `${typeLabel}${rooms ? ` ${rooms} Amb.` : ''} en ${zone}${
    guestsMatch ? ` — Hasta ${guestsMatch[1]} Personas` : ''
  }`;
  const title =
    firstMeaningfulLine.length >= 10 && firstMeaningfulLine.length <= 80 && /[a-zA-Záéíóúñ]/i.test(firstMeaningfulLine)
      ? firstMeaningfulLine
      : fallbackTitle;

  return {
    rawText: text,
    title,
    operation,
    propertyType,
    price,
    currency,
    consultPrice: !price,
    zone,
    address: address || `${zone}, Necochea`,
    rooms,
    bedrooms,
    bathrooms,
    garages,
    disposition,
    description: text,
    amenities,
  };
}

interface RawChatMsg {
  timestampMs: number;
  timeLabel: string;
  sender: string;
  text: string;
  attachments: string[];
}

function parseDateMs(dateStr: string, timeStr: string): number {
  const [p1, p2, p3] = dateStr.split(/[/-]/).map(Number);
  // Asumir DD/MM/YY en Argentina; si p2 > 12 es MM/DD/YY
  const d = p2 > 12 ? p2 : p1;
  const m = p2 > 12 ? p1 : p2;
  const fullYear = (p3 || 2026) < 100 ? 2000 + (p3 || 26) : p3;
  const cleanTime = timeStr.replace(/\s*(a\.?\s*m\.?|p\.?\s*m\.?|am|pm)/gi, '').trim();
  const parts = cleanTime.split(':').map(Number);
  let hh = parts[0] || 0;
  const mm = parts[1] || 0;
  const ss = parts[2] || 0;
  if (/p\.?\s*m\.?|pm/i.test(timeStr) && hh < 12) hh += 12;
  if (/a\.?\s*m\.?|am/i.test(timeStr) && hh === 12) hh = 0;
  return new Date(fullYear, (m || 1) - 1, d || 1, hh, mm, ss).getTime();
}

function extractAttachmentsFromLine(line: string, fileMap: Map<string, File>): { cleaned: string; files: string[] } {
  const found: string[] = [];
  let cleaned = line.replace(/[\u200e\u200f\u202a-\u202e]/g, '');

  // Formato iOS: <adjunto: 00000012-PHOTO-2026-12-11.jpg> o <attached: ...>
  cleaned = cleaned.replace(/<(?:adjunto|attached):\s*([^>]+)>/gi, (_, fname) => {
    const k = fname.trim().toLowerCase();
    if (fileMap.has(k)) found.push(k);
    return '';
  });

  // Formato Android: IMG-20261211-WA0001.jpg (archivo adjunto) o (file attached)
  cleaned = cleaned.replace(/([^\s/\\]+\.(?:jpe?g|png|webp|heic))\s*\((?:archivo adjunto|file attached)\)/gi, (_, fname) => {
    const k = fname.trim().toLowerCase();
    if (fileMap.has(k)) found.push(k);
    return '';
  });

  // Fallback por nombre de archivo exacto dentro de la línea
  if (found.length === 0) {
    for (const key of fileMap.keys()) {
      if (cleaned.toLowerCase().includes(key)) {
        found.push(key);
        cleaned = cleaned.replace(new RegExp(key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), '');
      }
    }
  }

  return { cleaned: cleanText(cleaned), files: found };
}

export async function parseWhatsAppZip(zipFile: File): Promise<ParseZipResult> {
  const zip = await JSZip.loadAsync(zipFile);
  const fileMap = new Map<string, File>();
  let chatText = '';

  const entries = Object.values(zip.files).filter((f) => !f.dir);
  for (const entry of entries) {
    const baseName = entry.name.split('/').pop() || entry.name;
    const lower = baseName.toLowerCase();
    if (lower.endsWith('.txt') && (!chatText || /_chat|whatsapp/i.test(lower))) {
      chatText = await entry.async('string');
    } else if (/\.(jpe?g|png|webp)$/i.test(lower)) {
      const blob = await entry.async('blob');
      const mime = lower.endsWith('.png') ? 'image/png' : lower.endsWith('.webp') ? 'image/webp' : 'image/jpeg';
      fileMap.set(lower, new File([blob], baseName, { type: mime }));
    }
  }

  return parseWhatsAppTextAndFiles(chatText, fileMap);
}

/**
 * Algoritmo en 2 pasadas para evitar que se mezclen propiedades:
 * 1) Agrupa ráfagas puras de fotos y ráfagas de texto (en ventana corta <= 90 seg) en átomos tipados.
 * 2) Empareja cada ráfaga de fotos con su texto adyacente (soporta Texto->Fotos y Fotos->Texto) sin robar textos ya emparejados.
 */
export function parseWhatsAppTextAndFiles(chatText: string, fileMap: Map<string, File>): ParseZipResult {
  const lines = chatText.split(/\r?\n/);
  const messages: RawChatMsg[] = [];

  // Regex amplio para Android e iOS (con/sin corchetes, con/sin coma, con/sin segundos, AM/PM)
  const msgRegex =
    /^[\u200e\u200f\ufeff]*\[?(\d{1,2}[/-]\d{1,2}[/-]\d{2,4}),?\s+(\d{1,2}:\d{2}(?::\d{2})?(?:\s*[ap]\.?\s*m\.?|\s*[ap]m)?)\]?(?:\s*[-–—]|\])?\s*([^:\n]+?):\s*(.*)$/i;

  for (const rawLine of lines) {
    const line = rawLine.replace(/[\u200e\u200f\ufeff]/g, '');
    const m = line.match(msgRegex);
    if (m) {
      const [, dStr, tStr, sender, body] = m;
      if (/cifrados de extremo a extremo|end-to-end encrypted|creó el grupo|cambió el asunto/i.test(body)) continue;
      const { cleaned, files } = extractAttachmentsFromLine(body, fileMap);
      messages.push({
        timestampMs: parseDateMs(dStr, tStr),
        timeLabel: `${dStr} ${tStr}`,
        sender: sender.trim(),
        text: cleaned,
        attachments: files,
      });
    } else if (messages.length > 0 && line.trim()) {
      const last = messages[messages.length - 1];
      const { cleaned, files } = extractAttachmentsFromLine(line, fileMap);
      if (files.length > 0) last.attachments.push(...files);
      if (cleaned) last.text = last.text ? `${last.text}\n${cleaned}` : cleaned;
    }
  }

  // Filtrar charla irrelevante sin fotos
  const usefulMsgs = messages.filter((m) => m.attachments.length > 0 || isRealEstateText(m.text));

  // Pasada 1: Construir átomos (PHOTO | TEXT | PAIRED)
  interface Atom {
    kind: 'PHOTO' | 'TEXT' | 'PAIRED';
    sender: string;
    startTs: number;
    endTs: number;
    timeLabel: string;
    texts: string[];
    files: string[];
    used?: boolean;
  }

  const atoms: Atom[] = [];
  const BURST_GAP_MS = 90 * 1000; // 90 segundos dentro de la misma ráfaga

  for (const msg of usefulMsgs) {
    const hasFiles = msg.attachments.length > 0;
    const hasText = isRealEstateText(msg.text);
    const prev = atoms[atoms.length - 1];
    const closeInTime = prev && prev.sender === msg.sender && Math.abs(msg.timestampMs - prev.endTs) <= BURST_GAP_MS;

    if (hasFiles && !hasText) {
      // Ráfaga de fotos
      if (prev && prev.kind === 'PHOTO' && closeInTime) {
        prev.files.push(...msg.attachments);
        prev.endTs = msg.timestampMs;
      } else {
        atoms.push({
          kind: 'PHOTO',
          sender: msg.sender,
          startTs: msg.timestampMs,
          endTs: msg.timestampMs,
          timeLabel: msg.timeLabel,
          texts: [],
          files: [...msg.attachments],
        });
      }
    } else if (hasText && !hasFiles) {
      // Mensaje de texto puro: solo se junta con el texto inmediato si son líneas cortas seguidas (< 45 seg)
      const veryClose = prev && prev.sender === msg.sender && Math.abs(msg.timestampMs - prev.endTs) <= 45 * 1000;
      // Si el texto anterior ya parece una propiedad completa (tiene precio o >120 chars), NO los pegues: es otra propiedad!
      const prevLooksComplete =
        prev && prev.texts.some((t) => /(\$|usd|u\$s|\bvalor\b|\bprecio\b)/i.test(t) || t.length > 120);

      if (prev && prev.kind === 'TEXT' && veryClose && !prevLooksComplete) {
        prev.texts.push(msg.text);
        prev.endTs = msg.timestampMs;
      } else {
        atoms.push({
          kind: 'TEXT',
          sender: msg.sender,
          startTs: msg.timestampMs,
          endTs: msg.timestampMs,
          timeLabel: msg.timeLabel,
          texts: [msg.text],
          files: [],
        });
      }
    } else if (hasFiles && hasText) {
      // Foto con caption incluido
      atoms.push({
        kind: 'PAIRED',
        sender: msg.sender,
        startTs: msg.timestampMs,
        endTs: msg.timestampMs,
        timeLabel: msg.timeLabel,
        texts: [msg.text],
        files: [...msg.attachments],
      });
    }
  }

  // Pasada 2: Emparejar cada átomo PHOTO con su TEXT adyacente más cercano (<= 5 min)
  const PAIR_GAP_MS = 5 * 60 * 1000;
  const groups: { timeLabel: string; texts: string[]; files: string[] }[] = [];

  // Detectar si una foto con caption tiene fotos inmediatas sueltas después del mismo remitente
  for (let i = 0; i < atoms.length; i++) {
    const a = atoms[i];
    if (a.used) continue;

    if (a.kind === 'PAIRED') {
      a.used = true;
      const files = [...a.files];
      // Absorber ráfaga PHOTO inmediata posterior del mismo remitente (< 90s)
      const next = atoms[i + 1];
      if (next && !next.used && next.kind === 'PHOTO' && next.sender === a.sender && next.startTs - a.endTs <= BURST_GAP_MS) {
        next.used = true;
        files.push(...next.files);
      }
      groups.push({ timeLabel: a.timeLabel, texts: a.texts, files });
      continue;
    }

    if (a.kind === 'TEXT') {
      // ¿El siguiente átomo es PHOTO del mismo remitente y sin otro TEXT antes?
      const next = atoms[i + 1];
      const nextNext = atoms[i + 2];
      // Si viene TEXT -> PHOTO -> TEXT, preferimos el par más cercano en tiempo
      if (next && !next.used && next.kind === 'PHOTO' && next.sender === a.sender && next.startTs - a.endTs <= PAIR_GAP_MS) {
        const gapBefore = next.startTs - a.endTs;
        const gapAfter =
          nextNext && nextNext.kind === 'TEXT' && nextNext.sender === a.sender
            ? nextNext.startTs - next.endTs
            : Infinity;

        if (gapBefore <= gapAfter) {
          a.used = true;
          next.used = true;
          groups.push({ timeLabel: a.timeLabel, texts: a.texts, files: next.files });
          continue;
        }
      }
      a.used = true;
      groups.push({ timeLabel: a.timeLabel, texts: a.texts, files: [] });
      continue;
    }

    if (a.kind === 'PHOTO') {
      // Buscar TEXT siguiente del mismo remitente (patrón Fotos -> Texto)
      const next = atoms[i + 1];
      if (next && !next.used && next.kind === 'TEXT' && next.sender === a.sender && next.startTs - a.endTs <= PAIR_GAP_MS) {
        a.used = true;
        next.used = true;
        groups.push({ timeLabel: a.timeLabel, texts: next.texts, files: a.files });
      } else {
        a.used = true;
        groups.push({ timeLabel: a.timeLabel, texts: [], files: a.files });
      }
    }
  }

  let matchedImages = 0;
  const drafts: ParsedPropertyDraft[] = groups.map((g, idx) => {
    const fullText = g.texts.join('\n').trim();
    const extracted = extractPropertyFields(fullText || `Propiedad importada ${idx + 1}`);
    const imgs = g.files
      .map((key, i) => {
        const f = fileMap.get(key);
        if (!f) return null;
        matchedImages++;
        return {
          id: `wa-img-${idx}-${i}-${Date.now()}`,
          file: f,
          previewUrl: URL.createObjectURL(f),
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    return {
      id: `draft-${idx}-${Date.now()}`,
      selected: true,
      timestampLabel: g.timeLabel,
      ...extracted,
      images: imgs,
    };
  });

  return {
    drafts,
    stats: {
      totalLines: lines.length,
      parsedMessages: messages.length,
      totalImagesInZip: fileMap.size,
      matchedImages,
    },
  };
}

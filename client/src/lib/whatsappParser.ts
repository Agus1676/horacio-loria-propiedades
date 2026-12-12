import JSZip from 'jszip';

export interface ParsedPropertyDraft {
  id: string;
  selected: boolean;
  rawText: string;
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

/**
 * Comprime una imagen pesada de celular (4-10 MB) a ~200 KB JPEG (máx 1600px)
 * para que la carga masiva sea rápida y no sature el servidor.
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
    .replace(/[\u200e\u200f\u202a-\u202e]/g, '')
    .replace(/<Media omitted>|<Multimedia omitido>|imagen omitida/gi, '')
    .trim();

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
  else if (/\b(casa|duplex|dúplex|ph|cabaña)\b/i.test(lower)) propertyType = 'CASA';
  else if (/\b(lote|terreno)\b/i.test(lower)) propertyType = 'LOTE';
  else if (/\b(local|fondo de comercio)\b/i.test(lower)) propertyType = 'LOCAL';

  // 3. Zona (Necochea / Quequén)
  let zone = 'Villa Balnearia';
  if (/quequ[eé]n|bah[ií]a de los vientos|costa bonita/i.test(lower)) {
    zone = /costa bonita/i.test(lower) ? 'Costa Bonita' : 'Quequén';
  } else if (/parque|miguel lillo|lillo/i.test(lower)) {
    zone = 'Parque Miguel Lillo';
  } else if (/centro|peatonal 59|av\.?\s*59/i.test(lower)) {
    zone = 'Centro';
  } else if (/barrio norte/i.test(lower)) {
    zone = 'Barrio Norte';
  } else if (/balneari|playa|peatonal|83|85|av\.?\s*2\b|calle 4\b|calle 6\b|calle 8\b/i.test(lower)) {
    zone = 'Villa Balnearia';
  }

  // 4. Dirección aproximada
  let address = '';
  const addrMatch = text.match(
    /(?:av\.?|avenida|calle|diag\.?|diagonal)?\s*\d{1,3}\s*(?:n[°º]?\s*\d{2,5}|al\s*\d{2,5}|e\/\s*\d+\s*y\s*\d+|entre\s*\d+\s*y\s*\d+)/i
  );
  if (addrMatch) {
    address = addrMatch[0].replace(/\s+/g, ' ').trim();
  }

  // 5. Precio y moneda
  let price = '';
  let currency: 'USD' | 'ARS' = 'ARS';
  const usdMatch = text.match(/(?:u\$s|usd|u\$d|us\$|dólares?|dolares?)\s*([0-9][0-9.,]*)/i)
    || text.match(/([0-9][0-9.,]*)\s*(?:u\$s|usd|u\$d|dólares?|dolares?)/i);
  const arsMatch = text.match(/(?:\$|ars)\s*([0-9][0-9.,]*)/i);

  if (usdMatch) {
    currency = 'USD';
    price = usdMatch[1].replace(/[.,](?=\d{3}\b)/g, '').replace(',', '.');
  } else if (arsMatch) {
    currency = 'ARS';
    const rawNum = arsMatch[1].replace(/[.,](?=\d{3}\b)/g, '').replace(',', '.');
    const num = parseFloat(rawNum);
    // Si escribió "$85 mil"
    if (!isNaN(num) && num < 500 && /mil\b/i.test(text.slice(arsMatch.index || 0, (arsMatch.index || 0) + 25))) {
      price = String(num * 1000);
    } else {
      price = rawNum;
    }
  }

  // 6. Capacidad, dormitorios, ambientes, baños, cochera
  const guestsMatch = text.match(/(?:para|hasta|cap\.?|capacidad)\s*(\d{1,2})\s*(?:pers(?:onas)?|hu[eé]spedes|pax)/i)
    || text.match(/(\d{1,2})\s*(?:pers(?:onas)?|hu[eé]spedes|pax)\b/i);
  const bedroomsMatch = text.match(/(\d{1,2})\s*(?:dorm(?:itorios?)?|hab(?:itaciones?)?|piezas?)/i);
  const roomsMatch = text.match(/(\d{1,2})\s*(?:amb(?:ientes?)?)/i);
  const bathsMatch = text.match(/(\d{1,2})\s*(?:bañ(?:o|os)|banios?)/i);

  const bedrooms = bedroomsMatch ? bedroomsMatch[1] : (/monoambiente/i.test(lower) ? '1' : '');
  const rooms = roomsMatch ? roomsMatch[1] : (/monoambiente/i.test(lower) ? '1' : bedrooms ? String(Number(bedrooms) + 1) : '');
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

  // 8. Título limpio (primera línea significativa sin precio suelto)
  const firstLine = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .find((l) => l.length > 5) || '';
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
  const fallbackTitle = `${typeLabel}${rooms ? ` ${rooms} Ambientes` : ''} en ${zone}${guestsMatch ? ` — Hasta ${guestsMatch[1]} Personas` : ''}`;
  const title = firstLine.length >= 8 && firstLine.length <= 85 ? firstLine : fallbackTitle;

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
  sender: string;
  text: string;
  attachments: string[];
}

function parseDateMs(dateStr: string, timeStr: string): number {
  const [d, m, y] = dateStr.split(/[/-]/).map(Number);
  const fullYear = y < 100 ? 2000 + y : y;
  const parts = timeStr.replace(/\s*(a\.?\s*m\.?|p\.?\s*m\.?)/i, '').split(':').map(Number);
  let hh = parts[0] || 0;
  const mm = parts[1] || 0;
  if (/p\.?\s*m\.?/i.test(timeStr) && hh < 12) hh += 12;
  if (/a\.?\s*m\.?/i.test(timeStr) && hh === 12) hh = 0;
  return new Date(fullYear, (m || 1) - 1, d || 1, hh, mm).getTime();
}

function extractAttachmentsFromLine(line: string, fileMap: Map<string, File>): { cleaned: string; files: string[] } {
  const found: string[] = [];
  let cleaned = line;

  // Formato iOS: <adjunto: 00000012-PHOTO-2026-12-11.jpg>
  cleaned = cleaned.replace(/<adjunto:\s*([^>]+)>/gi, (_, fname) => {
    const k = fname.trim().toLowerCase();
    if (fileMap.has(k)) found.push(k);
    return '';
  });

  // Formato Android: IMG-20261211-WA0001.jpg (archivo adjunto) o (file attached)
  cleaned = cleaned.replace(/([^\s/\\]+\.(?:jpe?g|png|webp))\s*\((?:archivo adjunto|file attached)\)/gi, (_, fname) => {
    const k = fname.trim().toLowerCase();
    if (fileMap.has(k)) found.push(k);
    return '';
  });

  // Fallback si aparece cualquier nombre de archivo que exista en el zip
  if (found.length === 0) {
    for (const key of fileMap.keys()) {
      if (line.toLowerCase().includes(key)) {
        found.push(key);
        cleaned = cleaned.replace(new RegExp(key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), '');
      }
    }
  }

  return { cleaned: cleanText(cleaned), files: found };
}

/**
 * Parsea un chat exportado de WhatsApp (.txt + mapa de archivos) agrupando
 * fotos y texto aunque el texto venga antes o después de las fotos.
 */
export async function parseWhatsAppZip(zipFile: File): Promise<ParsedPropertyDraft[]> {
  const zip = await JSZip.loadAsync(zipFile);
  const fileMap = new Map<string, File>();
  let chatText = '';

  const entries = Object.values(zip.files).filter((f) => !f.dir);
  for (const entry of entries) {
    const baseName = entry.name.split('/').pop() || entry.name;
    const lower = baseName.toLowerCase();
    if (lower.endsWith('.txt') && !chatText) {
      chatText = await entry.async('string');
    } else if (/\.(jpe?g|png|webp)$/i.test(lower)) {
      const blob = await entry.async('blob');
      const mime = lower.endsWith('.png') ? 'image/png' : lower.endsWith('.webp') ? 'image/webp' : 'image/jpeg';
      fileMap.set(lower, new File([blob], baseName, { type: mime }));
    }
  }

  return parseWhatsAppTextAndFiles(chatText, fileMap);
}

export function parseWhatsAppTextAndFiles(chatText: string, fileMap: Map<string, File>): ParsedPropertyDraft[] {
  const lines = chatText.split(/\r?\n/);
  const messages: RawChatMsg[] = [];

  // Android: 11/12/2026, 14:22 - Horacio: ...
  // iOS:     [11/12/2026, 14:22:10] Horacio: ...
  const msgRegex = /^\[?(\d{1,2}[/-]\d{1,2}[/-]\d{2,4}),?\s+(\d{1,2}:\d{2}(?::\d{2})?(?:\s*[ap]\.?\s*m\.?)?)\]?\s*(?:-|\])?\s*([^:]+):\s*(.*)$/i;

  for (const rawLine of lines) {
    const line = rawLine.replace(/[\u200e\u200f]/g, '');
    const m = line.match(msgRegex);
    if (m) {
      const [, dStr, tStr, sender, body] = m;
      // Ignorar mensajes de sistema de WhatsApp
      if (/cifrados de extremo a extremo|end-to-end encrypted/i.test(body)) continue;
      const { cleaned, files } = extractAttachmentsFromLine(body, fileMap);
      messages.push({
        timestampMs: parseDateMs(dStr, tStr),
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

  // Agrupamiento bidireccional inteligente (Texto->Fotos o Fotos->Texto en ventana de 5 min)
  interface Cluster {
    sender: string;
    lastTs: number;
    texts: string[];
    files: string[];
  }
  const clusters: Cluster[] = [];
  const WINDOW_MS = 5 * 60 * 1000;

  for (const msg of messages) {
    if (!msg.text && msg.attachments.length === 0) continue;
    const prev = clusters[clusters.length - 1];
    const withinWindow = prev && prev.sender === msg.sender && Math.abs(msg.timestampMs - prev.lastTs) <= WINDOW_MS;

    if (withinWindow) {
      const prevHasText = prev.texts.length > 0;
      const prevHasFiles = prev.files.length > 0;
      const currHasText = Boolean(msg.text);
      const currHasFiles = msg.attachments.length > 0;

      // Caso 1: Venían fotos solas y ahora llega el texto (Fotos -> Texto)
      if (!prevHasText && prevHasFiles && currHasText) {
        prev.texts.push(msg.text);
        prev.files.push(...msg.attachments);
        prev.lastTs = msg.timestampMs;
        continue;
      }
      // Caso 2: Venía texto solo y ahora llegan fotos (Texto -> Fotos) o más fotos seguidas
      if (prevHasText && !prevHasFiles && currHasFiles) {
        prev.files.push(...msg.attachments);
        if (currHasText) prev.texts.push(msg.text);
        prev.lastTs = msg.timestampMs;
        continue;
      }
      // Caso 3: Ráfaga de fotos consecutivas del mismo grupo
      if (!currHasText && currHasFiles && prevHasFiles) {
        prev.files.push(...msg.attachments);
        prev.lastTs = msg.timestampMs;
        continue;
      }
      // Caso 4: Múltiples líneas de texto seguidas sin nuevas fotos aún
      if (currHasText && !currHasFiles && !prevHasFiles) {
        prev.texts.push(msg.text);
        prev.lastTs = msg.timestampMs;
        continue;
      }
    }

    clusters.push({
      sender: msg.sender,
      lastTs: msg.timestampMs,
      texts: msg.text ? [msg.text] : [],
      files: [...msg.attachments],
    });
  }

  // Convertir cada cluster que tenga al menos texto significativo o fotos en un borrador
  return clusters
    .filter((c) => c.files.length > 0 || c.texts.join('\n').length >= 15)
    .map((c, idx) => {
      const fullText = c.texts.join('\n').trim();
      const extracted = extractPropertyFields(fullText || `Propiedad importada ${idx + 1}`);
      const imgs = c.files
        .map((key, i) => {
          const f = fileMap.get(key);
          if (!f) return null;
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
        ...extracted,
        images: imgs,
      };
    });
}

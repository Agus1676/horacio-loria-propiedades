import { Variants } from 'framer-motion';

export const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 28 },
  show: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.9, ease: EASE, delay: i * 0.08 },
  }),
};

export const maskLine: Variants = {
  hidden: { y: '110%' },
  show: (i: number = 0) => ({
    y: 0,
    transition: { duration: 1.1, ease: EASE, delay: 0.15 + i * 0.12 },
  }),
};

export const formatRate = (price: number | null, currency: string, consult: boolean) => {
  if (consult || !price) return 'CONSULTAR';
  return `${currency} ${new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 }).format(price)}`;
};

export const guestsFromDisposition = (disposition: string | null, rooms: number | null): number => {
  const m = disposition?.match(/(\d+)\s*hu[eé]spedes/i);
  if (m) return parseInt(m[1], 10);
  return Math.max(2, (rooms || 1) * 2);
};

export const parseAmenities = (raw: string): string[] => {
  try {
    const v = JSON.parse(raw || '[]');
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
};

export const buildWaLink = (number: string | undefined, text: string) =>
  `https://wa.me/${number || '5492262614161'}?text=${encodeURIComponent(text)}`;

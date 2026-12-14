import { useEffect, useState } from 'react';
import { propertiesApi } from '../services/api';
import { Property } from '../types';
import { guestsFromDisposition, parseAmenities } from './motion';
import { StayFilter } from '../context/StayContext';

export const useStays = () => {
  const [stays, setStays] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    propertiesApi
      .getAll({ limit: 100 })
      .then((r) => {
        const sorted = [...(r.properties || [])].sort((a, b) => {
          return (a.refCode || '').localeCompare(b.refCode || '', 'es', { numeric: true });
        });
        setStays(sorted);
      })
      .catch((e) => console.error('Error al cargar propiedades:', e))
      .finally(() => setLoading(false));
  }, []);
  return { stays, loading };
};

export const maxGuests = (p: Property) => guestsFromDisposition(p.disposition, p.rooms);

const hasAmenity = (p: Property, re: RegExp) => parseAmenities(p.amenities).some((a) => re.test(a));

export interface Collection {
  id: string;
  title: string;
  kicker: string;
  image: string;
  match: (p: Property) => boolean;
}

export const COLLECTIONS: Collection[] = [
  {
    id: 'mar',
    title: 'Frente al Mar',
    kicker: 'Vista y playa',
    image: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1400&q=80',
    match: (p) =>
      p.operation === 'TEMPORARIO' &&
      (/frente al mar|a \d+ ?m del mar|cuadra/i.test(p.disposition || '') ||
        hasAmenity(p, /vista .*mar|frente al mar|cuadra de la playa/i)),
  },
  {
    id: 'parque',
    title: 'Casas con Parque y Parrilla',
    kicker: 'Para compartir',
    image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1400&q=80',
    match: (p) => p.propertyType !== 'DEPARTAMENTO' && p.propertyType !== 'LOTE' && hasAmenity(p, /parrilla|quincho|parque|jard/i),
  },
  {
    id: 'deptos',
    title: 'Departamentos Modernos',
    kicker: 'Ciudad y costa',
    image: 'https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=1400&q=80',
    match: (p) => p.propertyType === 'DEPARTAMENTO',
  },
  {
    id: 'ventas',
    title: 'Lotes y Casas en Venta',
    kicker: 'Inversión en Necochea',
    image: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1400&q=80',
    match: (p) => p.operation === 'VENTA',
  },
];

export const FILTERS: { id: StayFilter; label: string }[] = [
  { id: 'ALL', label: 'Todas' },
  { id: 'TEMPORARIO', label: 'Temporales' },
  { id: 'VENTA', label: 'En Venta' },
  { id: 'UP_TO_4', label: 'Hasta 4 pers.' },
  { id: 'FAMILY_5', label: 'Familias 5+' },
  { id: 'PARKING', label: 'Con cochera' },
  { id: 'PET', label: 'Pet friendly' },
];

export const applyFilters = (
  stays: Property[],
  o: { filter: StayFilter; collection: string; guests: string; zone: string; type: string; fixedOperation?: 'VENTA' | 'TEMPORARIO' }
): Property[] => {
  const col = COLLECTIONS.find((c) => c.id === o.collection);
  const wanted = o.guests === '8+' ? 8 : parseInt(o.guests, 10) || 0;
  return stays.filter((p) => {
    if (o.fixedOperation && p.operation !== o.fixedOperation) return false;
    if (col && !col.match(p)) return false;
    if (o.zone && p.zone !== o.zone) return false;
    if (o.type && p.propertyType !== o.type) return false;
    if (wanted && o.fixedOperation !== 'VENTA' && o.filter !== 'VENTA' && p.operation === 'TEMPORARIO' && maxGuests(p) < wanted) {
      return false;
    }
    const g = maxGuests(p);
    switch (o.filter) {
      case 'TEMPORARIO': return p.operation === 'TEMPORARIO';
      case 'VENTA': return p.operation === 'VENTA';
      case 'UP_TO_4': return p.operation === 'TEMPORARIO' && g <= 4;
      case 'FAMILY_5': return p.operation === 'TEMPORARIO' && g >= 5;
      case 'PARKING': return !!p.garages;
      case 'PET': return hasAmenity(p, /mascota|pet/i);
      default: return true;
    }
  });
};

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
          if (a.featured !== b.featured) return a.featured ? -1 : 1;
          return (a.refCode || '').localeCompare(b.refCode || '', 'es', { numeric: true });
        });
        setStays(sorted);
      })
      .catch((e) => console.error('Error al cargar estadías:', e))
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
    match: (p) => /frente al mar|a \d+ ?m del mar|cuadra/i.test(p.disposition || '') || hasAmenity(p, /vista .*mar|frente al mar|cuadra de la playa/i),
  },
  {
    id: 'parque',
    title: 'Casas con Parque y Parrilla',
    kicker: 'Para compartir',
    image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1400&q=80',
    match: (p) => p.propertyType !== 'DEPARTAMENTO' && hasAmenity(p, /parrilla|quincho|parque|jard/i),
  },
  {
    id: 'deptos',
    title: 'Departamentos Modernos',
    kicker: 'Ciudad y costa',
    image: 'https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=1400&q=80',
    match: (p) => p.propertyType === 'DEPARTAMENTO',
  },
  {
    id: 'pet',
    title: 'Acepta Mascotas',
    kicker: 'Pet friendly',
    image: 'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=1400&q=80',
    match: (p) => hasAmenity(p, /mascota|pet/i),
  },
];

export const FILTERS: { id: StayFilter; label: string }[] = [
  { id: 'ALL', label: 'Todas' },
  { id: 'UP_TO_4', label: 'Hasta 4 pers.' },
  { id: 'FAMILY_5', label: 'Familias 5+' },
  { id: 'PARKING', label: 'Con cochera' },
  { id: 'PET', label: 'Pet friendly' },
];

export const applyFilters = (
  stays: Property[],
  o: { filter: StayFilter; collection: string; guests: string; zone: string; type: string }
): Property[] => {
  const col = COLLECTIONS.find((c) => c.id === o.collection);
  const wanted = o.guests === '8+' ? 8 : parseInt(o.guests, 10) || 0;
  return stays.filter((p) => {
    if (col && !col.match(p)) return false;
    if (o.zone && p.zone !== o.zone) return false;
    if (o.type && p.propertyType !== o.type) return false;
    if (wanted && maxGuests(p) < wanted) return false;
    const g = maxGuests(p);
    switch (o.filter) {
      case 'UP_TO_4': return g <= 4;
      case 'FAMILY_5': return g >= 5;
      case 'PARKING': return !!p.garages;
      case 'PET': return hasAmenity(p, /mascota|pet/i);
      default: return true;
    }
  });
};

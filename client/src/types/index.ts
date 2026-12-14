export interface PropertyImage {
  id: string;
  propertyId: string;
  url: string;
  isMain: boolean;
  order: number;
}

export interface PropertyVideo {
  id: string;
  propertyId: string;
  url: string;
  title?: string | null;
  order: number;
}

export interface PropertyBooking {
  id: string;
  propertyId: string;
  startDate: string;
  endDate: string;
  guestName?: string | null;
  notes?: string | null;
  status: string;
  createdAt?: string;
}

export interface Property {
  id: string;
  slug: string;
  title: string;
  description: string;
  operation: 'VENTA' | 'ALQUILER' | 'TEMPORARIO';
  propertyType: 'CASA' | 'DEPARTAMENTO' | 'LOTE' | 'LOCAL' | 'CHALET' | 'OFICINA' | 'CAMPO';
  price: number | null;
  currency: 'USD' | 'ARS';
  consultPrice: boolean;
  expenses: number | null;
  address: string;
  zone: string;
  city: string;
  state: string;
  latitude: number | null;
  longitude: number | null;
  totalSurface: number | null;
  coveredSurface: number | null;
  rooms: number | null;
  bedrooms: number | null;
  bathrooms: number | null;
  garages: number | null;
  age: number | null;
  disposition: string | null;
  floor: string | null;
  status: 'DISPONIBLE' | 'RESERVADO' | 'VENDIDO' | 'PAUSADO';
  featured: boolean;
  refCode: string;
  amenities: string; // JSON string array
  createdAt: string;
  updatedAt: string;
  images: PropertyImage[];
  videos?: PropertyVideo[];
  bookings?: PropertyBooking[];
}

export interface Inquiry {
  id: string;
  propertyId: string | null;
  property?: {
    id: string;
    title: string;
    refCode: string;
    slug: string;
    price?: number | null;
    currency?: string;
  } | null;
  name: string;
  email: string;
  phone: string;
  message: string;
  status: 'NUEVA' | 'CONTACTADA' | 'ARCHIVADA';
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ValuationRequest {
  id: string;
  name: string;
  email: string;
  phone: string;
  propertyType: string;
  address: string;
  zone?: string | null;
  desiredOperation: string;
  approxSurface?: number | null;
  rooms?: number | null;
  comments?: string | null;
  status: 'PENDIENTE' | 'CONTACTADA' | 'ARCHIVADA';
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AboutMetric {
  label: string;
  value: string;
}

export interface SiteConfig {
  id: string;
  name: string;
  subtitle: string;
  logoUrl: string | null;
  heroImage: string | null;
  heroTitle: string;
  heroSubtitle: string;
  aboutPhoto: string | null;
  aboutTitle: string;
  aboutText: string;
  aboutMetrics: string; // JSON string of AboutMetric[]
  valuationCtaTitle: string;
  valuationCtaText: string;
  matricula: string;
  whatsappNumber: string;
  whatsappLinkNumber: string;
  phone: string;
  email: string;
  address: string;
  hours: string;
  instagram: string;
  facebook: string;
  googleMapsUrl: string;
  updatedAt: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: string;
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

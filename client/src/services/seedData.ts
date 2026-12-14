import { Property, SiteConfig, Inquiry, ValuationRequest } from '../types';
import catalogData from './catalogData.json';

export const SEED_PROPERTIES: Property[] = catalogData as unknown as Property[];

export const SEED_SITE_CONFIG: SiteConfig = {
  id: 'default',
  name: 'HORACIO LORIA',
  subtitle: 'Alquileres Temporales',
  logoUrl: null,
  heroImage: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1920&q=80',
  heroTitle: 'Alquileres Temporales en Necochea y Quequén',
  heroSubtitle: 'Departamentos frente al mar, chalets junto al Parque Miguel Lillo y casas equipadas para disfrutar tus vacaciones con respaldo local.',
  aboutPhoto: '/images/oficina-frente.jpg',
  aboutTitle: 'Respaldo, Confianza y Atención Directa en cada Estadía',
  aboutText: 'En Horacio Loria Propiedades nos especializamos en alquileres temporales en Necochea y Quequén durante la temporada de verano, fines de semana largos y escapadas todo el año.\n\nCada departamento, casa y chalet de nuestra cartera es verificado personalmente para garantizar equipamiento real, ubicación exacta y transparencia en la reserva, con oficina física y atención directa durante toda tu estadía.',
  aboutMetrics: JSON.stringify([
    { label: 'Años en Necochea', value: '+25' },
    { label: 'Estadías Gestionadas', value: '+3.500' },
    { label: 'Propiedades Verificadas', value: '100%' },
    { label: 'Cobertura', value: 'Necochea & Quequén' },
  ]),
  valuationCtaTitle: '¿Tenés una casa o departamento para alquilar en temporada?',
  valuationCtaText: 'Sumá tu propiedad a nuestra cartera de alquileres temporales. Nos encargamos de la difusión, reserva segura, entrega de llaves y cuidado integral del inmueble.',
  matricula: 'Matrícula N° 371 · Provincia de Buenos Aires',
  whatsappNumber: '2262 61-4161',
  whatsappLinkNumber: '5492262614161',
  phone: '(02262) 42-5588',
  email: 'naloria400@gmail.com',
  address: 'Calle 4 N° 3943, Necochea, Provincia de Buenos Aires',
  hours: 'De 9:00 a 16:00 hs',
  instagram: 'https://instagram.com/horacioloriapropiedades',
  facebook: 'https://facebook.com/horacioloriapropiedades',
  googleMapsUrl: 'https://maps.google.com/?q=Calle+4+3943+Necochea',
  updatedAt: new Date().toISOString(),
};

export const SEED_INQUIRIES: Inquiry[] = [
  {
    id: 'inq-1',
    propertyId: SEED_PROPERTIES[0]?.id || null,
    property: SEED_PROPERTIES[0]
      ? {
          id: SEED_PROPERTIES[0].id,
          title: SEED_PROPERTIES[0].title,
          refCode: SEED_PROPERTIES[0].refCode,
          slug: SEED_PROPERTIES[0].slug,
          price: SEED_PROPERTIES[0].price,
          currency: SEED_PROPERTIES[0].currency,
        }
      : undefined,
    name: 'Martín Echeverría',
    email: 'martin.echeverria@gmail.com',
    phone: '11 5421-8890',
    message: 'Hola, consulto disponibilidad y tarifa para la primera quincena de enero.',
    status: 'NUEVA',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export const SEED_VALUATIONS: ValuationRequest[] = [
  {
    id: 'val-1',
    name: 'Carlos Alberto Ruiz',
    email: 'carlos.ruiz@yahoo.com.ar',
    phone: '2262 49-1122',
    propertyType: 'DEPARTAMENTO',
    address: 'Calle 6 N° 4110',
    zone: 'Villa Balnearia',
    desiredOperation: 'Alquiler Temporal',
    approxSurface: 65,
    rooms: 3,
    comments: 'Tengo un departamento 3 ambientes con cochera a 2 cuadras de la playa y quiero sumarlo a la inmobiliaria para alquilar en temporada.',
    status: 'PENDIENTE',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

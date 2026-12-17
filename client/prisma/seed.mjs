import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('--- Seeding Neon PostgreSQL for Horacio Loria Propiedades ---');

  const hashedPassword = await bcrypt.hash('HoracioLoria2026', 10);
  await prisma.user.upsert({
    where: { email: 'admin@horacioloria.com.ar' },
    update: { password: hashedPassword, name: 'Horacio Loria', role: 'ADMIN' },
    create: {
      email: 'admin@horacioloria.com.ar',
      password: hashedPassword,
      name: 'Horacio Loria',
      role: 'ADMIN',
    },
  });
  console.log('✓ Admin user ready');

  await prisma.siteConfig.upsert({
    where: { id: 'default' },
    update: {},
    create: {
      id: 'default',
      name: 'HORACIO LORIA',
      subtitle: 'Alquileres Temporales',
      logoUrl: null,
      heroImage: '/images/hero-house.webp',
      heroTitle: 'Alquileres Temporales en Necochea y Quequén',
      heroSubtitle:
        'Departamentos frente al mar, chalets junto al Parque Miguel Lillo y casas equipadas para disfrutar tus vacaciones con respaldo local.',
      aboutPhoto: '/images/oficina-frente.jpg',
      aboutTitle: 'Respaldo, Confianza y Atención Directa en cada Estadía',
      aboutText:
        'En Horacio Loria Propiedades nos especializamos en alquileres temporales en Necochea y Quequén durante la temporada de verano, fines de semana largos y escapadas todo el año.\n\nCada departamento, casa y chalet de nuestra cartera es verificado personalmente para garantizar equipamiento real, ubicación exacta y transparencia en la reserva, con oficina física y atención directa durante toda tu estadía.',
      aboutMetrics: JSON.stringify([
        { label: 'Años en Necochea', value: '+25' },
        { label: 'Estadías Gestionadas', value: '+3.500' },
        { label: 'Propiedades Verificadas', value: '100%' },
        { label: 'Cobertura', value: 'Necochea & Quequén' },
      ]),
      valuationCtaTitle: '¿Tenés una casa o departamento para alquilar en temporada?',
      valuationCtaText:
        'Sumá tu propiedad a nuestra cartera de alquileres temporales. Nos encargamos de la difusión, reserva segura, entrega de llaves y cuidado integral del inmueble.',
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
    },
  });
  console.log('✓ SiteConfig ready');

  const catalogPath = path.resolve(process.cwd(), 'src', 'services', 'catalogData.json');
  const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf-8'));

  await prisma.propertyBooking.deleteMany();
  await prisma.propertyVideo.deleteMany();
  await prisma.propertyImage.deleteMany();
  await prisma.property.deleteMany();

  for (const item of catalog) {
    await prisma.property.create({
      data: {
        slug: item.slug,
        title: item.title,
        description: item.description,
        operation: item.operation,
        propertyType: item.propertyType,
        price: item.price,
        currency: item.currency || 'ARS',
        consultPrice: Boolean(item.consultPrice),
        expenses: item.expenses ?? null,
        address: item.address,
        zone: item.zone,
        city: item.city || 'Necochea',
        state: item.state || 'Buenos Aires',
        totalSurface: item.totalSurface ?? null,
        coveredSurface: item.coveredSurface ?? null,
        rooms: item.rooms ?? null,
        bedrooms: item.bedrooms ?? null,
        bathrooms: item.bathrooms ?? null,
        garages: item.garages ?? null,
        age: item.age ?? null,
        disposition: item.disposition ?? null,
        floor: item.floor ?? null,
        status: item.status || 'DISPONIBLE',
        featured: Boolean(item.featured),
        refCode: item.refCode,
        amenities: item.amenities || '[]',
        images: {
          create: (item.images || []).map((img, idx) => ({
            url: img.url,
            isMain: Boolean(img.isMain ?? idx === 0),
            order: img.order ?? idx,
          })),
        },
        videos: {
          create: (item.videos || []).map((vid, idx) => ({
            url: vid.url,
            title: vid.title || null,
            order: vid.order ?? idx,
          })),
        },
      },
    });
  }

  console.log(`✓ ${catalog.length} properties seeded into PostgreSQL!`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('--- Iniciando Seed de Horacio Loria Propiedades ---');

  // 1. Limpieza opcional de tablas
  await prisma.inquiry.deleteMany();
  await prisma.valuationRequest.deleteMany();
  await prisma.propertyImage.deleteMany();
  await prisma.property.deleteMany();
  await prisma.user.deleteMany();
  await prisma.siteConfig.deleteMany();

  // 2. Crear Usuario Administrador
  const hashedPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.create({
    data: {
      email: 'admin@horacioloria.com.ar',
      password: hashedPassword,
      name: 'Horacio Loria',
      role: 'ADMIN',
    },
  });
  console.log('✓ Usuario Admin creado:', admin.email);

  // 3. Crear Configuración Inicial del Sitio (SiteConfig)
  const siteConfig = await prisma.siteConfig.create({
    data: {
      id: 'default',
      name: 'HORACIO LORIA',
      subtitle: 'Propiedades',
      logoUrl: null, // Dinámico tipográfico por defecto hasta que se suba archivo
      heroImage: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1920&q=80',
      heroTitle: 'Bienes Raíces de Distinción en Necochea y Costa Atlántica',
      heroSubtitle: 'Asesoramiento inmobiliario integral con visión arquitectónica, transparencia y dedicación absoluta.',
      aboutPhoto: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1200&q=80',
      aboutTitle: 'Trayectoria, Rigor Profesional y Compromiso',
      aboutText: 'Con más de 25 años de vocación continua en el desarrollo urbano y el patrimonio inmobiliario de Necochea y Quequén, Horacio Loria Propiedades brinda un servicio exclusivo para la compra, venta, alquiler y tasación de residencias de categoría, departamentos frente al mar y fracciones de inversión estratégica.',
      aboutMetrics: JSON.stringify([
        { label: 'Años de Trayectoria', value: '+25' },
        { label: 'Propiedades Gestionadas', value: '+1.400' },
        { label: 'Clientes Satisfechos', value: '99%' },
        { label: 'Zonas de Cobertura', value: 'Necochea & Quequén' },
      ]),
      valuationCtaTitle: '¿Desea conocer el valor real de mercado de su propiedad?',
      valuationCtaText: 'Realizamos tasaciones profesionales analíticas con base en el mercado actual, garantizando absoluta confidencialidad y la mejor estrategia comercial.',
      matricula: 'T° III F° 142 Col. Martilleros y Corredores Públicos de Necochea',
      whatsappNumber: '2262 61-4161',
      whatsappLinkNumber: '5492262614161',
      phone: '(02262) 42-5588',
      email: 'contacto@horacioloriapropiedades.com.ar',
      address: 'Calle 4 N° 3943, Necochea, Provincia de Buenos Aires',
      hours: 'De 9:00 a 16:00 hs',
      instagram: 'https://instagram.com/horacioloriapropiedades',
      facebook: 'https://facebook.com/horacioloriapropiedades',
      googleMapsUrl: 'https://maps.google.com/?q=Calle+4+3943+Necochea',
    },
  });
  console.log('✓ Configuración del sitio inicializada:', siteConfig.name);

  // 4. Crear 8 Propiedades Realistas de Necochea
  const propertiesData = [
    {
      title: 'Exclusivo Semipiso con Vista Panorámica al Mar y Cochera',
      slug: 'semipiso-frente-al-mar-villa-balnearia',
      refCode: 'HL-101',
      operation: 'VENTA',
      propertyType: 'DEPARTAMENTO',
      price: 185000,
      currency: 'USD',
      consultPrice: false,
      expenses: 42000,
      address: 'Av. 2 N° 3820 e/ 77 y 79',
      zone: 'Villa Balnearia',
      city: 'Necochea',
      state: 'Buenos Aires',
      latitude: -38.5833,
      longitude: -58.7056,
      totalSurface: 118,
      coveredSurface: 104,
      rooms: 3,
      bedrooms: 2,
      bathrooms: 2,
      garages: 1,
      age: 4,
      disposition: 'Frente',
      floor: 'Piso 7',
      status: 'DISPONIBLE',
      featured: true,
      description: 'Magnífico semipiso de categoría ubicado en la mejor zona de la costanera de Necochea. Cuenta con palier semiprivado, amplio living-comedor con ventanales de doble vidriado hermético (DVH) de piso a techo y salida a gran balcón terraza con parrilla propia e inigualable vista al océano. Cocina integrada con isla de cuarzo y amoblamiento de diseño. Dos dormitorios en suite, el principal con hidromasaje y vestidor. Calefacción por losa radiante individual. Cochera cubierta y baulera privada en subsuelo.',
      amenities: JSON.stringify([
        'Vista al mar',
        'Balcón terraza con parrilla',
        'Cochera cubierta',
        'Calefacción por losa radiante',
        'Doble Vidriado Hermético (DVH)',
        'Seguridad y cámaras 24hs',
        'Baulera individual',
        'Apto crédito',
      ]),
      images: [
        { url: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80', isMain: true, order: 0 },
        { url: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80', isMain: false, order: 1 },
        { url: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80', isMain: false, order: 2 },
        { url: 'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1200&q=80', isMain: false, order: 3 },
      ],
    },
    {
      title: 'Residencia de Arquitectura Minimalista Inmersa en el Bosque',
      slug: 'residencia-minimalista-parque-miguel-lillo',
      refCode: 'HL-102',
      operation: 'VENTA',
      propertyType: 'CASA',
      price: 265000,
      currency: 'USD',
      consultPrice: false,
      expenses: 0,
      address: 'Calle 10 N° 5840 e/ 117 y 119',
      zone: 'Parque Miguel Lillo',
      city: 'Necochea',
      state: 'Buenos Aires',
      latitude: -38.5912,
      longitude: -58.7185,
      totalSurface: 850,
      coveredSurface: 310,
      rooms: 5,
      bedrooms: 3,
      bathrooms: 3,
      garages: 2,
      age: 2,
      disposition: 'Frente',
      floor: '2 Plantas',
      status: 'DISPONIBLE',
      featured: true,
      description: 'Obra arquitectónica contemporánea construida en hormigón visto, amplios planos vidriados y detalles en madera noble. Implantada en un lote privilegiado de 850 m² con pinos añejos lindero al Parque Miguel Lillo y a minutos del mar. Living en doble altura con hogar a leña integrado a galería exterior, piscina climatizada con solarium deck, cocina gourmet con mesadas de Silestone y comedor diario. En planta alta: suite máster con terraza privada, vestidor doble y baño compartimentado. Dos dormitorios adicionales en semisuite.',
      amenities: JSON.stringify([
        'Piscina climatizada',
        'Gran parque arbolado',
        'Galería con parrilla techada',
        'Hogar a leña de diseño',
        'Cochera doble cubierta',
        'Riego por aspersión automatizado',
        'Calefacción central',
        'Apto crédito',
      ]),
      images: [
        { url: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80', isMain: true, order: 0 },
        { url: 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1200&q=80', isMain: false, order: 1 },
        { url: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80', isMain: false, order: 2 },
        { url: 'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1200&q=80', isMain: false, order: 3 },
      ],
    },
    {
      title: 'Chalet Tradicional sobre la Barranca de Quequén con Vista Franca al Mar',
      slug: 'chalet-estilo-barranca-quequen',
      refCode: 'HL-103',
      operation: 'VENTA',
      propertyType: 'CHALET',
      price: 215000,
      currency: 'USD',
      consultPrice: false,
      expenses: 0,
      address: 'Av. 502 N° 1240',
      zone: 'Quequén',
      city: 'Necochea',
      state: 'Buenos Aires',
      latitude: -38.5678,
      longitude: -58.6942,
      totalSurface: 620,
      coveredSurface: 215,
      rooms: 4,
      bedrooms: 3,
      bathrooms: 2,
      garages: 2,
      age: 12,
      disposition: 'Frente',
      floor: 'Planta Principal',
      status: 'DISPONIBLE',
      featured: true,
      description: 'Chalet de sólida edificación con piedra de la zona, techos de tejas francesas y aberturas en cedro macizo. Ubicado sobre la icónica costanera de Quequén frente a la rompiente de olas. Espacioso estar con chimenea de piedra natural, ventanales panorámicos hacia el mar, cocina comedor totalmente equipada, 3 dormitorios luminosos con placares empotrados y 2 baños completos. Quincho independiente cerrado con asador criollo y parque escalonado hacia la barranca.',
      amenities: JSON.stringify([
        'Primera línea de mar',
        'Quincho cerrado con parrilla',
        'Chimenea a leña tradicional',
        'Parque con declive panorámico',
        'Cochera cerrada para 2 vehículos',
        'Lavadero y depósito',
      ]),
      images: [
        { url: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80', isMain: true, order: 0 },
        { url: 'https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=1200&q=80', isMain: false, order: 1 },
        { url: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80', isMain: false, order: 2 },
      ],
    },
    {
      title: 'Departamento 3 Ambientes Reciclado a Nuevo en Centro Cívico',
      slug: 'departamento-moderno-centro-necochea',
      refCode: 'HL-104',
      operation: 'VENTA',
      propertyType: 'DEPARTAMENTO',
      price: 76000,
      currency: 'USD',
      consultPrice: false,
      expenses: 28000,
      address: 'Calle 62 N° 2930 e/ 59 y 61',
      zone: 'Centro',
      city: 'Necochea',
      state: 'Buenos Aires',
      latitude: -38.5543,
      longitude: -58.7392,
      totalSurface: 74,
      coveredSurface: 68,
      rooms: 3,
      bedrooms: 2,
      bathrooms: 1,
      garages: 0,
      age: 1,
      disposition: 'Frente',
      floor: 'Piso 3',
      status: 'DISPONIBLE',
      featured: true,
      description: 'Excelente unidad totalmente reciclada con materiales de primera línea en pleno centro comercial y financiero de Necochea. Amplio living-comedor con piso flotante de alta resistencia y balcón a la calle muy soleado. Cocina independiente con alacenas a medida y lavadero anexo. Dos confortables dormitorios con interiores de placard nuevos y baño completo con sanitarios suspendidos y griferías de cierre cerámico. Apto crédito hipotecario.',
      amenities: JSON.stringify([
        'Reciclado a nuevo',
        'Balcón a la calle',
        'Apto crédito bancario',
        'Lavadero separado',
        'Bajas expensas',
        'Excelente orientación solar',
      ]),
      images: [
        { url: 'https://images.unsplash.com/photo-1502005229762-ee152da74e72?auto=format&fit=crop&w=1200&q=80', isMain: true, order: 0 },
        { url: 'https://images.unsplash.com/photo-1556912172-45b7abe8b7e1?auto=format&fit=crop&w=1200&q=80', isMain: false, order: 1 },
        { url: 'https://images.unsplash.com/photo-1507089947368-19c1da9775ae?auto=format&fit=crop&w=1200&q=80', isMain: false, order: 2 },
      ],
    },
    {
      title: 'Casa Familiar con Gran Jardín y Quincho Cubierto en Barrio Norte',
      slug: 'casa-familiar-parque-quincho-barrio-norte',
      refCode: 'HL-105',
      operation: 'VENTA',
      propertyType: 'CASA',
      price: 138000,
      currency: 'USD',
      consultPrice: false,
      expenses: 0,
      address: 'Calle 49 N° 3650 e/ 72 y 74',
      zone: 'Barrio Norte',
      city: 'Necochea',
      state: 'Buenos Aires',
      latitude: -38.5489,
      longitude: -58.7455,
      totalSurface: 460,
      coveredSurface: 185,
      rooms: 4,
      bedrooms: 3,
      bathrooms: 2,
      garages: 2,
      age: 8,
      disposition: 'Frente',
      floor: 'Planta Baja',
      status: 'DISPONIBLE',
      featured: false,
      description: 'Propiedad ideal para familia permanente en tranquila zona residencial. Distribución en una sola planta: hall de ingreso, living comedor, cocina equipada con desayunador, tres dormitorios con vista al jardín, dos baños completos. Fondo libre con césped, arboleda, quincho completo cerrado de 40 m² con parrilla y baño propio. Portón levadizo automatizado y alarma perimetral.',
      amenities: JSON.stringify([
        'Gran jardín parquizado',
        'Quincho completo con baño',
        'Portón automatizado',
        'Alarma instalada',
        'Apto crédito',
        'Cochera techada pasante',
      ]),
      images: [
        { url: 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1200&q=80', isMain: true, order: 0 },
        { url: 'https://images.unsplash.com/photo-1600585152220-90363fe7e115?auto=format&fit=crop&w=1200&q=80', isMain: false, order: 1 },
      ],
    },
    {
      title: 'Departamento 2 Ambientes a 150m del Mar en Plena Villa Balnearia',
      slug: 'departamento-dos-ambientes-villa-balnearia',
      refCode: 'HL-106',
      operation: 'VENTA',
      propertyType: 'DEPARTAMENTO',
      price: 52000,
      currency: 'USD',
      consultPrice: false,
      expenses: 19500,
      address: 'Calle 4 N° 4120 e/ 83 y 85',
      zone: 'Villa Balnearia',
      city: 'Necochea',
      state: 'Buenos Aires',
      latitude: -38.5815,
      longitude: -58.7088,
      totalSurface: 46,
      coveredSurface: 42,
      rooms: 2,
      bedrooms: 1,
      bathrooms: 1,
      garages: 0,
      age: 15,
      disposition: 'Lateral',
      floor: 'Piso 2',
      status: 'DISPONIBLE',
      featured: false,
      description: 'Excelente oportunidad de inversión para renta de verano o escapadas de fin de semana. A solo pasos de la peatonal y de las mejores playas de Necochea. Consta de estar comedor con ventilación natural, cocina sectorizada con gas natural instalado, dormitorio con placard empotrado y baño completo. Edificio con ascensor y encargado permanente.',
      amenities: JSON.stringify([
        'Cercanía al mar (150m)',
        'Gas natural instalado',
        'Edificio con ascensor',
        'Bajas expensas',
        'Ideal renta turística',
      ]),
      images: [
        { url: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80', isMain: true, order: 0 },
        { url: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80', isMain: false, order: 1 },
      ],
    },
    {
      title: 'Fracción Exclusiva de 800 m² en Bahía de los Vientos',
      slug: 'lote-exclusivo-bahia-de-los-vientos-quequen',
      refCode: 'HL-107',
      operation: 'VENTA',
      propertyType: 'LOTE',
      price: 43000,
      currency: 'USD',
      consultPrice: false,
      expenses: 0,
      address: 'Calle 541 y Costanera',
      zone: 'Quequén',
      city: 'Necochea',
      state: 'Buenos Aires',
      latitude: -38.5631,
      longitude: -58.6824,
      totalSurface: 800,
      coveredSurface: 0,
      rooms: 0,
      bedrooms: 0,
      bathrooms: 0,
      garages: 0,
      age: 0,
      disposition: 'Frente',
      floor: 'Loteo Abierto',
      status: 'DISPONIBLE',
      featured: true,
      description: 'Lote de terreno de 20 metros de frente por 40 metros de fondo, ubicado en la prestigiosa zona de Bahía de los Vientos en Quequén. Terreno alto, nivelado, con servicios en la puerta y excelente entorno residencial de casas contemporáneas. Listo para escriturar y comenzar proyecto residencial o turístico.',
      amenities: JSON.stringify([
        'Superficie de 800 m²',
        'A 200m del océano',
        'Escrituración inmediata',
        'Entorno residencial consolidado',
        'Excelente orientación solar',
      ]),
      images: [
        { url: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80', isMain: true, order: 0 },
        { url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80', isMain: false, order: 1 },
      ],
    },
    {
      title: 'Local Comercial Doble Vidriera sobre Peatonal 83',
      slug: 'local-comercial-peatonal-83-necochea',
      refCode: 'HL-108',
      operation: 'ALQUILER',
      propertyType: 'LOCAL',
      price: 450000,
      currency: 'ARS',
      consultPrice: false,
      expenses: 18000,
      address: 'Calle 83 N° 240 e/ 4 y 6',
      zone: 'Villa Balnearia',
      city: 'Necochea',
      state: 'Buenos Aires',
      latitude: -38.5801,
      longitude: -58.7102,
      totalSurface: 88,
      coveredSurface: 88,
      rooms: 2,
      bedrooms: 0,
      bathrooms: 2,
      garages: 0,
      age: 6,
      disposition: 'Frente',
      floor: 'Planta Baja',
      status: 'DISPONIBLE',
      featured: true,
      description: 'Inmejorable ubicación comercial en el corazón peatonal de la Villa Balnearia de Necochea. Local a la calle con doble vidriera de seguridad blindex, salón de atención al público de 65 m², depósito privado, kitchenette y dos baños. Instalación eléctrica trifásica, cortina metálica microperforada automática y luminarias embutidas LED.',
      amenities: JSON.stringify([
        'Doble vidriera comercial',
        'Persiana metálica motorizada',
        'Electricidad trifásica',
        'Depósito y kitchenette',
        'Dos baños',
        'Máxima circulación peatonal',
      ]),
      images: [
        { url: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80', isMain: true, order: 0 },
        { url: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80', isMain: false, order: 1 },
      ],
    },
  ];

  for (const prop of propertiesData) {
    const { images, ...data } = prop;
    const createdProperty = await prisma.property.create({
      data: {
        ...data,
        images: {
          create: images,
        },
      },
    });
    console.log(`✓ Propiedad creada: [${createdProperty.refCode}] ${createdProperty.title}`);
  }

  // 5. Crear un par de consultas y tasaciones iniciales para que el admin tenga datos de prueba
  const sampleProp = await prisma.property.findFirst({ where: { refCode: 'HL-101' } });
  if (sampleProp) {
    await prisma.inquiry.create({
      data: {
        propertyId: sampleProp.id,
        name: 'Martín Etchegoyen',
        email: 'martin.etchegoyen@gmail.com',
        phone: '2262 55-8912',
        message: 'Buenas tardes Horacio, me gustaría coordinar una visita para conocer el semipiso frente al mar este sábado por la tarde. ¿Sería posible?',
        status: 'NUEVA',
      },
    });
  }

  await prisma.valuationRequest.create({
    data: {
      name: 'Sofía Álvarez',
      email: 'sofia.alvarez.necochea@hotmail.com',
      phone: '2262 48-1120',
      propertyType: 'CASA',
      address: 'Calle 71 N° 1480 e/ 30 y 32',
      zone: 'Barrio Parque',
      desiredOperation: 'Venta',
      approxSurface: 240,
      rooms: 4,
      comments: 'Chalet con parque en excelente estado, queremos saber su valor actual de mercado para ponerla en venta con ustedes.',
      status: 'PENDIENTE',
    },
  });

  console.log('✓ Consultas y tasaciones de muestra creadas.');
  console.log('--- Seed completado exitosamente ---');
}

main()
  .catch((e) => {
    console.error('Error durante el seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

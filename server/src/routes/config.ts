import { Router, Request, Response } from 'express';
import prisma from '../prisma.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();

// GET /api/config - Configuración pública del sitio
router.get('/', async (_req: Request, res: Response): Promise<void> => {
  try {
    let config = await prisma.siteConfig.findUnique({
      where: { id: 'default' },
    });

    if (!config) {
      config = await prisma.siteConfig.create({
        data: {
          id: 'default',
          name: 'HORACIO LORIA',
          subtitle: 'Propiedades',
          whatsappNumber: '2262 61-4161',
          whatsappLinkNumber: '5492262614161',
          address: 'Calle 4 N° 3943, Necochea, Provincia de Buenos Aires',
          hours: 'De 9:00 a 16:00 hs',
          email: 'contacto@horacioloriapropiedades.com.ar',
          phone: '(02262) 42-5588',
        },
      });
    }

    res.json(config);
  } catch (error) {
    console.error('Error al obtener configuración:', error);
    res.status(500).json({ error: 'Error al obtener configuración del sitio.' });
  }
});

// PUT /api/config - Actualizar configuración (Admin)
router.put('/', authenticateToken, async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      name,
      subtitle,
      logoUrl,
      heroImage,
      heroTitle,
      heroSubtitle,
      aboutPhoto,
      aboutTitle,
      aboutText,
      aboutMetrics,
      valuationCtaTitle,
      valuationCtaText,
      matricula,
      whatsappNumber,
      whatsappLinkNumber,
      phone,
      email,
      address,
      hours,
      instagram,
      facebook,
      googleMapsUrl,
    } = req.body;

    // Normalizar formato de link whatsapp si es necesario
    let cleanWaLink = whatsappLinkNumber;
    if (whatsappNumber && !cleanWaLink) {
      cleanWaLink = whatsappNumber.replace(/\D/g, '');
      if (cleanWaLink.length === 10 && !cleanWaLink.startsWith('549')) {
        cleanWaLink = '549' + cleanWaLink;
      }
    }

    const updated = await prisma.siteConfig.upsert({
      where: { id: 'default' },
      update: {
        name,
        subtitle,
        logoUrl,
        heroImage,
        heroTitle,
        heroSubtitle,
        aboutPhoto,
        aboutTitle,
        aboutText,
        aboutMetrics: typeof aboutMetrics === 'string' ? aboutMetrics : JSON.stringify(aboutMetrics || []),
        valuationCtaTitle,
        valuationCtaText,
        matricula,
        whatsappNumber,
        whatsappLinkNumber: cleanWaLink,
        phone,
        email,
        address,
        hours,
        instagram,
        facebook,
        googleMapsUrl,
      },
      create: {
        id: 'default',
        name: name || 'HORACIO LORIA',
        subtitle: subtitle || 'Propiedades',
        logoUrl,
        heroImage,
        heroTitle: heroTitle || 'Bienes Raíces de Distinción en Necochea y Costa Atlántica',
        heroSubtitle: heroSubtitle || 'Asesoramiento inmobiliario con visión arquitectónica, transparencia y dedicación absoluta.',
        aboutPhoto,
        aboutTitle: aboutTitle || 'Trayectoria, Rigor Profesional y Compromiso',
        aboutText: aboutText || 'Con una profunda vocación...',
        aboutMetrics: typeof aboutMetrics === 'string' ? aboutMetrics : JSON.stringify(aboutMetrics || []),
        valuationCtaTitle,
        valuationCtaText,
        matricula: matricula || 'T° III F° 142 Col. Martilleros Necochea',
        whatsappNumber: whatsappNumber || '2262 61-4161',
        whatsappLinkNumber: cleanWaLink || '5492262614161',
        phone: phone || '(02262) 42-5588',
        email: email || 'contacto@horacioloriapropiedades.com.ar',
        address: address || 'Calle 4 N° 3943, Necochea, Provincia de Buenos Aires',
        hours: hours || 'De 9:00 a 16:00 hs',
        instagram,
        facebook,
        googleMapsUrl,
      },
    });

    res.json(updated);
  } catch (error) {
    console.error('Error al actualizar configuración:', error);
    res.status(500).json({ error: 'Error al actualizar configuración del sitio.' });
  }
});

export default router;

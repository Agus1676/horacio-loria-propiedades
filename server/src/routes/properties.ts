import { Router, Request, Response } from 'express';
import prisma from '../prisma.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();

function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
}

// GET /api/properties - Catálogo público con filtros avanzados
router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      operation,
      propertyType,
      zone,
      minPrice,
      maxPrice,
      currency,
      bedrooms,
      bathrooms,
      garages,
      featured,
      status,
      search,
      sortBy = 'newest',
      page = '1',
      limit = '12',
    } = req.query;

    const pageNumber = Math.max(1, parseInt(page as string, 10) || 1);
    const pageSize = Math.max(1, Math.min(100, parseInt(limit as string, 10) || 12));
    const skip = (pageNumber - 1) * pageSize;

    const where: any = {};

    // Filtro por Estado (por defecto DISPONIBLE para público, salvo si se especifica otro o 'ALL')
    if (status && status !== 'ALL') {
      where.status = status as string;
    } else if (!status) {
      where.status = 'DISPONIBLE';
    }

    if (operation) {
      where.operation = (operation as string).toUpperCase();
    }

    if (propertyType) {
      where.propertyType = (propertyType as string).toUpperCase();
    }

    if (zone) {
      where.zone = {
        contains: zone as string,
      };
    }

    if (currency) {
      where.currency = currency as string;
    }

    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.gte = parseFloat(minPrice as string);
      if (maxPrice) where.price.lte = parseFloat(maxPrice as string);
    }

    if (bedrooms) {
      where.bedrooms = { gte: parseInt(bedrooms as string, 10) };
    }

    if (bathrooms) {
      where.bathrooms = { gte: parseInt(bathrooms as string, 10) };
    }

    if (garages) {
      where.garages = { gte: parseInt(garages as string, 10) };
    }

    if (featured === 'true') {
      where.featured = true;
    }

    if (search) {
      const term = (search as string).trim();
      where.OR = [
        { title: { contains: term } },
        { description: { contains: term } },
        { address: { contains: term } },
        { zone: { contains: term } },
        { refCode: { contains: term } },
      ];
    }

    // Ordenamiento
    let orderBy: any = { createdAt: 'desc' };
    if (sortBy === 'price_asc') {
      orderBy = { price: 'asc' };
    } else if (sortBy === 'price_desc') {
      orderBy = { price: 'desc' };
    } else if (sortBy === 'oldest') {
      orderBy = { createdAt: 'asc' };
    }

    const [total, properties] = await Promise.all([
      prisma.property.count({ where }),
      prisma.property.findMany({
        where,
        orderBy,
        skip,
        take: pageSize,
        include: {
          images: {
            orderBy: [{ isMain: 'desc' }, { order: 'asc' }],
          },
          videos: {
            orderBy: { order: 'asc' },
          },
          bookings: {
            orderBy: { startDate: 'asc' },
          },
        },
      }),
    ]);

    res.json({
      properties,
      pagination: {
        total,
        page: pageNumber,
        limit: pageSize,
        totalPages: Math.ceil(total / pageSize),
      },
    });
  } catch (error) {
    console.error('Error al obtener propiedades:', error);
    res.status(500).json({ error: 'Error al obtener listado de propiedades.' });
  }
});

// GET /api/properties/zones - Listado de zonas/barrios únicos
router.get('/zones', async (_req: Request, res: Response): Promise<void> => {
  try {
    const zones = await prisma.property.findMany({
      select: { zone: true },
      distinct: ['zone'],
    });
    const zoneList = zones.map((z) => z.zone).filter(Boolean).sort();
    res.json(zoneList);
  } catch (error) {
    console.error('Error al obtener zonas:', error);
    res.status(500).json({ error: 'Error al obtener zonas.' });
  }
});

// GET /api/properties/:slugOrId - Detalle de propiedad
router.get('/:slugOrId', async (req: Request, res: Response): Promise<void> => {
  try {
    const slugOrId = String(req.params.slugOrId);

    const property = await prisma.property.findFirst({
      where: {
        OR: [{ slug: slugOrId }, { id: slugOrId }],
      },
      include: {
        images: {
          orderBy: [{ isMain: 'desc' }, { order: 'asc' }],
        },
        videos: {
          orderBy: { order: 'asc' },
        },
        bookings: {
          orderBy: { startDate: 'asc' },
        },
      },
    });

    if (!property) {
      res.status(404).json({ error: 'Propiedad no encontrada.' });
      return;
    }

    res.json(property);
  } catch (error) {
    console.error('Error al obtener propiedad:', error);
    res.status(500).json({ error: 'Error al obtener detalle de la propiedad.' });
  }
});

// POST /api/properties - Crear propiedad (Admin)
router.post('/', authenticateToken, async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      title,
      description,
      operation,
      propertyType,
      price,
      currency = 'USD',
      consultPrice = false,
      expenses,
      address,
      zone,
      city = 'Necochea',
      state = 'Buenos Aires',
      latitude,
      longitude,
      totalSurface,
      coveredSurface,
      rooms,
      bedrooms,
      bathrooms,
      garages,
      age,
      disposition,
      floor,
      status = 'DISPONIBLE',
      featured = false,
      refCode,
      amenities,
      images = [],
      videos = [],
    } = req.body;

    if (!title || !operation || !propertyType || !address || !zone) {
      res.status(400).json({ error: 'Campos obligatorios incompletos.' });
      return;
    }

    // Generar slug único
    let baseSlug = generateSlug(title);
    let uniqueSlug = baseSlug;
    let counter = 1;
    while (await prisma.property.findUnique({ where: { slug: uniqueSlug } })) {
      uniqueSlug = `${baseSlug}-${counter++}`;
    }

    // Generar refCode correlativo comenzando en HL-100
    let finalRefCode = refCode;
    if (!finalRefCode) {
      const existingRefs = await prisma.property.findMany({ select: { refCode: true } });
      let maxNum = 99;
      for (const r of existingRefs) {
        const m = r.refCode.match(/(\d+)/);
        if (m) {
          const n = parseInt(m[1], 10);
          if (n > maxNum) maxNum = n;
        }
      }
      finalRefCode = `HL-${maxNum + 1}`;
    }

    const createdProperty = await prisma.property.create({
      data: {
        title,
        slug: uniqueSlug,
        description: description || '',
        operation: operation.toUpperCase(),
        propertyType: propertyType.toUpperCase(),
        price: consultPrice ? null : price ? parseFloat(price) : null,
        currency,
        consultPrice: Boolean(consultPrice),
        expenses: expenses ? parseFloat(expenses) : null,
        address,
        zone,
        city,
        state,
        latitude: latitude ? parseFloat(latitude) : null,
        longitude: longitude ? parseFloat(longitude) : null,
        totalSurface: totalSurface ? parseFloat(totalSurface) : null,
        coveredSurface: coveredSurface ? parseFloat(coveredSurface) : null,
        rooms: rooms ? parseInt(rooms, 10) : null,
        bedrooms: bedrooms ? parseInt(bedrooms, 10) : null,
        bathrooms: bathrooms ? parseInt(bathrooms, 10) : null,
        garages: garages ? parseInt(garages, 10) : null,
        age: age ? parseInt(age, 10) : null,
        disposition,
        floor,
        status,
        featured: Boolean(featured),
        refCode: finalRefCode,
        amenities: typeof amenities === 'string' ? amenities : JSON.stringify(amenities || []),
        images: {
          create: images.map((img: any, idx: number) => ({
            url: img.url,
            isMain: idx === 0 || img.isMain === true,
            order: img.order ?? idx,
          })),
        },
        videos: {
          create: (Array.isArray(videos) ? videos : []).map((vid: any, idx: number) => ({
            url: typeof vid === 'string' ? vid : vid.url,
            title: typeof vid === 'string' ? null : vid.title || null,
            order: typeof vid === 'string' ? idx : vid.order ?? idx,
          })),
        },
      },
      include: {
        images: true,
        videos: true,
      },
    });

    res.status(201).json(createdProperty);
  } catch (error) {
    console.error('Error al crear propiedad:', error);
    res.status(500).json({ error: 'Error al registrar la propiedad.' });
  }
});

// PUT /api/properties/:id - Actualizar propiedad completa (Admin)
router.put('/:id', authenticateToken, async (req: Request, res: Response): Promise<void> => {
  try {
    const id = String(req.params.id);
    const {
      title,
      description,
      operation,
      propertyType,
      price,
      currency,
      consultPrice,
      expenses,
      address,
      zone,
      city,
      state,
      latitude,
      longitude,
      totalSurface,
      coveredSurface,
      rooms,
      bedrooms,
      bathrooms,
      garages,
      age,
      disposition,
      floor,
      status,
      featured,
      refCode,
      amenities,
      images,
      videos,
    } = req.body;

    const existing = await prisma.property.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ error: 'Propiedad no encontrada.' });
      return;
    }

    // Si se enviaron imágenes, reemplazamos o actualizamos
    if (images && Array.isArray(images)) {
      await prisma.propertyImage.deleteMany({ where: { propertyId: id } });
      await prisma.propertyImage.createMany({
        data: images.map((img: any, idx: number) => ({
          propertyId: id,
          url: img.url,
          isMain: img.isMain === true || (idx === 0 && !images.some((i: any) => i.isMain)),
          order: img.order ?? idx,
        })),
      });
    }

    if (videos && Array.isArray(videos)) {
      await prisma.propertyVideo.deleteMany({ where: { propertyId: id } });
      if (videos.length > 0) {
        await prisma.propertyVideo.createMany({
          data: videos.map((vid: any, idx: number) => ({
            propertyId: id,
            url: typeof vid === 'string' ? vid : vid.url,
            title: typeof vid === 'string' ? null : vid.title || null,
            order: typeof vid === 'string' ? idx : vid.order ?? idx,
          })),
        });
      }
    }

    const updated = await prisma.property.update({
      where: { id },
      data: {
        title,
        description,
        operation: operation ? operation.toUpperCase() : undefined,
        propertyType: propertyType ? propertyType.toUpperCase() : undefined,
        price: consultPrice ? null : price !== undefined ? (price ? parseFloat(price) : null) : undefined,
        currency,
        consultPrice: consultPrice !== undefined ? Boolean(consultPrice) : undefined,
        expenses: expenses !== undefined ? (expenses ? parseFloat(expenses) : null) : undefined,
        address,
        zone,
        city,
        state,
        latitude: latitude !== undefined ? (latitude ? parseFloat(latitude) : null) : undefined,
        longitude: longitude !== undefined ? (longitude ? parseFloat(longitude) : null) : undefined,
        totalSurface: totalSurface !== undefined ? (totalSurface ? parseFloat(totalSurface) : null) : undefined,
        coveredSurface: coveredSurface !== undefined ? (coveredSurface ? parseFloat(coveredSurface) : null) : undefined,
        rooms: rooms !== undefined ? (rooms ? parseInt(rooms, 10) : null) : undefined,
        bedrooms: bedrooms !== undefined ? (bedrooms ? parseInt(bedrooms, 10) : null) : undefined,
        bathrooms: bathrooms !== undefined ? (bathrooms ? parseInt(bathrooms, 10) : null) : undefined,
        garages: garages !== undefined ? (garages ? parseInt(garages, 10) : null) : undefined,
        age: age !== undefined ? (age ? parseInt(age, 10) : null) : undefined,
        disposition,
        floor,
        status,
        featured: featured !== undefined ? Boolean(featured) : undefined,
        refCode,
        amenities: amenities !== undefined ? (typeof amenities === 'string' ? amenities : JSON.stringify(amenities)) : undefined,
      },
      include: {
        images: {
          orderBy: [{ isMain: 'desc' }, { order: 'asc' }],
        },
        videos: {
          orderBy: { order: 'asc' },
        },
        bookings: {
          orderBy: { startDate: 'asc' },
        },
      },
    });

    res.json(updated);
  } catch (error) {
    console.error('Error al actualizar propiedad:', error);
    res.status(500).json({ error: 'Error al actualizar propiedad.' });
  }
});

// PATCH /api/properties/:id/status - Cambio rápido de estado (Admin)
router.patch('/:id/status', authenticateToken, async (req: Request, res: Response): Promise<void> => {
  try {
    const id = String(req.params.id);
    const { status } = req.body;

    if (!['DISPONIBLE', 'RESERVADO', 'VENDIDO', 'PAUSADO'].includes(status)) {
      res.status(400).json({ error: 'Estado inválido.' });
      return;
    }

    const updated = await prisma.property.update({
      where: { id },
      data: { status },
    });

    res.json(updated);
  } catch (error) {
    console.error('Error en cambio de estado:', error);
    res.status(500).json({ error: 'Error al modificar estado.' });
  }
});

// PATCH /api/properties/:id/featured - Toggle destacada (Admin)
router.patch('/:id/featured', authenticateToken, async (req: Request, res: Response): Promise<void> => {
  try {
    const id = String(req.params.id);
    const { featured } = req.body;

    const updated = await prisma.property.update({
      where: { id },
      data: { featured: Boolean(featured) },
    });

    res.json(updated);
  } catch (error) {
    console.error('Error en toggle featured:', error);
    res.status(500).json({ error: 'Error al modificar destacado.' });
  }
});

// PATCH /api/properties/:id/price - Edición rápida de precio (Admin)
router.patch('/:id/price', authenticateToken, async (req: Request, res: Response): Promise<void> => {
  try {
    const id = String(req.params.id);
    const { price, currency, consultPrice } = req.body;

    const updated = await prisma.property.update({
      where: { id },
      data: {
        price: consultPrice ? null : price ? parseFloat(price) : null,
        currency: currency || undefined,
        consultPrice: consultPrice !== undefined ? Boolean(consultPrice) : undefined,
      },
    });

    res.json(updated);
  } catch (error) {
    console.error('Error en cambio de precio:', error);
    res.status(500).json({ error: 'Error al modificar precio.' });
  }
});

// POST /api/properties/:id/bookings - Marcar fechas reservadas en calendario (Admin)
router.post('/:id/bookings', authenticateToken, async (req: Request, res: Response): Promise<void> => {
  try {
    const propertyId = String(req.params.id);
    const { startDate, endDate, guestName, notes, status = 'RESERVADO' } = req.body;

    if (!startDate || !endDate) {
      res.status(400).json({ error: 'Debe indicar fecha de inicio y fin.' });
      return;
    }

    const booking = await prisma.propertyBooking.create({
      data: {
        propertyId,
        startDate: String(startDate),
        endDate: String(endDate),
        guestName: guestName ? String(guestName) : null,
        notes: notes ? String(notes) : null,
        status: String(status),
      },
    });

    res.status(201).json(booking);
  } catch (error) {
    console.error('Error al crear reserva en calendario:', error);
    res.status(500).json({ error: 'Error al registrar fechas reservadas.' });
  }
});

// DELETE /api/properties/:id/bookings/:bookingId - Liberar fechas reservadas (Admin)
router.delete('/:id/bookings/:bookingId', authenticateToken, async (req: Request, res: Response): Promise<void> => {
  try {
    const bookingId = String(req.params.bookingId);
    await prisma.propertyBooking.delete({
      where: { id: bookingId },
    });
    res.json({ message: 'Fechas liberadas correctamente.' });
  } catch (error) {
    console.error('Error al liberar reserva:', error);
    res.status(500).json({ error: 'Error al liberar fechas reservadas.' });
  }
});

// DELETE /api/properties/:id - Eliminar propiedad (Admin)
router.delete('/:id', authenticateToken, async (req: Request, res: Response): Promise<void> => {
  try {
    const id = String(req.params.id);

    await prisma.property.delete({
      where: { id },
    });

    res.json({ message: 'Propiedad eliminada correctamente.' });
  } catch (error) {
    console.error('Error al eliminar propiedad:', error);
    res.status(500).json({ error: 'Error al eliminar propiedad.' });
  }
});

export default router;

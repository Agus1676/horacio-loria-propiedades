import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import { put } from '@vercel/blob';
import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };
const prisma = globalForPrisma.prisma ?? new PrismaClient();
if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

const JWT_SECRET = process.env.JWT_SECRET || 'horacio-loria-secret-key-2026';

interface AuthRequest extends Request {
  user?: { userId: string; email: string; role: string };
}

const authenticateToken = (req: AuthRequest, res: Response, next: NextFunction): void => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) {
    res.status(401).json({ error: 'Acceso denegado. Token no proporcionado.' });
    return;
  }
  try {
    req.user = jwt.verify(token, JWT_SECRET) as { userId: string; email: string; role: string };
    next();
  } catch {
    res.status(403).json({ error: 'Token inválido o expirado.' });
  }
};

const generateSlug = (text: string) =>
  text
    .toString()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '-')
    .replace(/[^\w-]+/g, '')
    .replace(/--+/g, '-')
    .replace(/^-+|-+$/g, '');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 },
});

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', database: 'postgresql', timestamp: new Date().toISOString() });
});

// --- AUTH ---
app.post('/api/auth/login', async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      res.status(400).json({ error: 'Email y contraseña requeridos.' });
      return;
    }
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      res.status(401).json({ error: 'Credenciales inválidas.' });
      return;
    }
    const token = jwt.sign({ userId: user.id, email: user.email, role: user.role }, JWT_SECRET, {
      expiresIn: '7d',
    });
    res.json({ token, user: { id: user.id, email: user.email, name: user.name, role: user.role } });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Error al iniciar sesión.' });
  }
});

app.get('/api/auth/me', authenticateToken, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user?.userId },
      select: { id: true, email: true, name: true, role: true },
    });
    if (!user) {
      res.status(404).json({ error: 'Usuario no encontrado.' });
      return;
    }
    res.json({ user });
  } catch {
    res.status(500).json({ error: 'Error al verificar sesión.' });
  }
});

// --- CONFIG ---
app.get('/api/config', async (_req: Request, res: Response): Promise<void> => {
  try {
    let config = await prisma.siteConfig.findUnique({ where: { id: 'default' } });
    if (!config) {
      config = await prisma.siteConfig.create({ data: { id: 'default' } });
    }
    res.json(config);
  } catch (err) {
    console.error('Config get error:', err);
    res.status(500).json({ error: 'Error al obtener configuración.' });
  }
});

app.put('/api/config', authenticateToken, async (req: Request, res: Response): Promise<void> => {
  try {
    const body = { ...req.body };
    delete body.id;
    delete body.updatedAt;
    const updated = await prisma.siteConfig.upsert({
      where: { id: 'default' },
      update: body,
      create: { id: 'default', ...body },
    });
    res.json(updated);
  } catch (err) {
    console.error('Config update error:', err);
    res.status(500).json({ error: 'Error al actualizar configuración.' });
  }
});

// --- PROPERTIES ---
app.get('/api/properties/zones', async (_req: Request, res: Response): Promise<void> => {
  try {
    const zones = await prisma.property.findMany({ select: { zone: true }, distinct: ['zone'] });
    res.json(zones.map((z) => z.zone).filter(Boolean).sort());
  } catch {
    res.status(500).json({ error: 'Error al obtener zonas.' });
  }
});

app.get('/api/properties', async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      operation,
      propertyType,
      zone,
      minPrice,
      maxPrice,
      currency,
      minRooms,
      minBedrooms,
      hasGarage,
      featured,
      status,
      search,
      sortBy = 'newest',
      page = '1',
      limit = '100',
    } = req.query;

    const pageNumber = Math.max(1, parseInt(page as string, 10) || 1);
    const pageSize = Math.max(1, Math.min(200, parseInt(limit as string, 10) || 100));
    const skip = (pageNumber - 1) * pageSize;

    const where: any = {};
    if (status && status !== 'ALL') where.status = status;
    else if (!status) where.status = { not: 'PAUSADO' };
    if (operation && operation !== 'ALL') where.operation = (operation as string).toUpperCase();
    if (propertyType && propertyType !== 'ALL') where.propertyType = (propertyType as string).toUpperCase();
    if (zone && zone !== 'ALL') where.zone = { contains: zone as string, mode: 'insensitive' };
    if (featured === 'true') where.featured = true;
    if (currency && currency !== 'ALL') where.currency = currency;
    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.gte = parseFloat(minPrice as string);
      if (maxPrice) where.price.lte = parseFloat(maxPrice as string);
      where.consultPrice = false;
    }
    if (minRooms) where.rooms = { gte: parseInt(minRooms as string, 10) };
    if (minBedrooms) where.bedrooms = { gte: parseInt(minBedrooms as string, 10) };
    if (hasGarage === 'true') where.garages = { gte: 1 };
    if (search) {
      const term = (search as string).trim();
      where.OR = [
        { title: { contains: term, mode: 'insensitive' } },
        { description: { contains: term, mode: 'insensitive' } },
        { zone: { contains: term, mode: 'insensitive' } },
        { address: { contains: term, mode: 'insensitive' } },
        { refCode: { contains: term, mode: 'insensitive' } },
      ];
    }

    let orderBy: any = { createdAt: 'desc' };
    if (sortBy === 'price_asc') orderBy = { price: 'asc' };
    else if (sortBy === 'price_desc') orderBy = { price: 'desc' };
    else if (sortBy === 'oldest') orderBy = { createdAt: 'asc' };

    const [total, properties] = await Promise.all([
      prisma.property.count({ where }),
      prisma.property.findMany({
        where,
        orderBy,
        skip,
        take: pageSize,
        include: {
          images: { orderBy: [{ isMain: 'desc' }, { order: 'asc' }] },
          videos: { orderBy: { order: 'asc' } },
          bookings: { orderBy: { startDate: 'asc' } },
        },
      }),
    ]);

    res.json({
      properties,
      pagination: { total, page: pageNumber, limit: pageSize, totalPages: Math.ceil(total / pageSize) },
    });
  } catch (err) {
    console.error('Properties list error:', err);
    res.status(500).json({ error: 'Error al obtener listado de propiedades.' });
  }
});

app.get('/api/properties/:slugOrId', async (req: Request, res: Response): Promise<void> => {
  try {
    const slugOrId = decodeURIComponent(String(req.params.slugOrId));
    const property = await prisma.property.findFirst({
      where: {
        OR: [
          { slug: slugOrId },
          { id: slugOrId },
          { refCode: { equals: slugOrId, mode: 'insensitive' } },
        ],
      },
      include: {
        images: { orderBy: [{ isMain: 'desc' }, { order: 'asc' }] },
        videos: { orderBy: { order: 'asc' } },
        bookings: { orderBy: { startDate: 'asc' } },
      },
    });
    if (!property) {
      res.status(404).json({ error: 'Propiedad no encontrada.' });
      return;
    }
    res.json(property);
  } catch (err) {
    console.error('Property detail error:', err);
    res.status(500).json({ error: 'Error al obtener detalle de la propiedad.' });
  }
});

app.post('/api/properties', authenticateToken, async (req: Request, res: Response): Promise<void> => {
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

    const baseSlug = generateSlug(title);
    let uniqueSlug = baseSlug;
    let counter = 1;
    while (await prisma.property.findUnique({ where: { slug: uniqueSlug } })) {
      uniqueSlug = `${baseSlug}-${counter++}`;
    }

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

    const created = await prisma.property.create({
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
          create: (Array.isArray(images) ? images : []).map((img: any, idx: number) => ({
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
      include: { images: true, videos: true, bookings: true },
    });

    res.status(201).json(created);
  } catch (err) {
    console.error('Create property error:', err);
    res.status(500).json({ error: 'Error al registrar la propiedad.' });
  }
});

app.put('/api/properties/:id', authenticateToken, async (req: Request, res: Response): Promise<void> => {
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

    if (images && Array.isArray(images)) {
      await prisma.propertyImage.deleteMany({ where: { propertyId: id } });
      if (images.length > 0) {
        await prisma.propertyImage.createMany({
          data: images.map((img: any, idx: number) => ({
            propertyId: id,
            url: img.url,
            isMain: img.isMain === true || (idx === 0 && !images.some((i: any) => i.isMain)),
            order: img.order ?? idx,
          })),
        });
      }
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
        images: { orderBy: [{ isMain: 'desc' }, { order: 'asc' }] },
        videos: { orderBy: { order: 'asc' } },
        bookings: { orderBy: { startDate: 'asc' } },
      },
    });
    res.json(updated);
  } catch (err) {
    console.error('Update property error:', err);
    res.status(500).json({ error: 'Error al actualizar propiedad.' });
  }
});

app.patch('/api/properties/:id/status', authenticateToken, async (req: Request, res: Response): Promise<void> => {
  try {
    const id = String(req.params.id);
    const { status } = req.body;
    const updated = await prisma.property.update({ where: { id }, data: { status } });
    res.json(updated);
  } catch {
    res.status(500).json({ error: 'Error al cambiar estado.' });
  }
});

app.patch('/api/properties/:id/featured', authenticateToken, async (req: Request, res: Response): Promise<void> => {
  try {
    const id = String(req.params.id);
    const { featured } = req.body;
    const updated = await prisma.property.update({ where: { id }, data: { featured: Boolean(featured) } });
    res.json(updated);
  } catch {
    res.status(500).json({ error: 'Error al actualizar destacado.' });
  }
});

app.delete('/api/properties/:id', authenticateToken, async (req: Request, res: Response): Promise<void> => {
  try {
    await prisma.property.delete({ where: { id: String(req.params.id) } });
    res.json({ message: 'Propiedad eliminada correctamente.' });
  } catch {
    res.status(500).json({ error: 'Error al eliminar propiedad.' });
  }
});

app.post('/api/properties/:id/bookings', authenticateToken, async (req: Request, res: Response): Promise<void> => {
  try {
    const propertyId = String(req.params.id);
    const { startDate, endDate, guestName, notes } = req.body;
    if (!startDate || !endDate) {
      res.status(400).json({ error: 'Fechas de inicio y fin requeridas.' });
      return;
    }
    const booking = await prisma.propertyBooking.create({
      data: {
        propertyId,
        startDate,
        endDate: endDate < startDate ? startDate : endDate,
        guestName: guestName || null,
        notes: notes || null,
        status: 'RESERVADO',
      },
    });
    res.status(201).json(booking);
  } catch {
    res.status(500).json({ error: 'Error al guardar reserva.' });
  }
});

app.delete('/api/properties/:id/bookings/:bookingId', authenticateToken, async (req: Request, res: Response): Promise<void> => {
  try {
    await prisma.propertyBooking.delete({ where: { id: String(req.params.bookingId) } });
    res.json({ message: 'Reserva eliminada.' });
  } catch {
    res.status(500).json({ error: 'Error al eliminar reserva.' });
  }
});

// --- INQUIRIES ---
app.post('/api/inquiries', async (req: Request, res: Response): Promise<void> => {
  try {
    const { propertyId, name, email, phone, message } = req.body;
    if (!name || !phone || !message) {
      res.status(400).json({ error: 'Nombre, teléfono y mensaje requeridos.' });
      return;
    }
    const created = await prisma.inquiry.create({
      data: { propertyId: propertyId || null, name, email: email || '', phone, message, status: 'NUEVA' },
    });
    res.status(201).json(created);
  } catch {
    res.status(500).json({ error: 'Error al enviar consulta.' });
  }
});

app.get('/api/inquiries', authenticateToken, async (_req: Request, res: Response): Promise<void> => {
  try {
    const list = await prisma.inquiry.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        property: { select: { id: true, title: true, refCode: true, slug: true, price: true, currency: true } },
      },
    });
    res.json(list);
  } catch {
    res.status(500).json({ error: 'Error al obtener consultas.' });
  }
});

app.patch('/api/inquiries/:id', authenticateToken, async (req: Request, res: Response): Promise<void> => {
  try {
    const updated = await prisma.inquiry.update({ where: { id: String(req.params.id) }, data: req.body });
    res.json(updated);
  } catch {
    res.status(500).json({ error: 'Error al actualizar consulta.' });
  }
});

app.delete('/api/inquiries/:id', authenticateToken, async (req: Request, res: Response): Promise<void> => {
  try {
    await prisma.inquiry.delete({ where: { id: String(req.params.id) } });
    res.json({ message: 'Consulta eliminada.' });
  } catch {
    res.status(500).json({ error: 'Error al eliminar consulta.' });
  }
});

// --- VALUATIONS ---
app.post('/api/valuations', async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, phone, propertyType, address, zone, desiredOperation, approxSurface, rooms, comments } = req.body;
    const created = await prisma.valuationRequest.create({
      data: {
        name,
        email: email || '',
        phone,
        propertyType,
        address,
        zone,
        desiredOperation,
        approxSurface: approxSurface ? parseFloat(approxSurface) : null,
        rooms: rooms ? parseInt(rooms, 10) : null,
        comments: comments || null,
        status: 'PENDIENTE',
      },
    });
    res.status(201).json(created);
  } catch {
    res.status(500).json({ error: 'Error al enviar tasación.' });
  }
});

app.get('/api/valuations', authenticateToken, async (_req: Request, res: Response): Promise<void> => {
  try {
    const list = await prisma.valuationRequest.findMany({ orderBy: { createdAt: 'desc' } });
    res.json(list);
  } catch {
    res.status(500).json({ error: 'Error al obtener tasaciones.' });
  }
});

app.patch('/api/valuations/:id', authenticateToken, async (req: Request, res: Response): Promise<void> => {
  try {
    const updated = await prisma.valuationRequest.update({ where: { id: String(req.params.id) }, data: req.body });
    res.json(updated);
  } catch {
    res.status(500).json({ error: 'Error al actualizar tasación.' });
  }
});

app.delete('/api/valuations/:id', authenticateToken, async (req: Request, res: Response): Promise<void> => {
  try {
    await prisma.valuationRequest.delete({ where: { id: String(req.params.id) } });
    res.json({ message: 'Tasación eliminada.' });
  } catch {
    res.status(500).json({ error: 'Error al eliminar tasación.' });
  }
});

// --- DASHBOARD STATS ---
app.get('/api/dashboard/stats', authenticateToken, async (_req: Request, res: Response): Promise<void> => {
  try {
    const [
      totalProperties,
      availableProperties,
      propertiesVenta,
      propertiesAlquiler,
      propertiesTemporario,
      newInquiries,
      pendingValuations,
      recentInquiries,
    ] = await Promise.all([
      prisma.property.count(),
      prisma.property.count({ where: { status: 'DISPONIBLE' } }),
      prisma.property.count({ where: { operation: 'VENTA', status: 'DISPONIBLE' } }),
      prisma.property.count({ where: { operation: 'ALQUILER', status: 'DISPONIBLE' } }),
      prisma.property.count({ where: { operation: 'TEMPORARIO', status: 'DISPONIBLE' } }),
      prisma.inquiry.count({ where: { status: 'NUEVA' } }),
      prisma.valuationRequest.count({ where: { status: 'PENDIENTE' } }),
      prisma.inquiry.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: { property: { select: { id: true, title: true, refCode: true, slug: true } } },
      }),
    ]);

    res.json({
      stats: {
        totalProperties,
        availableProperties,
        propertiesVenta,
        propertiesAlquiler,
        propertiesTemporario,
        newInquiries,
        pendingValuations,
      },
      recentInquiries,
    });
  } catch {
    res.status(500).json({ error: 'Error al obtener métricas.' });
  }
});

// --- UPLOADS TO VERCEL BLOB ---
app.post('/api/upload/single', authenticateToken, upload.single('image'), async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'No se recibió ningún archivo.' });
      return;
    }
    const blob = await put(`uploads/${Date.now()}-${req.file.originalname}`, req.file.buffer, {
      access: 'public',
      contentType: req.file.mimetype,
      addRandomSuffix: true,
    });
    res.json({ url: blob.url, filename: blob.pathname });
  } catch (err) {
    console.error('Upload single error:', err);
    res.status(500).json({ error: 'Error al subir archivo a la nube.' });
  }
});

app.post('/api/upload/multiple', authenticateToken, upload.array('images', 20), async (req: Request, res: Response): Promise<void> => {
  try {
    const files = req.files as Express.Multer.File[];
    if (!files || files.length === 0) {
      res.status(400).json({ error: 'No se recibieron archivos.' });
      return;
    }
    const uploadedFiles = await Promise.all(
      files.map(async (file, index) => {
        const blob = await put(`uploads/${Date.now()}-${index}-${file.originalname}`, file.buffer, {
          access: 'public',
          contentType: file.mimetype,
          addRandomSuffix: true,
        });
        return { url: blob.url, filename: blob.pathname, order: index };
      })
    );
    res.json({ files: uploadedFiles });
  } catch (err) {
    console.error('Upload multiple error:', err);
    res.status(500).json({ error: 'Error al subir archivos a la nube.' });
  }
});

export default app;

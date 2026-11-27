import { Router, Request, Response } from 'express';
import prisma from '../prisma.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();

// POST /api/inquiries - Consulta de propiedad o general (Público)
router.post('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const { propertyId, name, email, phone, message } = req.body;

    if (!name || !phone || !message) {
      res.status(400).json({ error: 'Nombre, teléfono y mensaje son obligatorios.' });
      return;
    }

    const inquiry = await prisma.inquiry.create({
      data: {
        propertyId: propertyId || null,
        name: name.trim(),
        email: (email || '').trim().toLowerCase(),
        phone: phone.trim(),
        message: message.trim(),
        status: 'NUEVA',
      },
      include: {
        property: {
          select: { id: true, title: true, refCode: true, slug: true },
        },
      },
    });

    res.status(201).json(inquiry);
  } catch (error) {
    console.error('Error al registrar consulta:', error);
    res.status(500).json({ error: 'Error al enviar la consulta.' });
  }
});

// GET /api/inquiries - Listado de consultas (Admin)
router.get('/', authenticateToken, async (req: Request, res: Response): Promise<void> => {
  try {
    const { status } = req.query;
    const where: any = {};
    if (status && status !== 'ALL') {
      where.status = status as string;
    }

    const inquiries = await prisma.inquiry.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        property: {
          select: { id: true, title: true, refCode: true, slug: true, price: true, currency: true },
        },
      },
    });

    res.json(inquiries);
  } catch (error) {
    console.error('Error al obtener consultas:', error);
    res.status(500).json({ error: 'Error al obtener consultas.' });
  }
});

// PATCH /api/inquiries/:id/status - Actualizar estado (Admin)
router.patch('/:id/status', authenticateToken, async (req: Request, res: Response): Promise<void> => {
  try {
    const id = String(req.params.id);
    const { status, notes } = req.body;

    const updated = await prisma.inquiry.update({
      where: { id },
      data: {
        status: status || undefined,
        notes: notes !== undefined ? notes : undefined,
      },
    });

    res.json(updated);
  } catch (error) {
    console.error('Error al actualizar consulta:', error);
    res.status(500).json({ error: 'Error al actualizar consulta.' });
  }
});

// DELETE /api/inquiries/:id - Eliminar consulta (Admin)
router.delete('/:id', authenticateToken, async (req: Request, res: Response): Promise<void> => {
  try {
    const id = String(req.params.id);

    await prisma.inquiry.delete({ where: { id } });
    res.json({ message: 'Consulta eliminada correctamente.' });
  } catch (error) {
    console.error('Error al eliminar consulta:', error);
    res.status(500).json({ error: 'Error al eliminar consulta.' });
  }
});

export default router;

import { Router, Request, Response } from 'express';
import prisma from '../prisma.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();

// POST /api/valuations - Solicitud de tasación (Público)
router.post('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      name,
      email,
      phone,
      propertyType,
      address,
      zone,
      desiredOperation = 'Venta',
      approxSurface,
      rooms,
      comments,
    } = req.body;

    if (!name || !phone || !propertyType || !address) {
      res.status(400).json({ error: 'Nombre, teléfono, tipo de propiedad y dirección son obligatorios.' });
      return;
    }

    const valuation = await prisma.valuationRequest.create({
      data: {
        name: name.trim(),
        email: (email || '').trim().toLowerCase(),
        phone: phone.trim(),
        propertyType: propertyType.trim(),
        address: address.trim(),
        zone: zone ? zone.trim() : null,
        desiredOperation,
        approxSurface: approxSurface ? parseFloat(approxSurface) : null,
        rooms: rooms ? parseInt(rooms, 10) : null,
        comments: comments ? comments.trim() : null,
        status: 'PENDIENTE',
      },
    });

    res.status(201).json(valuation);
  } catch (error) {
    console.error('Error al registrar tasación:', error);
    res.status(500).json({ error: 'Error al enviar solicitud de tasación.' });
  }
});

// GET /api/valuations - Listado de tasaciones (Admin)
router.get('/', authenticateToken, async (req: Request, res: Response): Promise<void> => {
  try {
    const { status } = req.query;
    const where: any = {};
    if (status && status !== 'ALL') {
      where.status = status as string;
    }

    const valuations = await prisma.valuationRequest.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    res.json(valuations);
  } catch (error) {
    console.error('Error al obtener tasaciones:', error);
    res.status(500).json({ error: 'Error al obtener tasaciones.' });
  }
});

// PATCH /api/valuations/:id/status - Actualizar estado (Admin)
router.patch('/:id/status', authenticateToken, async (req: Request, res: Response): Promise<void> => {
  try {
    const id = String(req.params.id);
    const { status, notes } = req.body;

    const updated = await prisma.valuationRequest.update({
      where: { id },
      data: {
        status: status || undefined,
        notes: notes !== undefined ? notes : undefined,
      },
    });

    res.json(updated);
  } catch (error) {
    console.error('Error al actualizar tasación:', error);
    res.status(500).json({ error: 'Error al actualizar tasación.' });
  }
});

// DELETE /api/valuations/:id - Eliminar tasación (Admin)
router.delete('/:id', authenticateToken, async (req: Request, res: Response): Promise<void> => {
  try {
    const id = String(req.params.id);

    await prisma.valuationRequest.delete({ where: { id } });
    res.json({ message: 'Solicitud de tasación eliminada correctamente.' });
  } catch (error) {
    console.error('Error al eliminar tasación:', error);
    res.status(500).json({ error: 'Error al eliminar tasación.' });
  }
});

export default router;

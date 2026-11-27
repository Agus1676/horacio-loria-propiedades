import { Router, Request, Response } from 'express';
import prisma from '../prisma.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();

// GET /api/admin/stats - Métricas en tiempo real para el Dashboard
router.get('/stats', authenticateToken, async (_req: Request, res: Response): Promise<void> => {
  try {
    const [
      totalProperties,
      availableProperties,
      propertiesVenta,
      propertiesAlquiler,
      newInquiriesCount,
      pendingValuationsCount,
      recentInquiries,
      recentValuations,
    ] = await Promise.all([
      prisma.property.count(),
      prisma.property.count({ where: { status: 'DISPONIBLE' } }),
      prisma.property.count({ where: { operation: 'VENTA', status: 'DISPONIBLE' } }),
      prisma.property.count({ where: { operation: 'ALQUILER', status: 'DISPONIBLE' } }),
      prisma.inquiry.count({ where: { status: 'NUEVA' } }),
      prisma.valuationRequest.count({ where: { status: 'PENDIENTE' } }),
      prisma.inquiry.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: {
          property: {
            select: { id: true, title: true, refCode: true, slug: true },
          },
        },
      }),
      prisma.valuationRequest.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    res.json({
      totalProperties,
      availableProperties,
      propertiesVenta,
      propertiesAlquiler,
      newInquiriesCount,
      pendingValuationsCount,
      recentInquiries,
      recentValuations,
    });
  } catch (error) {
    console.error('Error al obtener métricas del dashboard:', error);
    res.status(500).json({ error: 'Error al obtener métricas del dashboard.' });
  }
});

export default router;

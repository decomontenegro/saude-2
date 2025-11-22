import { z } from 'zod';
import { router, protectedProcedure } from '../trpc';
import { TRPCError } from '@trpc/server';

/**
 * Inventory Management Router
 * Handles medication stock tracking, batches, expiration monitoring, and inventory transactions
 */

export const inventoryRouter = router({
  /**
   * Get inventory overview with stock levels and alerts
   */
  getOverview: protectedProcedure.query(async ({ ctx }) => {
    const userId = ctx.session.user.id;

    // Get all medications with stock info
    const medications = await ctx.prisma.medication.findMany({
      where: {
        userId,
        active: true,
      },
      include: {
        batches: {
          where: { active: true },
          orderBy: { expirationDate: 'asc' },
        },
      },
    });

    const today = new Date();
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(today.getDate() + 30);

    const overview = medications.map((med) => {
      const totalStock = med.batches.reduce((sum, batch) => sum + batch.quantity, 0) || med.stockQuantity || 0;
      const nearestExpiration = med.batches[0]?.expirationDate || med.expirationDate;
      const isExpired = nearestExpiration ? nearestExpiration < today : false;
      const isExpiringSoon = nearestExpiration ? nearestExpiration < thirtyDaysFromNow && !isExpired : false;
      const isLowStock = med.stockAlertThreshold ? totalStock <= med.stockAlertThreshold : false;

      return {
        medicationId: med.id,
        medicationName: med.name,
        dosage: med.dosage,
        stockQuantity: totalStock,
        stockAlertThreshold: med.stockAlertThreshold,
        isLowStock,
        expirationDate: nearestExpiration,
        isExpired,
        isExpiringSoon,
        batchCount: med.batches.length,
        batches: med.batches.map((batch) => ({
          id: batch.id,
          batchNumber: batch.batchNumber,
          quantity: batch.quantity,
          expirationDate: batch.expirationDate,
          location: batch.location,
        })),
      };
    });

    // Calculate alerts
    const lowStockCount = overview.filter((item) => item.isLowStock).length;
    const expiredCount = overview.filter((item) => item.isExpired).length;
    const expiringSoonCount = overview.filter((item) => item.isExpiringSoon).length;

    return {
      medications: overview,
      alerts: {
        lowStock: lowStockCount,
        expired: expiredCount,
        expiringSoon: expiringSoonCount,
        total: lowStockCount + expiredCount + expiringSoonCount,
      },
    };
  }),

  /**
   * Get low stock medications
   */
  getLowStock: protectedProcedure.query(async ({ ctx }) => {
    const userId = ctx.session.user.id;

    const medications = await ctx.prisma.medication.findMany({
      where: {
        userId,
        active: true,
        stockAlertThreshold: { not: null },
      },
      include: {
        batches: {
          where: { active: true },
        },
      },
    });

    return medications
      .map((med) => {
        const totalStock = med.batches.reduce((sum, batch) => sum + batch.quantity, 0) || med.stockQuantity || 0;
        return {
          ...med,
          totalStock,
        };
      })
      .filter((med) => med.stockAlertThreshold && med.totalStock <= med.stockAlertThreshold);
  }),

  /**
   * Get expiring medications (within 30 days)
   */
  getExpiring: protectedProcedure
    .input(
      z.object({
        days: z.number().default(30),
      })
    )
    .query(async ({ ctx, input }) => {
      const userId = ctx.session.user.id;
      const today = new Date();
      const futureDate = new Date();
      futureDate.setDate(today.getDate() + input.days);

      const batches = await ctx.prisma.medicationBatch.findMany({
        where: {
          medication: { userId },
          active: true,
          expirationDate: {
            gte: today,
            lte: futureDate,
          },
        },
        include: {
          medication: true,
        },
        orderBy: { expirationDate: 'asc' },
      });

      return batches.map((batch) => ({
        batchId: batch.id,
        medicationId: batch.medication.id,
        medicationName: batch.medication.name,
        dosage: batch.medication.dosage,
        batchNumber: batch.batchNumber,
        quantity: batch.quantity,
        expirationDate: batch.expirationDate,
        location: batch.location,
        daysUntilExpiration: Math.ceil((batch.expirationDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)),
      }));
    }),

  /**
   * Update medication stock quantity
   */
  updateStock: protectedProcedure
    .input(
      z.object({
        medicationId: z.string(),
        quantity: z.number().int().min(0),
        reason: z.string().optional(),
        notes: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.session.user.id;

      // Verify medication belongs to user
      const medication = await ctx.prisma.medication.findFirst({
        where: {
          id: input.medicationId,
          userId,
        },
      });

      if (!medication) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Medication not found',
        });
      }

      const oldQuantity = medication.stockQuantity || 0;
      const quantityChange = input.quantity - oldQuantity;

      // Update medication stock
      const updated = await ctx.prisma.medication.update({
        where: { id: input.medicationId },
        data: { stockQuantity: input.quantity },
      });

      // Record transaction
      await ctx.prisma.inventoryTransaction.create({
        data: {
          medicationId: input.medicationId,
          type: quantityChange > 0 ? 'purchase' : 'adjustment',
          quantityChange,
          quantityAfter: input.quantity,
          reason: input.reason || 'Ajuste manual',
          notes: input.notes,
        },
      });

      return updated;
    }),

  /**
   * Add medication batch
   */
  addBatch: protectedProcedure
    .input(
      z.object({
        medicationId: z.string(),
        quantity: z.number().int().min(1),
        expirationDate: z.date(),
        batchNumber: z.string().optional(),
        purchasePrice: z.number().optional(),
        location: z.string().optional(),
        notes: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.session.user.id;

      // Verify medication belongs to user
      const medication = await ctx.prisma.medication.findFirst({
        where: {
          id: input.medicationId,
          userId,
        },
      });

      if (!medication) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Medication not found',
        });
      }

      // Create batch
      const batch = await ctx.prisma.medicationBatch.create({
        data: {
          medicationId: input.medicationId,
          quantity: input.quantity,
          expirationDate: input.expirationDate,
          batchNumber: input.batchNumber,
          purchasePrice: input.purchasePrice,
          location: input.location,
          notes: input.notes,
        },
      });

      // Update medication total stock
      const currentStock = medication.stockQuantity || 0;
      const newStock = currentStock + input.quantity;

      await ctx.prisma.medication.update({
        where: { id: input.medicationId },
        data: { stockQuantity: newStock },
      });

      // Record transaction
      await ctx.prisma.inventoryTransaction.create({
        data: {
          medicationId: input.medicationId,
          type: 'purchase',
          quantityChange: input.quantity,
          quantityAfter: newStock,
          reason: 'Compra de novo lote',
          notes: input.batchNumber ? `Lote: ${input.batchNumber}` : undefined,
        },
      });

      return batch;
    }),

  /**
   * Update batch quantity
   */
  updateBatch: protectedProcedure
    .input(
      z.object({
        batchId: z.string(),
        quantity: z.number().int().min(0),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.session.user.id;

      // Get batch with medication
      const batch = await ctx.prisma.medicationBatch.findFirst({
        where: {
          id: input.batchId,
          medication: { userId },
        },
        include: { medication: true },
      });

      if (!batch) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Batch not found',
        });
      }

      const quantityChange = input.quantity - batch.quantity;

      // Update batch
      const updated = await ctx.prisma.medicationBatch.update({
        where: { id: input.batchId },
        data: {
          quantity: input.quantity,
          active: input.quantity > 0,
        },
      });

      // Update medication total stock
      const currentStock = batch.medication.stockQuantity || 0;
      const newStock = currentStock + quantityChange;

      await ctx.prisma.medication.update({
        where: { id: batch.medicationId },
        data: { stockQuantity: newStock },
      });

      return updated;
    }),

  /**
   * Delete batch
   */
  deleteBatch: protectedProcedure
    .input(
      z.object({
        batchId: z.string(),
        reason: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.session.user.id;

      // Get batch
      const batch = await ctx.prisma.medicationBatch.findFirst({
        where: {
          id: input.batchId,
          medication: { userId },
        },
        include: { medication: true },
      });

      if (!batch) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Batch not found',
        });
      }

      // Mark as inactive
      await ctx.prisma.medicationBatch.update({
        where: { id: input.batchId },
        data: { active: false },
      });

      // Update medication stock
      const currentStock = batch.medication.stockQuantity || 0;
      const newStock = Math.max(0, currentStock - batch.quantity);

      await ctx.prisma.medication.update({
        where: { id: batch.medicationId },
        data: { stockQuantity: newStock },
      });

      // Record transaction
      await ctx.prisma.inventoryTransaction.create({
        data: {
          medicationId: batch.medicationId,
          type: 'disposal',
          quantityChange: -batch.quantity,
          quantityAfter: newStock,
          reason: input.reason || 'Lote removido',
        },
      });

      return { success: true };
    }),

  /**
   * Get inventory transactions history
   */
  getTransactions: protectedProcedure
    .input(
      z.object({
        medicationId: z.string().optional(),
        limit: z.number().default(50),
      })
    )
    .query(async ({ ctx, input }) => {
      const userId = ctx.session.user.id;

      const transactions = await ctx.prisma.inventoryTransaction.findMany({
        where: {
          medication: { userId },
          ...(input.medicationId && { medicationId: input.medicationId }),
        },
        include: {
          medication: {
            select: {
              id: true,
              name: true,
              dosage: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: input.limit,
      });

      return transactions;
    }),

  /**
   * Record consumption (when medication is taken)
   * This is called automatically when a dose is marked as taken
   */
  recordConsumption: protectedProcedure
    .input(
      z.object({
        medicationId: z.string(),
        quantity: z.number().int().min(1).default(1),
        logId: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.session.user.id;

      // Verify medication
      const medication = await ctx.prisma.medication.findFirst({
        where: {
          id: input.medicationId,
          userId,
        },
      });

      if (!medication) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Medication not found',
        });
      }

      const currentStock = medication.stockQuantity || 0;
      const newStock = Math.max(0, currentStock - input.quantity);

      // Update stock
      await ctx.prisma.medication.update({
        where: { id: input.medicationId },
        data: { stockQuantity: newStock },
      });

      // Record transaction
      await ctx.prisma.inventoryTransaction.create({
        data: {
          medicationId: input.medicationId,
          type: 'consumption',
          quantityChange: -input.quantity,
          quantityAfter: newStock,
          reason: 'Dose tomada',
          relatedLogId: input.logId,
        },
      });

      return { newStock };
    }),
});

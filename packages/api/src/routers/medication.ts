import { z } from 'zod';
import { router, protectedProcedure } from '../trpc';
import { TRPCError } from '@trpc/server';
import { transformOcrMedications } from '../services/ocr-to-medication';

const medicationInputSchema = z.object({
  name: z.string().min(1),
  dosage: z.string().min(1),
  frequencyType: z.enum(['daily', 'specific_days', 'interval_hours', 'as_needed']),
  frequencyValue: z.record(z.any()),
  timesOfDay: z.array(z.record(z.any())),
  durationType: z.enum(['continuous', 'days', 'until_date']),
  durationValue: z.number().optional(),
  durationEndDate: z.date().optional(),
  administrationRoute: z.string(),
  specialInstructions: z.string().optional(),
  functionDescription: z.string().optional(),
  stockQuantity: z.number().optional(),
  stockAlertThreshold: z.number().optional(),
});

// Schema for OCR medication input (simplified)
const ocrMedicationSchema = z.object({
  name: z.string(),
  dosage: z.string(),
  frequency: z.string(),
  confidence: z.number().optional(),
});

const createManyInputSchema = z.object({
  medications: z.array(ocrMedicationSchema),
});

export const medicationRouter = router({
  // List all active medications
  list: protectedProcedure.query(async ({ ctx }) => {
    const medications = await ctx.prisma.medication.findMany({
      where: {
        userId: ctx.user.id,
        active: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
    return medications;
  }),

  // Get single medication by ID
  getById: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      const medication = await ctx.prisma.medication.findFirst({
        where: {
          id: input.id,
          userId: ctx.user.id,
        },
      });

      if (!medication) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Medication not found' });
      }

      return medication;
    }),

  // Create new medication
  create: protectedProcedure
    .input(medicationInputSchema)
    .mutation(async ({ ctx, input }) => {
      // Check plan limits
      const activeMedications = await ctx.prisma.medication.count({
        where: {
          userId: ctx.user.id,
          active: true,
        },
      });

      if (ctx.user.plan === 'free' && activeMedications >= 8) {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'Você atingiu o limite de medicamentos do plano gratuito. Faça upgrade para adicionar mais.',
        });
      }

      const medication = await ctx.prisma.medication.create({
        data: {
          ...input,
          userId: ctx.user.id,
        },
      });

      return medication;
    }),

  // Create multiple medications from OCR (bulk create)
  createMany: protectedProcedure
    .input(createManyInputSchema)
    .mutation(async ({ ctx, input }) => {
      console.log(`📝 Creating ${input.medications.length} medications from OCR...`);

      // Check plan limits
      const activeMedications = await ctx.prisma.medication.count({
        where: {
          userId: ctx.user.id,
          active: true,
        },
      });

      const newTotal = activeMedications + input.medications.length;
      const limit = ctx.user.plan === 'free' ? 8 : ctx.user.plan === 'premium' ? 50 : 200;
      const availableSlots = Math.max(0, limit - activeMedications);

      if (newTotal > limit) {
        const planName = ctx.user.plan === 'free' ? 'gratuito' : ctx.user.plan === 'premium' ? 'Premium' : 'Família';
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: `Você atingiu o limite de ${limit} medicamentos do plano ${planName}. Você tem ${activeMedications} medicamento(s) e está tentando adicionar ${input.medications.length}. Você pode adicionar apenas mais ${availableSlots} medicamento(s).`,
        });
      }

      // Transform OCR data to Medication schema
      const transformedMedications = transformOcrMedications(
        input.medications,
        ctx.user.id
      );

      console.log('✅ Transformed medications:', transformedMedications.length);

      // Create all medications in a transaction
      const createdMedications = await ctx.prisma.$transaction(
        transformedMedications.map(med =>
          ctx.prisma.medication.create({
            data: med,
          })
        )
      );

      console.log(`✅ Created ${createdMedications.length} medications successfully`);

      return {
        medications: createdMedications,
        count: createdMedications.length,
      };
    }),

  // Update medication
  update: protectedProcedure
    .input(
      z.object({
        id: z.string().uuid(),
        data: medicationInputSchema.partial(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const medication = await ctx.prisma.medication.findFirst({
        where: {
          id: input.id,
          userId: ctx.user.id,
        },
      });

      if (!medication) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Medication not found' });
      }

      const updated = await ctx.prisma.medication.update({
        where: { id: input.id },
        data: input.data,
      });

      return updated;
    }),

  // Soft delete (mark as inactive)
  delete: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      const medication = await ctx.prisma.medication.findFirst({
        where: {
          id: input.id,
          userId: ctx.user.id,
        },
      });

      if (!medication) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Medication not found' });
      }

      await ctx.prisma.medication.update({
        where: { id: input.id },
        data: { active: false },
      });

      return { success: true };
    }),

  // Get today's schedule
  getTodaySchedule: protectedProcedure.query(async ({ ctx }) => {
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const endOfDay = new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000);

    const logs = await ctx.prisma.medicationLog.findMany({
      where: {
        userId: ctx.user.id,
        scheduledTime: {
          gte: startOfDay,
          lt: endOfDay,
        },
      },
      include: {
        medication: true,
      },
      orderBy: {
        scheduledTime: 'asc',
      },
    });

    return logs;
  }),
});


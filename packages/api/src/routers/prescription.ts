import { z } from 'zod';
import { router, protectedProcedure } from '../trpc';
import { processPrescription } from '../services/ocr';
import { TRPCError } from '@trpc/server';

export const prescriptionRouter = router({
  // Upload e processar receita
  process: protectedProcedure
    .input(
      z.object({
        imageUrl: z.string().min(1), // Accept both URLs and data URLs
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        // Verificar limite do plano free (3 OCRs/mês)
        const usageLimit = await ctx.prisma.usageLimit.findUnique({
          where: { userId: ctx.user.id },
        });

        if (ctx.user.plan === 'free') {
          const now = new Date();
          const lastReset = usageLimit?.lastOcrReset || new Date(now.getFullYear(), now.getMonth(), 1);
          const isNewMonth = now.getMonth() !== lastReset.getMonth();

          if (isNewMonth) {
            // Reset do mês
            await ctx.prisma.usageLimit.upsert({
              where: { userId: ctx.user.id },
              create: {
                userId: ctx.user.id,
                ocrUsageMonth: 0,
                lastOcrReset: now,
              },
              update: {
                ocrUsageMonth: 0,
                lastOcrReset: now,
              },
            });
          } else if ((usageLimit?.ocrUsageMonth || 0) >= 3) {
            throw new TRPCError({
              code: 'FORBIDDEN',
              message: 'Você atingiu o limite de 3 receitas por mês do plano gratuito. Faça upgrade para escanear mais receitas.',
            });
          }
        }

        // Processar receita
        const result = await processPrescription(input.imageUrl);

        // Salvar receita no banco
        const prescription = await ctx.prisma.prescription.create({
          data: {
            userId: ctx.user.id,
            imageUrl: input.imageUrl,
            extractedText: result.rawText,
            ocrConfidence: result.confidence,
            processed: result.medications.length > 0,
            date: result.date ? new Date(result.date) : new Date(),
            doctorName: result.doctorName,
          },
        });

        // Atualizar contador de uso
        await ctx.prisma.usageLimit.upsert({
          where: { userId: ctx.user.id },
          create: {
            userId: ctx.user.id,
            ocrUsageMonth: 1,
            lastOcrReset: new Date(),
          },
          update: {
            ocrUsageMonth: { increment: 1 },
          },
        });

        return {
          prescription,
          medications: result.medications,
        };
      } catch (error) {
        if (error instanceof TRPCError) {
          throw error;
        }
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: `Erro ao processar receita: ${error instanceof Error ? error.message : 'Erro desconhecido'}`,
        });
      }
    }),

  // Listar receitas do usuário
  list: protectedProcedure.query(async ({ ctx }) => {
    const prescriptions = await ctx.prisma.prescription.findMany({
      where: {
        userId: ctx.user.id,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return prescriptions;
  }),

  // Obter receita por ID
  getById: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(async ({ ctx, input }) => {
      const prescription = await ctx.prisma.prescription.findFirst({
        where: {
          id: input.id,
          userId: ctx.user.id,
        },
      });

      if (!prescription) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Receita não encontrada' });
      }

      return prescription;
    }),

  // Deletar receita
  delete: protectedProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      const prescription = await ctx.prisma.prescription.findFirst({
        where: {
          id: input.id,
          userId: ctx.user.id,
        },
      });

      if (!prescription) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Receita não encontrada' });
      }

      await ctx.prisma.prescription.delete({
        where: { id: input.id },
      });

      return { success: true };
    }),
});


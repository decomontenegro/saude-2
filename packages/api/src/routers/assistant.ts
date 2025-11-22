import { z } from 'zod';
import { router, protectedProcedure } from '../trpc';
import { processUserMessage, validateMedicationIntent, type MedicationIntent } from '../services/aiAssistant';
import { TRPCError } from '@trpc/server';

export const assistantRouter = router({
  // Processar mensagem do usuário
  chat: protectedProcedure
    .input(
      z.object({
        message: z.string().min(1),
        conversationId: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      try {
        // TODO: Recuperar histórico da conversa se conversationId fornecido
        const history: Array<{ role: 'user' | 'assistant'; content: string }> = [];

        const response = await processUserMessage(input.message, history);

        return response;
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: `Erro ao processar mensagem: ${error instanceof Error ? error.message : 'Erro desconhecido'}`,
        });
      }
    }),

  // Confirmar e salvar medicamento do assistente
  confirmMedication: protectedProcedure
    .input(
      z.object({
        name: z.string().min(1),
        dosage: z.string().min(1),
        times: z.array(
          z.object({
            time: z.string(),
            period: z.string(),
            instruction: z.string().optional(),
          })
        ),
        frequency: z.enum(['daily', 'specific_days', 'interval_hours', 'as_needed']),
        duration: z.enum(['continuous', 'days', 'until_date']),
        durationValue: z.number().optional(),
        administrationRoute: z.string().optional(),
        specialInstructions: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Validar intent
      const validation = validateMedicationIntent(input as MedicationIntent);
      if (!validation.valid) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: validation.errors.join(', '),
        });
      }

      // Verificar limite do plano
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

      // Criar medicamento
      const medication = await ctx.prisma.medication.create({
        data: {
          userId: ctx.user.id,
          name: input.name,
          dosage: input.dosage,
          frequencyType: input.frequency,
          frequencyValue: {},
          timesOfDay: input.times,
          durationType: input.duration,
          durationValue: input.durationValue,
          administrationRoute: input.administrationRoute || 'oral',
          specialInstructions: input.specialInstructions,
        },
      });

      return medication;
    }),
});


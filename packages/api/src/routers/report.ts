import { z } from 'zod';
import { router, protectedProcedure } from '../trpc';

export const reportRouter = router({
  // Gerar dados do relatório para um período específico
  generateReportData: protectedProcedure
    .input(
      z.object({
        startDate: z.date(),
        endDate: z.date(),
      })
    )
    .query(async ({ ctx, input }) => {
      const { startDate, endDate } = input;

      // Buscar dados do usuário
      const user = await ctx.prisma.user.findUnique({
        where: { id: ctx.user.id },
        select: {
          id: true,
          name: true,
          email: true,
          birthDate: true,
        },
      });

      if (!user) {
        throw new Error('Usuário não encontrado');
      }

      // Buscar medicamentos ativos no período
      const medications = await ctx.prisma.medication.findMany({
        where: {
          userId: ctx.user.id,
          active: true,
          OR: [
            {
              durationType: 'continuous',
            },
            {
              durationType: 'days',
              createdAt: {
                lte: endDate,
              },
            },
            {
              durationType: 'until_date',
              durationEndDate: {
                gte: startDate,
              },
            },
          ],
        },
        orderBy: {
          name: 'asc',
        },
      });

      // Buscar logs do período
      const logs = await ctx.prisma.medicationLog.findMany({
        where: {
          userId: ctx.user.id,
          scheduledTime: {
            gte: startDate,
            lte: endDate,
          },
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
        orderBy: {
          scheduledTime: 'asc',
        },
      });

      // Calcular estatísticas gerais
      const totalDoses = logs.length;
      const takenDoses = logs.filter((log) => log.status === 'taken').length;
      const skippedDoses = logs.filter((log) => log.status === 'skipped').length;
      const pendingDoses = logs.filter((log) => log.status === 'pending').length;
      const adherenceRate = totalDoses > 0 ? Math.round((takenDoses / totalDoses) * 100) : 0;

      // Calcular estatísticas por medicamento
      const medicationStats = medications.map((medication) => {
        const medicationLogs = logs.filter((log) => log.medicationId === medication.id);
        const medTotal = medicationLogs.length;
        const medTaken = medicationLogs.filter((log) => log.status === 'taken').length;
        const medAdherence = medTotal > 0 ? Math.round((medTaken / medTotal) * 100) : 0;

        return {
          id: medication.id,
          name: medication.name,
          dosage: medication.dosage,
          totalDoses: medTotal,
          takenDoses: medTaken,
          skippedDoses: medicationLogs.filter((log) => log.status === 'skipped').length,
          adherenceRate: medAdherence,
        };
      });

      // Buscar notas diárias do período
      const dailyNotes = await ctx.prisma.dailyNote.findMany({
        where: {
          userId: ctx.user.id,
          date: {
            gte: startDate,
            lte: endDate,
          },
        },
        orderBy: {
          date: 'asc',
        },
      });

      // Calcular distribuição de adesão por dia
      const daysInPeriod = Math.ceil(
        (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)
      );
      const dailyAdherence: Array<{ date: Date; adherenceRate: number }> = [];

      for (let i = 0; i <= daysInPeriod; i++) {
        const currentDate = new Date(startDate);
        currentDate.setDate(currentDate.getDate() + i);
        currentDate.setHours(0, 0, 0, 0);

        const nextDate = new Date(currentDate);
        nextDate.setDate(nextDate.getDate() + 1);

        const dayLogs = logs.filter(
          (log) => log.scheduledTime >= currentDate && log.scheduledTime < nextDate
        );
        const dayTaken = dayLogs.filter((log) => log.status === 'taken').length;
        const dayAdherence = dayLogs.length > 0 ? Math.round((dayTaken / dayLogs.length) * 100) : 0;

        dailyAdherence.push({
          date: currentDate,
          adherenceRate: dayAdherence,
        });
      }

      // Buscar streak atual
      const streak = await ctx.prisma.userStreak.findUnique({
        where: { userId: ctx.user.id },
      });

      return {
        user: {
          name: user.name,
          email: user.email,
          birthDate: user.birthDate,
        },
        period: {
          startDate,
          endDate,
          days: daysInPeriod + 1,
        },
        summary: {
          totalMedications: medications.length,
          totalDoses,
          takenDoses,
          skippedDoses,
          pendingDoses,
          adherenceRate,
          currentStreak: streak?.currentStreak || 0,
          longestStreak: streak?.longestStreak || 0,
        },
        medications: medicationStats,
        dailyAdherence,
        dailyNotes: dailyNotes.map((note) => ({
          date: note.date,
          mood: note.mood,
          notes: note.notes,
          symptoms: note.symptoms,
          sideEffects: note.sideEffects,
        })),
      };
    }),
});



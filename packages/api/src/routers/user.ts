import { z } from 'zod';
import { router, publicProcedure, protectedProcedure } from '../trpc';

export const userRouter = router({
  // Get current user profile
  me: protectedProcedure.query(async ({ ctx }) => {
    return ctx.user;
  }),

  // Update user profile
  update: protectedProcedure
    .input(
      z.object({
        name: z.string().optional(),
        photoUrl: z.string().url().optional(),
        birthDate: z.date().optional(),
        interfaceMode: z.enum(['default', 'simple', 'caregiver']).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const updatedUser = await ctx.prisma.user.update({
        where: { id: ctx.user.id },
        data: input,
      });
      return updatedUser;
    }),

  // Get user statistics
  getStats: protectedProcedure.query(async ({ ctx }) => {
    const now = new Date();
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    // Total de medicamentos ativos
    const totalMedications = await ctx.prisma.medication.count({
      where: {
        userId: ctx.user.id,
        active: true,
      },
    });

    // Taxa de adesão dos últimos 7 dias
    const logs = await ctx.prisma.medicationLog.findMany({
      where: {
        userId: ctx.user.id,
        scheduledTime: {
          gte: sevenDaysAgo,
        },
      },
    });

    const takenLogs = logs.filter((log) => log.status === 'taken');
    const adherenceRate = logs.length > 0 ? (takenLogs.length / logs.length) * 100 : 0;

    // Streak atual
    const streak = await ctx.prisma.userStreak.findUnique({
      where: { userId: ctx.user.id },
    });

    return {
      totalMedications,
      adherenceRate: Math.round(adherenceRate),
      currentStreak: streak?.currentStreak || 0,
      longestStreak: streak?.longestStreak || 0,
    };
  }),

  // Get user achievements
  getAchievements: protectedProcedure.query(async ({ ctx }) => {
    const achievements = await ctx.prisma.achievement.findMany({
      where: { userId: ctx.user.id },
      orderBy: { unlockedAt: 'desc' },
    });

    return achievements;
  }),

  // Generate report
  generateReport: protectedProcedure
    .input(
      z.object({
        days: z.number().default(30),
      })
    )
    .query(async ({ ctx, input }) => {
      const now = new Date();
      const startDate = new Date(now.getTime() - input.days * 24 * 60 * 60 * 1000);

      // Get user stats
      const totalMedications = await ctx.prisma.medication.count({
        where: {
          userId: ctx.user.id,
          active: true,
        },
      });

      // Get logs
      const logs = await ctx.prisma.medicationLog.findMany({
        where: {
          userId: ctx.user.id,
          scheduledTime: {
            gte: startDate,
          },
        },
        include: {
          medication: true,
        },
      });

      const takenLogs = logs.filter((log) => log.status === 'taken');
      const adherenceRate = logs.length > 0 ? (takenLogs.length / logs.length) * 100 : 0;

      // Get streak
      const streak = await ctx.prisma.userStreak.findUnique({
        where: { userId: ctx.user.id },
      });

      // Get achievements
      const achievements = await ctx.prisma.achievement.findMany({
        where: { userId: ctx.user.id },
      });

      // Build report text
      const report = `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📊 RELATÓRIO DE MEDICAMENTOS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Período: ${input.days} dias
Data: ${now.toLocaleDateString('pt-BR')}

RESUMO GERAL
${'-'.repeat(30)}
Medicamentos ativos: ${totalMedications}
Taxa de adesão: ${Math.round(adherenceRate)}%
Doses tomadas: ${takenLogs.length}/${logs.length}
Streak atual: ${streak?.currentStreak || 0} dias
Recorde: ${streak?.longestStreak || 0} dias

CONQUISTAS DESBLOQUEADAS
${'-'.repeat(30)}
Total: ${achievements.length} conquistas

${achievements.length > 0 ? achievements.map((a) => `• ${a.type}`).join('\n') : 'Nenhuma conquista ainda'}

MEDICAMENTOS
${'-'.repeat(30)}
${totalMedications > 0 ? '• ' + totalMedications + ' medicamento(s) ativo(s)' : 'Nenhum medicamento cadastrado'}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🏥 Health Med - Gerado automaticamente
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
`;

      return {
        report,
        stats: {
          totalMedications,
          adherenceRate: Math.round(adherenceRate),
          taken: takenLogs.length,
          total: logs.length,
          currentStreak: streak?.currentStreak || 0,
          longestStreak: streak?.longestStreak || 0,
          achievements: achievements.length,
        },
      };
    }),

  // Delete account
  deleteAccount: protectedProcedure.mutation(async ({ ctx }) => {
    // This will cascade delete all related data
    await ctx.prisma.user.delete({
      where: { id: ctx.user.id },
    });
    return { success: true };
  }),
});


import { z } from 'zod';
import { router, protectedProcedure } from '../trpc';
import type { PrismaClient } from '@prisma/client';

export const medicationLogRouter = router({
  // Mark medication as taken
  markAsTaken: protectedProcedure
    .input(
      z.object({
        medicationId: z.string().uuid(),
        scheduledTime: z.date(),
        mood: z.number().min(1).max(4).optional(),
        notes: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const log = await ctx.prisma.medicationLog.create({
        data: {
          medicationId: input.medicationId,
          userId: ctx.user.id,
          scheduledTime: input.scheduledTime,
          takenAt: new Date(),
          status: 'taken',
          mood: input.mood,
          notes: input.notes,
        },
      });

      // Update streak
      await updateUserStreak(ctx.user.id, ctx.prisma);

      return log;
    }),

  // Mark medication as skipped
  markAsSkipped: protectedProcedure
    .input(
      z.object({
        medicationId: z.string().uuid(),
        scheduledTime: z.date(),
        skipReason: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const log = await ctx.prisma.medicationLog.create({
        data: {
          medicationId: input.medicationId,
          userId: ctx.user.id,
          scheduledTime: input.scheduledTime,
          status: 'skipped',
          skipReason: input.skipReason,
        },
      });

      return log;
    }),

  // Get logs for a specific date
  listForDate: protectedProcedure
    .input(
      z.object({
        date: z.string(), // ISO date string YYYY-MM-DD
      })
    )
    .query(async ({ ctx, input }) => {
      const date = new Date(input.date);
      const startOfDay = new Date(date.getFullYear(), date.getMonth(), date.getDate());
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

  // Get logs for a specific date range
  getByDateRange: protectedProcedure
    .input(
      z.object({
        startDate: z.coerce.date(),
        endDate: z.coerce.date(),
      })
    )
    .query(async ({ ctx, input }) => {
      const logs = await ctx.prisma.medicationLog.findMany({
        where: {
          userId: ctx.user.id,
          scheduledTime: {
            gte: input.startDate,
            lte: input.endDate,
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

  // Get adherence statistics
  getAdherenceStats: protectedProcedure
    .input(
      z.object({
        days: z.number().default(7),
      })
    )
    .query(async ({ ctx, input }) => {
      const now = new Date();
      const startDate = new Date(now.getTime() - input.days * 24 * 60 * 60 * 1000);

      const logs = await ctx.prisma.medicationLog.findMany({
        where: {
          userId: ctx.user.id,
          scheduledTime: {
            gte: startDate,
          },
        },
      });

      const totalLogs = logs.length;
      const takenLogs = logs.filter((log) => log.status === 'taken').length;
      const skippedLogs = logs.filter((log) => log.status === 'skipped').length;
      const pendingLogs = logs.filter((log) => log.status === 'pending').length;

      const adherenceRate = totalLogs > 0 ? (takenLogs / totalLogs) * 100 : 0;

      return {
        totalLogs,
        takenLogs,
        skippedLogs,
        pendingLogs,
        adherenceRate: Math.round(adherenceRate),
      };
    }),

  // Get detailed insights for dashboard
  getInsights: protectedProcedure
    .input(
      z.object({
        days: z.number().default(7),
      })
    )
    .query(async ({ ctx, input }) => {
      const now = new Date();
      const startDate = new Date(now.getTime() - input.days * 24 * 60 * 60 * 1000);

      // Get all logs for the period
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
        orderBy: {
          scheduledTime: 'desc',
        },
      });

      // Daily adherence for charting
      const dailyAdherence: { date: string; taken: number; total: number; rate: number }[] = [];
      for (let i = input.days - 1; i >= 0; i--) {
        const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
        const dayStart = new Date(date.getFullYear(), date.getMonth(), date.getDate());
        const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);

        const dayLogs = logs.filter(
          (log) => log.scheduledTime >= dayStart && log.scheduledTime < dayEnd
        );

        const taken = dayLogs.filter((log) => log.status === 'taken').length;
        const total = dayLogs.length;

        dailyAdherence.push({
          date: dayStart.toISOString().split('T')[0],
          taken,
          total,
          rate: total > 0 ? Math.round((taken / total) * 100) : 0,
        });
      }

      // Medication-specific adherence
      const medicationStats = new Map<string, { name: string; taken: number; total: number }>();
      logs.forEach((log) => {
        const key = log.medicationId;
        const existing = medicationStats.get(key) || {
          name: log.medication.name,
          taken: 0,
          total: 0,
        };
        existing.total++;
        if (log.status === 'taken') existing.taken++;
        medicationStats.set(key, existing);
      });

      const medicationAdherence = Array.from(medicationStats.values()).map((stat) => ({
        name: stat.name,
        adherenceRate: stat.total > 0 ? Math.round((stat.taken / stat.total) * 100) : 0,
        taken: stat.taken,
        total: stat.total,
      }));

      // Time of day patterns
      const timePatterns = {
        morning: { taken: 0, total: 0 }, // 6-12
        afternoon: { taken: 0, total: 0 }, // 12-18
        evening: { taken: 0, total: 0 }, // 18-22
        night: { taken: 0, total: 0 }, // 22-6
      };

      logs.forEach((log) => {
        const hour = log.scheduledTime.getHours();
        let period: keyof typeof timePatterns;
        if (hour >= 6 && hour < 12) period = 'morning';
        else if (hour >= 12 && hour < 18) period = 'afternoon';
        else if (hour >= 18 && hour < 22) period = 'evening';
        else period = 'night';

        timePatterns[period].total++;
        if (log.status === 'taken') timePatterns[period].taken++;
      });

      // Recent missed/skipped doses
      const recentMissed = logs
        .filter((log) => log.status === 'skipped' || log.status === 'pending')
        .slice(0, 5)
        .map((log) => ({
          medicationName: log.medication.name,
          scheduledTime: log.scheduledTime,
          status: log.status,
        }));

      // Mood correlation
      const moodData = logs
        .filter((log) => log.mood !== null && log.status === 'taken')
        .map((log) => log.mood!);

      const avgMood = moodData.length > 0
        ? moodData.reduce((sum, mood) => sum + mood, 0) / moodData.length
        : null;

      return {
        dailyAdherence,
        medicationAdherence,
        timePatterns: Object.entries(timePatterns).map(([period, data]) => ({
          period,
          adherenceRate: data.total > 0 ? Math.round((data.taken / data.total) * 100) : 0,
          taken: data.taken,
          total: data.total,
        })),
        recentMissed,
        avgMood: avgMood ? Math.round(avgMood * 10) / 10 : null,
      };
    }),
});

// Helper function to update user streak
async function updateUserStreak(userId: string, prisma: PrismaClient) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  let streak = await prisma.userStreak.findUnique({
    where: { userId },
  });

  if (!streak) {
    // Create initial streak
    streak = await prisma.userStreak.create({
      data: {
        userId,
        currentStreak: 1,
        longestStreak: 1,
        lastCompletedDate: today,
        totalDaysTracked: 1,
      },
    });
    return;
  }

  // Check if today's doses are all completed
  const todayLogs = await prisma.medicationLog.findMany({
    where: {
      userId,
      scheduledTime: {
        gte: today,
        lt: new Date(today.getTime() + 24 * 60 * 60 * 1000),
      },
    },
  });

  const allTaken = todayLogs.every((log) => log.status === 'taken');

  if (allTaken && todayLogs.length > 0) {
    const lastCompleted = streak.lastCompletedDate
      ? new Date(streak.lastCompletedDate)
      : null;

    if (!lastCompleted || lastCompleted < today) {
      const newStreak = streak.currentStreak + 1;
      await prisma.userStreak.update({
        where: { userId },
        data: {
          currentStreak: newStreak,
          longestStreak: Math.max(newStreak, streak.longestStreak),
          lastCompletedDate: today,
          totalDaysTracked: streak.totalDaysTracked + 1,
        },
      });

      // Check for achievements
      if (newStreak === 7) {
        await prisma.achievement.create({
          data: {
            userId,
            type: 'streak_7',
          },
        });
      } else if (newStreak === 30) {
        await prisma.achievement.create({
          data: {
            userId,
            type: 'streak_30',
          },
        });
      }
    }
  }
}


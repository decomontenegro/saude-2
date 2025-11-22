/**
 * Statistics Router - Advanced Charts Data
 *
 * Provides aggregated data for:
 * - Trend Chart (Line): Adherence over time
 * - Heatmap Chart (Bar): Forgotten meds by period
 * - Distribution Chart (Pie): Medications by period
 */

import { z } from 'zod';
import { router, protectedProcedure } from '../trpc';
import { startOfDay, subDays, format, endOfDay } from 'date-fns';

const periodEnum = z.enum(['7d', '30d', '90d', '365d']);

export const statisticsRouter = router({
  /**
   * Get trend data for line chart
   * Returns daily adherence percentage over selected period
   */
  getTrendData: protectedProcedure
    .input(z.object({
      period: periodEnum.default('30d'),
    }))
    .query(async ({ ctx, input }) => {
      const days = parseInt(input.period);
      const endDate = endOfDay(new Date());
      const startDate = startOfDay(subDays(new Date(), days));

      // Get all medication logs in the period
      const logs = await ctx.prisma.medicationLog.findMany({
        where: {
          userId: ctx.user.id,
          scheduledTime: {
            gte: startDate,
            lte: endDate,
          },
        },
        select: {
          scheduledTime: true,
          status: true,
        },
        orderBy: {
          scheduledTime: 'asc',
        },
      });

      // Get all active medications to calculate expected doses
      const medications = await ctx.prisma.medication.findMany({
        where: {
          userId: ctx.user.id,
          active: true,
        },
        select: {
          timesOfDay: true,
          frequencyType: true,
        },
      });

      // Calculate doses per day (simplified - assumes daily)
      const dosesPerDay = medications.reduce((sum, med) => {
        const times = Array.isArray(med.timesOfDay) ? med.timesOfDay : [];
        return sum + times.length;
      }, 0);

      // Group logs by day and calculate adherence
      const dailyData: Array<{ date: string; adesao: number }> = [];

      for (let i = 0; i < days; i++) {
        const currentDate = subDays(new Date(), days - i - 1);
        const dateStart = startOfDay(currentDate);
        const dateEnd = endOfDay(currentDate);

        const dayLogs = logs.filter(log => {
          const logDate = new Date(log.scheduledTime);
          return logDate >= dateStart && logDate <= dateEnd;
        });

        const takenLogs = dayLogs.filter(log => log.status === 'taken').length;
        const totalLogs = Math.max(dayLogs.length, dosesPerDay);
        const adherence = totalLogs > 0 ? Math.round((takenLogs / totalLogs) * 100) : 0;

        dailyData.push({
          date: format(currentDate, 'dd/MM'),
          adesao: adherence,
        });
      }

      // Calculate stats
      const adherenceValues = dailyData.map(d => d.adesao);
      const media = Math.round(
        adherenceValues.reduce((sum, val) => sum + val, 0) / adherenceValues.length
      );
      const melhorDia = Math.max(...adherenceValues);
      const diasPerfeitos = adherenceValues.filter(val => val === 100).length;

      return {
        data: dailyData,
        stats: {
          media,
          melhorDia,
          diasPerfeitos,
        },
      };
    }),

  /**
   * Get heatmap data for bar chart
   * Returns count of forgotten meds by period (morning/afternoon/evening/night)
   */
  getHeatmapData: protectedProcedure
    .input(z.object({
      period: periodEnum.default('30d'),
    }))
    .query(async ({ ctx, input }) => {
      const days = parseInt(input.period);
      const endDate = endOfDay(new Date());
      const startDate = startOfDay(subDays(new Date(), days));

      // Get all logs in period
      const logs = await ctx.prisma.medicationLog.findMany({
        where: {
          userId: ctx.user.id,
          scheduledTime: {
            gte: startDate,
            lte: endDate,
          },
        },
        select: {
          scheduledTime: true,
          status: true,
        },
      });

      // Group by period of day
      const periodCounts = {
        morning: { name: 'Manhã', esquecidos: 0, total: 0 },
        afternoon: { name: 'Tarde', esquecidos: 0, total: 0 },
        evening: { name: 'Noite', esquecidos: 0, total: 0 },
        night: { name: 'Madrugada', esquecidos: 0, total: 0 },
      };

      logs.forEach(log => {
        const hour = new Date(log.scheduledTime).getHours();
        let period: keyof typeof periodCounts;

        if (hour >= 6 && hour < 12) period = 'morning';
        else if (hour >= 12 && hour < 18) period = 'afternoon';
        else if (hour >= 18 && hour < 23) period = 'evening';
        else period = 'night';

        periodCounts[period].total++;
        if (log.status === 'skipped' || log.status === 'pending') {
          periodCounts[period].esquecidos++;
        }
      });

      return Object.values(periodCounts).map(p => ({
        periodo: p.name,
        esquecidos: p.esquecidos,
        total: p.total,
      }));
    }),

  /**
   * Get distribution data for pie chart
   * Returns percentage of medications by period
   */
  getDistributionData: protectedProcedure
    .query(async ({ ctx }) => {
      // Get all active medications with their times
      const medications = await ctx.prisma.medication.findMany({
        where: {
          userId: ctx.user.id,
          active: true,
        },
        select: {
          timesOfDay: true,
        },
      });

      // Count medications by period
      const periodCounts = {
        morning: 0,
        afternoon: 0,
        evening: 0,
        night: 0,
      };

      medications.forEach(med => {
        const times = Array.isArray(med.timesOfDay) ? med.timesOfDay : [];
        times.forEach((timeSlot: { period?: string }) => {
          const period = timeSlot.period as keyof typeof periodCounts;
          if (period && periodCounts[period] !== undefined) {
            periodCounts[period]++;
          }
        });
      });

      const total = Object.values(periodCounts).reduce((sum, count) => sum + count, 0);

      return [
        {
          periodo: 'Manhã',
          quantidade: periodCounts.morning,
          porcentagem: total > 0 ? Math.round((periodCounts.morning / total) * 100) : 0,
          fill: '#FBBF24', // Amber
        },
        {
          periodo: 'Tarde',
          quantidade: periodCounts.afternoon,
          porcentagem: total > 0 ? Math.round((periodCounts.afternoon / total) * 100) : 0,
          fill: '#60A5FA', // Sky blue
        },
        {
          periodo: 'Noite',
          quantidade: periodCounts.evening,
          porcentagem: total > 0 ? Math.round((periodCounts.evening / total) * 100) : 0,
          fill: '#818CF8', // Indigo
        },
        {
          periodo: 'Madrugada',
          quantidade: periodCounts.night,
          porcentagem: total > 0 ? Math.round((periodCounts.night / total) * 100) : 0,
          fill: '#A78BFA', // Purple
        },
      ].filter(item => item.quantidade > 0); // Only show periods with medications
    }),
});

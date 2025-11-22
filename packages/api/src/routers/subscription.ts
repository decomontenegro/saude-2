/**
 * Subscription Router
 * Handles subscription-related operations
 */

import { z } from 'zod';
import { router, protectedProcedure } from '../trpc';
import { TRPCError } from '@trpc/server';

export const subscriptionRouter = router({
  /**
   * Get current user's subscription info
   */
  getCurrent: protectedProcedure.query(async ({ ctx }) => {
    const user = await ctx.prisma.user.findUnique({
      where: { id: ctx.user.id },
      select: {
        plan: true,
        subscriptionStatus: true,
        subscriptionExpiresAt: true,
        revenueCatUserId: true,
      },
    });

    if (!user) {
      throw new TRPCError({
        code: 'NOT_FOUND',
        message: 'User not found',
      });
    }

    return {
      plan: user.plan,
      status: user.subscriptionStatus || 'free',
      expiresAt: user.subscriptionExpiresAt,
      isActive: user.plan !== 'free' && user.subscriptionStatus === 'active',
    };
  }),

  /**
   * Sync subscription from RevenueCat webhook
   * This should be called by RevenueCat webhooks
   */
  syncFromRevenueCat: protectedProcedure
    .input(
      z.object({
        userId: z.string(),
        plan: z.enum(['free', 'premium', 'family']),
        status: z.enum(['active', 'cancelled', 'expired', 'trial']),
        expiresAt: z.date().nullable(),
        productId: z.string().nullable(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Verify user is updating their own subscription or is admin
      if (ctx.user.id !== input.userId) {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'Cannot update another user subscription',
        });
      }

      const updatedUser = await ctx.prisma.user.update({
        where: { id: input.userId },
        data: {
          plan: input.plan,
          subscriptionStatus: input.status,
          subscriptionExpiresAt: input.expiresAt,
          subscriptionProductId: input.productId,
        },
      });

      return {
        success: true,
        plan: updatedUser.plan,
      };
    }),

  /**
   * Check if user can access a feature
   */
  canAccessFeature: protectedProcedure
    .input(z.object({ feature: z.string() }))
    .query(async ({ ctx, input }) => {
      const user = await ctx.prisma.user.findUnique({
        where: { id: ctx.user.id },
        select: { plan: true, subscriptionStatus: true },
      });

      if (!user) {
        return { canAccess: false };
      }

      // Feature gate logic
      const featureGates: Record<string, Array<'free' | 'premium' | 'family'>> = {
        // Free features
        basic_medication: ['free', 'premium', 'family'],
        basic_reminders: ['free', 'premium', 'family'],
        basic_history: ['free', 'premium', 'family'],

        // Premium features
        unlimited_medications: ['premium', 'family'],
        advanced_analytics: ['premium', 'family'],
        pdf_reports: ['premium', 'family'],
        ai_assistant: ['premium', 'family'],
        custom_themes: ['premium', 'family'],
        priority_support: ['premium', 'family'],

        // Family features
        caregiver_mode: ['family'],
        multi_patient: ['family'],
        family_sharing: ['family'],
      };

      const allowedPlans = featureGates[input.feature] || ['free', 'premium', 'family'];
      const isActive = user.plan !== 'free' && user.subscriptionStatus === 'active';

      const canAccess = isActive
        ? allowedPlans.includes(user.plan)
        : allowedPlans.includes('free');

      return {
        canAccess,
        currentPlan: user.plan,
        requiredPlans: allowedPlans,
      };
    }),

  /**
   * Get usage limits for current plan
   */
  getUsageLimits: protectedProcedure.query(async ({ ctx }) => {
    const user = await ctx.prisma.user.findUnique({
      where: { id: ctx.user.id },
      select: { plan: true },
    });

    if (!user) {
      throw new TRPCError({
        code: 'NOT_FOUND',
        message: 'User not found',
      });
    }

    // Define limits per plan
    const limits = {
      free: {
        maxMedications: 5,
        maxCaregivers: 0,
        maxPatients: 0,
        canExportPDF: false,
        canUseAI: false,
        canCustomizeTheme: false,
      },
      premium: {
        maxMedications: -1, // Unlimited
        maxCaregivers: 0,
        maxPatients: 0,
        canExportPDF: true,
        canUseAI: true,
        canCustomizeTheme: true,
      },
      family: {
        maxMedications: -1, // Unlimited
        maxCaregivers: 5,
        maxPatients: 10,
        canExportPDF: true,
        canUseAI: true,
        canCustomizeTheme: true,
      },
    };

    return limits[user.plan];
  }),

  /**
   * Get current usage stats
   */
  getUsageStats: protectedProcedure.query(async ({ ctx }) => {
    const [medicationCount, caregiverCount, patientCount] = await Promise.all([
      ctx.prisma.medication.count({
        where: { userId: ctx.user.id },
      }),
      ctx.prisma.caregiver.count({
        where: { patientId: ctx.user.id },
      }),
      ctx.prisma.caregiver.count({
        where: { caregiverId: ctx.user.id },
      }),
    ]);

    return {
      medicationCount,
      caregiverCount,
      patientCount,
    };
  }),
});

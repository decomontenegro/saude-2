import { z } from 'zod';
import { router, protectedProcedure } from '../trpc';
import { TRPCError } from '@trpc/server';
import { randomBytes } from 'crypto';

export const caregiverRouter = router({
  // Criar convite para cuidador
  createInvite: protectedProcedure
    .input(
      z.object({
        caregiverEmail: z.string().email(),
        permissionLevel: z.enum(['view', 'edit', 'notify']).default('view'),
      })
    )
    .mutation(async ({ ctx, input }) => {
      // Verificar se o cuidador existe
      const caregiver = await ctx.prisma.user.findUnique({
        where: { email: input.caregiverEmail },
      });

      if (!caregiver) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Usuário com este email não encontrado',
        });
      }

      if (caregiver.id === ctx.user.id) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Você não pode ser cuidador de si mesmo',
        });
      }

      // Verificar se já existe relação
      const existingRelation = await ctx.prisma.caregiver.findUnique({
        where: {
          patientId_caregiverId: {
            patientId: ctx.user.id,
            caregiverId: caregiver.id,
          },
        },
      });

      if (existingRelation) {
        throw new TRPCError({
          code: 'CONFLICT',
          message: 'Este cuidador já foi convidado',
        });
      }

      // Gerar token único
      const inviteToken = randomBytes(32).toString('hex');

      // Criar convite
      const invite = await ctx.prisma.caregiver.create({
        data: {
          patientId: ctx.user.id,
          caregiverId: caregiver.id,
          permissionLevel: input.permissionLevel,
          inviteToken,
        },
        include: {
          caregiver: {
            select: {
              id: true,
              name: true,
              email: true,
              photoUrl: true,
            },
          },
        },
      });

      return {
        inviteToken,
        caregiver: invite.caregiver,
        permissionLevel: invite.permissionLevel,
      };
    }),

  // Aceitar convite por token
  acceptInvite: protectedProcedure
    .input(
      z.object({
        inviteToken: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const invite = await ctx.prisma.caregiver.findUnique({
        where: { inviteToken: input.inviteToken },
        include: {
          patient: {
            select: {
              id: true,
              name: true,
              email: true,
              photoUrl: true,
            },
          },
        },
      });

      if (!invite) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Convite não encontrado ou inválido',
        });
      }

      if (invite.accepted) {
        throw new TRPCError({
          code: 'BAD_REQUEST',
          message: 'Este convite já foi aceito',
        });
      }

      if (invite.caregiverId !== ctx.user.id) {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'Este convite não é para você',
        });
      }

      // Aceitar convite
      const acceptedInvite = await ctx.prisma.caregiver.update({
        where: { id: invite.id },
        data: {
          accepted: true,
          acceptedAt: new Date(),
          inviteToken: null, // Remover token após aceitar
        },
        include: {
          patient: {
            select: {
              id: true,
              name: true,
              email: true,
              photoUrl: true,
            },
          },
        },
      });

      return acceptedInvite;
    }),

  // Listar pacientes que o usuário cuida
  listPatients: protectedProcedure.query(async ({ ctx }) => {
    const caregivers = await ctx.prisma.caregiver.findMany({
      where: {
        caregiverId: ctx.user.id,
        accepted: true,
      },
      include: {
        patient: {
          select: {
            id: true,
            name: true,
            email: true,
            photoUrl: true,
            birthDate: true,
          },
        },
      },
      orderBy: {
        acceptedAt: 'desc',
      },
    });

    // Buscar estatísticas de adesão para cada paciente
    const patientsWithStats = await Promise.all(
      caregivers.map(async (caregiver) => {
        const now = new Date();
        const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

        // Contar medicamentos ativos
        const activeMedications = await ctx.prisma.medication.count({
          where: {
            userId: caregiver.patientId,
            active: true,
          },
        });

        // Calcular taxa de adesão da semana
        const logs = await ctx.prisma.medicationLog.findMany({
          where: {
            userId: caregiver.patientId,
            scheduledTime: {
              gte: sevenDaysAgo,
            },
          },
        });

        const takenLogs = logs.filter((log) => log.status === 'taken');
        const adherenceRate =
          logs.length > 0 ? Math.round((takenLogs.length / logs.length) * 100) : 0;

        // Últimas doses não tomadas (últimas 24h)
        const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
        const missedDoses = await ctx.prisma.medicationLog.count({
          where: {
            userId: caregiver.patientId,
            scheduledTime: {
              gte: yesterday,
            },
            status: {
              in: ['pending', 'skipped', 'delayed'],
            },
          },
        });

        return {
          ...caregiver,
          stats: {
            activeMedications,
            adherenceRate,
            missedDosesLast24h: missedDoses,
          },
        };
      })
    );

    return patientsWithStats;
  }),

  // Listar cuidadores do usuário
  listCaregivers: protectedProcedure.query(async ({ ctx }) => {
    const caregivers = await ctx.prisma.caregiver.findMany({
      where: {
        patientId: ctx.user.id,
      },
      include: {
        caregiver: {
          select: {
            id: true,
            name: true,
            email: true,
            photoUrl: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return caregivers;
  }),

  // Obter detalhes de um paciente (para cuidador ver)
  getPatientDetails: protectedProcedure
    .input(
      z.object({
        patientId: z.string(),
      })
    )
    .query(async ({ ctx, input }) => {
      // Verificar se o usuário tem permissão para ver este paciente
      const caregiver = await ctx.prisma.caregiver.findUnique({
        where: {
          patientId_caregiverId: {
            patientId: input.patientId,
            caregiverId: ctx.user.id,
          },
        },
      });

      if (!caregiver || !caregiver.accepted) {
        throw new TRPCError({
          code: 'FORBIDDEN',
          message: 'Você não tem permissão para ver este paciente',
        });
      }

      // Buscar dados do paciente
      const patient = await ctx.prisma.user.findUnique({
        where: { id: input.patientId },
        select: {
          id: true,
          name: true,
          email: true,
          photoUrl: true,
          birthDate: true,
        },
      });

      if (!patient) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Paciente não encontrado',
        });
      }

      // Buscar medicamentos ativos
      const medications = await ctx.prisma.medication.findMany({
        where: {
          userId: input.patientId,
          active: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
      });

      // Buscar logs recentes (últimos 7 dias)
      const now = new Date();
      const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

      const logs = await ctx.prisma.medicationLog.findMany({
        where: {
          userId: input.patientId,
          scheduledTime: {
            gte: sevenDaysAgo,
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
          scheduledTime: 'desc',
        },
      });

      // Calcular estatísticas
      const takenLogs = logs.filter((log) => log.status === 'taken');
      const adherenceRate =
        logs.length > 0 ? Math.round((takenLogs.length / logs.length) * 100) : 0;

      // Streak
      const streak = await ctx.prisma.userStreak.findUnique({
        where: { userId: input.patientId },
      });

      return {
        patient,
        medications,
        logs,
        stats: {
          adherenceRate,
          currentStreak: streak?.currentStreak || 0,
          longestStreak: streak?.longestStreak || 0,
        },
        permissionLevel: caregiver.permissionLevel,
      };
    }),

  // Atualizar permissões de um cuidador
  updatePermissions: protectedProcedure
    .input(
      z.object({
        caregiverId: z.string(),
        permissionLevel: z.enum(['view', 'edit', 'notify']),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const caregiver = await ctx.prisma.caregiver.findUnique({
        where: {
          patientId_caregiverId: {
            patientId: ctx.user.id,
            caregiverId: input.caregiverId,
          },
        },
      });

      if (!caregiver) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Cuidador não encontrado',
        });
      }

      const updated = await ctx.prisma.caregiver.update({
        where: { id: caregiver.id },
        data: {
          permissionLevel: input.permissionLevel,
        },
        include: {
          caregiver: {
            select: {
              id: true,
              name: true,
              email: true,
              photoUrl: true,
            },
          },
        },
      });

      return updated;
    }),

  // Remover cuidador (paciente remove)
  removeCaregiver: protectedProcedure
    .input(
      z.object({
        caregiverId: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const caregiver = await ctx.prisma.caregiver.findUnique({
        where: {
          patientId_caregiverId: {
            patientId: ctx.user.id,
            caregiverId: input.caregiverId,
          },
        },
      });

      if (!caregiver) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Cuidador não encontrado',
        });
      }

      await ctx.prisma.caregiver.delete({
        where: { id: caregiver.id },
      });

      return { success: true };
    }),

  // Remover paciente (cuidador remove)
  removePatient: protectedProcedure
    .input(
      z.object({
        patientId: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const caregiver = await ctx.prisma.caregiver.findUnique({
        where: {
          patientId_caregiverId: {
            patientId: input.patientId,
            caregiverId: ctx.user.id,
          },
        },
      });

      if (!caregiver) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Paciente não encontrado',
        });
      }

      await ctx.prisma.caregiver.delete({
        where: { id: caregiver.id },
      });

      return { success: true };
    }),

  // Verificar doses não tomadas e retornar alertas para cuidadores
  // Este endpoint pode ser chamado periodicamente ou quando uma dose não é tomada
  getMissedDoseAlerts: protectedProcedure.query(async ({ ctx }) => {
    // Buscar todos os pacientes que o usuário cuida com permissão de notificação
    const caregivers = await ctx.prisma.caregiver.findMany({
      where: {
        caregiverId: ctx.user.id,
        accepted: true,
        permissionLevel: 'notify',
      },
      include: {
        patient: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    const alerts: Array<{
      patientId: string;
      patientName: string;
      missedDoses: Array<{
        medicationId: string;
        medicationName: string;
        scheduledTime: Date;
        hoursLate: number;
      }>;
    }> = [];

    const now = new Date();
    const twoHoursAgo = new Date(now.getTime() - 2 * 60 * 60 * 1000);

    for (const caregiver of caregivers) {
      // Buscar doses não tomadas nas últimas 2 horas
      const missedLogs = await ctx.prisma.medicationLog.findMany({
        where: {
          userId: caregiver.patientId,
          scheduledTime: {
            gte: twoHoursAgo,
            lte: now,
          },
          status: {
            in: ['pending', 'delayed'],
          },
        },
        include: {
          medication: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      });

      if (missedLogs.length > 0) {
        const missedDoses = missedLogs.map((log) => {
          const hoursLate = Math.floor(
            (now.getTime() - log.scheduledTime.getTime()) / (60 * 60 * 1000)
          );
          return {
            medicationId: log.medicationId,
            medicationName: log.medication.name,
            scheduledTime: log.scheduledTime,
            hoursLate,
          };
        });

        alerts.push({
          patientId: caregiver.patientId,
          patientName: caregiver.patient.name,
          missedDoses,
        });
      }
    }

    return alerts;
  }),
});


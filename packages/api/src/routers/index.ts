import { router } from '../trpc';
import { userRouter } from './user';
import { medicationRouter } from './medication';
import { medicationLogRouter } from './medicationLog';
import { prescriptionRouter } from './prescription';
import { assistantRouter } from './assistant';
import { caregiverRouter } from './caregiver';
import { reportRouter } from './report';
import { statisticsRouter } from './statistics';
import { inventoryRouter } from './inventory';
import { subscriptionRouter } from './subscription';

export const appRouter = router({
  user: userRouter,
  medication: medicationRouter,
  medicationLog: medicationLogRouter,
  prescription: prescriptionRouter,
  assistant: assistantRouter,
  caregiver: caregiverRouter,
  report: reportRouter,
  statistics: statisticsRouter,
  inventory: inventoryRouter,
  subscription: subscriptionRouter,
});

export type AppRouter = typeof appRouter;


# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Health Medication Manager** is a React Native medication management app that helps users track medications, receive reminders, and manage treatments. The project uses a **Turborepo monorepo** structure with packages for mobile, API, database, and UI components.

**Key Goals:**
- Help users never forget medications with intelligent OCR scanning and AI assistant
- Provide empathetic reminders and visual progress tracking
- Support 3 interface modes: Default (tech-comfortable), Simple (elderly/low digital literacy), Caregiver (multi-patient dashboard)

## Commands

### Development
```bash
# Start mobile app (from apps/mobile)
npm start                    # Start Expo dev server
npm run ios                  # Run on iOS simulator
npm run android              # Run on Android emulator
npm run web                  # Run on web

# Always use --legacy-peer-deps when installing packages in mobile
npm install <package> --legacy-peer-deps

# From root
npm run dev                  # Run all apps in development
npm run type-check          # TypeScript type checking across monorepo
npm run lint                # Lint all packages
npm run format              # Format code with Prettier
```

### Database (Prisma)
```bash
cd packages/db
npx prisma migrate dev      # Create and apply migration
npx prisma generate         # Generate Prisma Client (required after schema changes)
npx prisma studio           # Open Prisma Studio GUI
npx prisma db push          # Push schema without migration (development)
```

### Troubleshooting
```bash
# Clear Expo cache
cd apps/mobile
npx expo start --clear

# Clean install
rm -rf node_modules apps/*/node_modules packages/*/node_modules
npm install
```

## Architecture

### Monorepo Structure

```
apps/
  mobile/              # React Native + Expo app (iOS/Android)
    src/
      screens/         # Screen components organized by feature
      components/      # Reusable mobile components
      navigation/      # React Navigation setup (stacks for Home, History, Profile)
      lib/             # tRPC and Supabase client setup
      hooks/           # Custom React hooks
      contexts/        # React contexts
      providers/       # App providers (tRPC, QueryClient)
      services/        # Business logic services
      utils/           # Utility functions

packages/
  api/                 # tRPC backend
    src/
      routers/         # tRPC routers (user, medication, medicationLog, prescription, assistant, caregiver, report)
      trpc.ts          # tRPC setup

  db/                  # Prisma ORM
    prisma/
      schema.prisma    # Database schema (PostgreSQL via Supabase)

  ui/                  # Shared design system
    src/
      components/      # Reusable UI components
      theme/           # Theme configuration (3 interface modes)

  config/              # Shared configs (TypeScript, ESLint)
```

### Tech Stack

**Frontend:**
- React Native 0.74 + Expo 51
- TypeScript 5.3+
- NativeWind 4 (Tailwind for React Native)
- React Navigation 6
- React Native Reanimated 3

**Backend:**
- tRPC 10 (type-safe APIs)
- Prisma ORM
- PostgreSQL (Supabase)
- Zod validation
- Superjson serialization

**Key Integrations:**
- Supabase Auth (email/password + OAuth)
- Google Cloud Vision API (OCR for prescriptions)
- OpenAI GPT-4 (conversational assistant)
- Expo Notifications (push notifications)

### Data Model (Prisma Schema)

**Core Tables:**
- `User` - User profile with interfaceMode (default/simple/caregiver) and plan (free/premium/family)
- `Medication` - Medications with complex scheduling (frequencyType, timesOfDay JSON, duration logic)
- `MedicationLog` - Dose tracking (taken/skipped/delayed/pending) with mood and notes
- `Prescription` - OCR scanned prescriptions with extracted text
- `DailyNote` - Daily notes, mood, symptoms, side effects
- `Caregiver` - Patient-caregiver relationships with permission levels
- `UserStreak` - Gamification tracking (current/longest streaks)
- `Achievement` - Unlocked achievements

**Key Relationships:**
- User has many Medications, MedicationLogs, Prescriptions, DailyNotes
- Medication has many MedicationLogs
- User can be both patient and caregiver (self-referential Caregiver table)

### tRPC API Routes

Located in `packages/api/src/routers/`:
- `user` - User profile management
- `medication` - CRUD for medications
- `medicationLog` - Log doses (take/skip)
- `prescription` - OCR prescription scanning
- `assistant` - AI conversational interface
- `caregiver` - Caregiver relationships
- `report` - Generate reports/exports

### Authentication Flow

- Supabase Auth handles authentication
- Mobile app uses `supabase.auth.getSession()` to get access token
- tRPC client (in `apps/mobile/src/lib/trpc.ts`) automatically adds `Bearer` token to headers
- Backend validates token via Supabase Auth

### Navigation Structure

React Navigation with bottom tabs (defined in `apps/mobile/src/navigation/`):
- **HomeStack** - Daily planner, medication list
- **HistoryStack** - Calendar view, historical logs
- **ProfileStack** - User settings, interface mode selection

### Design System (packages/ui)

**Three Interface Modes:**
1. **Default** - Standard density, 16-18px fonts, icons + text
2. **Simple** - Low density, 18-22px fonts, large buttons (48px+), WCAG AAA contrast (for elderly/low digital literacy)
3. **Caregiver** - High density, overview cards, priority alerts (for managing multiple patients)

**Color Palette:**
- Primary: `#78A8CF` (Serenity Blue - calm/trust)
- Secondary: `#A8D5BA` (Soft Green - health/wellness)
- Warning: `#FFC857` (Yellow)
- Error: `#FF6B6B` (Soft Red)
- Success: `#A8D5BA` (Green)
- Background: `#F6F9FB` (Light Gray)

**Key Components:** Button, Input, Card, Checkbox, EmptyState (all mode-aware)

## Development Guidelines

### Adding New Features

1. **API First:** Define tRPC router in `packages/api/src/routers/`
2. **Types:** Zod schemas for validation, inferred TypeScript types
3. **Database:** Update Prisma schema if needed, run `npx prisma migrate dev`
4. **Mobile:** Create screen in `apps/mobile/src/screens/`, use tRPC hooks
5. **UI Components:** Reusable components go in `packages/ui/src/components/`

### Working with Medications

Medication scheduling is complex:
- `frequencyType`: daily | specific_days | interval_hours | as_needed
- `frequencyValue`: JSON object with type-specific data
- `timesOfDay`: JSON array of time slots with periods and instructions
- `durationType`: continuous | days | until_date

Always reference `packages/db/prisma/schema.prisma` for exact structure.

### Interface Mode Considerations

When building UI components:
- Check `user.interfaceMode` from context
- Simple mode: larger text, higher contrast, bigger touch targets
- Caregiver mode: denser layouts, multiple patient views
- Use theme utilities from `packages/ui` for mode-aware styling

### tRPC Usage Pattern

```typescript
// In mobile screens
import { trpc } from '@/lib/trpc';

function MyScreen() {
  const { data, isLoading } = trpc.medication.list.useQuery();
  const createMutation = trpc.medication.create.useMutation();

  // Use data and mutations
}
```

### Common Patterns

- **Authentication:** Check `supabase.auth.getSession()` in `apps/mobile/src/lib/supabase.ts`
- **Error Handling:** tRPC client has custom fetch with fallback for offline/no backend
- **Environment Variables:** Use `EXPO_PUBLIC_*` prefix for client-accessible vars
- **Styling:** NativeWind classes (Tailwind) with theme tokens

## Known Issues & Solutions

### Expo/Metro Cache Issues
Run `npx expo start --clear` when encountering build errors

### Peer Dependency Conflicts
Always use `npm install --legacy-peer-deps` in `apps/mobile`

### React Native Reanimated Errors
Ensure babel config includes reanimated plugin and metro config has reanimated/plugin

### tRPC Connection Errors
Verify `EXPO_PUBLIC_API_URL` is set and backend is running. Client has fallback error handling.

### Prisma Client Not Found
Run `cd packages/db && npx prisma generate` after any schema changes

## Current Implementation Status

**Completed:**
- Monorepo setup with Turborepo
- Prisma schema complete
- tRPC routers structure
- Design system with 3 modes
- Auth screens (Welcome, SignIn, SignUp)
- Supabase Auth integration
- Basic navigation structure

**In Progress/Next:**
- OCR prescription scanning
- Manual medication entry wizard
- AI conversational assistant
- Daily planner with animated checkboxes
- Push notifications
- Calendar-based history view

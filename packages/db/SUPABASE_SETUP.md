# Supabase Setup Guide

Complete guide to set up Supabase for Health Medication Manager.

## Prerequisites

- Node.js 18+ installed
- Supabase account (free tier is fine for development)
- PostgreSQL client (optional, for running SQL directly)

## Step 1: Create Supabase Project

1. Go to [https://supabase.com](https://supabase.com)
2. Click "New Project"
3. Fill in:
   - **Name**: health-medication-manager
   - **Database Password**: (save this securely!)
   - **Region**: Choose closest to your users
4. Click "Create new project"
5. Wait ~2 minutes for project setup

## Step 2: Get Connection Details

1. In Supabase Dashboard, go to **Settings** > **Database**
2. Find the **Connection string** section
3. Copy the **Connection pooling** string (URI format)
4. Replace `[YOUR-PASSWORD]` with your database password

## Step 3: Configure Environment Variables

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

2. Fill in your `.env` file:

```env
# Database (from Step 2)
DATABASE_URL="postgresql://postgres.xxx:PASSWORD@aws-0-region.pooler.supabase.com:5432/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres.xxx:PASSWORD@aws-0-region.pooler.supabase.com:5432/postgres"

# Supabase (from Settings > API)
SUPABASE_URL="https://xxx.supabase.co"
SUPABASE_ANON_KEY="your-anon-key-here"
SUPABASE_SERVICE_ROLE_KEY="your-service-role-key-here"
```

**Where to find keys:**
- Go to **Settings** > **API**
- Copy **Project URL** → `SUPABASE_URL`
- Copy **anon public** key → `SUPABASE_ANON_KEY`
- Copy **service_role** key → `SUPABASE_SERVICE_ROLE_KEY` (⚠️ Keep secret!)

## Step 4: Run Database Migrations

```bash
# From packages/db directory
npm install

# Generate Prisma Client
npx prisma generate

# Run migrations
npx prisma migrate deploy
```

This creates all tables:
- User
- Medication
- MedicationLog
- Prescription
- DailyNote
- Caregiver
- MedicationBatch
- InventoryTransaction
- UsageLimit
- UserStreak
- Achievement

## Step 5: Setup Row Level Security (RLS)

```bash
# Make script executable
chmod +x scripts/setup-supabase.sh

# Run setup script
./scripts/setup-supabase.sh
```

Or manually:
```bash
psql "$DATABASE_URL" -f supabase/setup.sql
```

This sets up:
- ✅ RLS policies (users can only access their own data)
- ✅ Caregiver access (caregivers can view patient data)
- ✅ Auto-create User on signup trigger
- ✅ Auto-update timestamps
- ✅ Storage buckets (prescriptions, profile-photos)
- ✅ Performance indexes

## Step 6: Enable Authentication Providers

1. Go to **Authentication** > **Providers**

### Email/Password (Required)
1. Toggle **Email** ON
2. Configure:
   - Enable email confirmations: **ON**
   - Secure email change: **ON**

### Google OAuth (Optional but Recommended)
1. Toggle **Google** ON
2. Get credentials:
   - Go to [Google Cloud Console](https://console.cloud.google.com)
   - Create OAuth 2.0 Client ID
   - Add authorized redirect URI: `https://your-project.supabase.co/auth/v1/callback`
3. Paste Client ID and Client Secret

### Apple OAuth (Optional - for iOS)
1. Toggle **Apple** ON
2. Follow [Supabase Apple OAuth guide](https://supabase.com/docs/guides/auth/social-login/auth-apple)

## Step 7: Configure Email Templates

1. Go to **Authentication** > **Email Templates**
2. Customize templates:
   - **Confirm signup**: Welcome email
   - **Invite user**: Caregiver invites
   - **Magic Link**: Passwordless login
   - **Change Email Address**: Email change confirmation
   - **Reset Password**: Password reset

Example custom template (Confirm signup):
```html
<h2>Bem-vindo ao Health Medication Manager!</h2>
<p>Clique no link abaixo para confirmar seu email:</p>
<p><a href="{{ .ConfirmationURL }}">Confirmar Email</a></p>
```

## Step 8: Setup Storage Buckets

Already created by `setup.sql`, but verify:

1. Go to **Storage**
2. Should see buckets:
   - `prescriptions` (private)
   - `profile-photos` (public read)

## Step 9: Test Connection

```bash
# From packages/db
npx prisma studio
```

Opens Prisma Studio at http://localhost:5555

Try:
1. Create a test user manually
2. Add a medication
3. Verify RLS is working (data isolation)

## Step 10: Verify Setup

Create test data:

```bash
npx prisma db seed
```

(If you create a seed file in `prisma/seed.ts`)

## Common Issues & Solutions

### Issue: "relation does not exist"
**Solution**: Run migrations again:
```bash
npx prisma migrate reset --skip-seed
npx prisma migrate deploy
```

### Issue: RLS blocking queries
**Solution**: Check your JWT token includes user ID:
```sql
SELECT auth.uid(); -- Should return user UUID
```

### Issue: Storage upload fails
**Solution**: Check bucket policies in `setup.sql` are applied:
```sql
SELECT * FROM storage.policies;
```

### Issue: Trigger not creating User record
**Solution**: Check trigger exists:
```sql
SELECT * FROM pg_trigger WHERE tgname = 'on_auth_user_created';
```

## Production Checklist

Before going live:

- [ ] Change database password
- [ ] Rotate service_role key
- [ ] Enable SSL enforcement (Settings > Database)
- [ ] Setup daily backups (Settings > Database > Backups)
- [ ] Add custom domain (Settings > General)
- [ ] Enable MFA for admin account
- [ ] Review RLS policies
- [ ] Test all auth flows
- [ ] Load test with expected user count
- [ ] Setup monitoring (Supabase has built-in metrics)

## Useful Commands

```bash
# View all tables
npx prisma studio

# Reset database (⚠️ deletes all data)
npx prisma migrate reset

# Create new migration
npx prisma migrate dev --name your_migration_name

# Apply migrations to production
npx prisma migrate deploy

# Generate Prisma Client
npx prisma generate

# View database URL
echo $DATABASE_URL
```

## Next Steps

After Supabase is set up:

1. Update mobile app to use real Supabase client
2. Test authentication flows
3. Remove mock data from screens
4. Test RLS policies with multiple users
5. Setup push notifications

## Resources

- [Supabase Documentation](https://supabase.com/docs)
- [Prisma Documentation](https://www.prisma.io/docs)
- [RLS Best Practices](https://supabase.com/docs/guides/auth/row-level-security)
- [Supabase Auth Helpers](https://supabase.com/docs/guides/auth/auth-helpers)

## Support

If you encounter issues:
1. Check Supabase status: https://status.supabase.com
2. Search Supabase discussions: https://github.com/supabase/supabase/discussions
3. Check application logs in Supabase Dashboard > Logs

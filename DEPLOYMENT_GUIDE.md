# Deployment Guide - Health Medication Manager

Complete step-by-step guide for deploying the Health Medication Manager app to production.

## Overview

This guide covers the complete deployment process from development to production, including:
- Environment setup
- Service configuration
- Database deployment
- Mobile app builds
- Store submission
- Post-deployment monitoring

**Estimated Time**: 8-12 hours (first deployment)

## Prerequisites

### Accounts Required

- [x] Supabase account (database + auth)
- [x] RevenueCat account (subscriptions)
- [x] Mixpanel account (analytics)
- [x] Sentry account (error tracking)
- [x] OpenAI account (OCR + AI)
- [x] Expo account (EAS Build)
- [x] Apple Developer account ($99/year)
- [x] Google Play Developer account ($25 one-time)
- [x] GitHub account (CI/CD)

### Tools Required

```bash
# Node.js 18+
node --version  # v18.0.0+

# npm 9+
npm --version   # v9.0.0+

# Expo CLI
npm install -g expo-cli

# EAS CLI
npm install -g eas-cli

# Git
git --version
```

## Part 1: Database Setup (1-2h)

### 1.1 Create Supabase Project

1. Go to https://supabase.com/dashboard
2. Click "New Project"
3. Fill in details:
   - Name: `health-med-prod`
   - Database Password: (generate strong password)
   - Region: Choose closest to users
   - Pricing: Pro ($25/month recommended)

4. Wait for project to provision (~2 minutes)

### 1.2 Configure Database

```bash
# Clone repository
git clone <your-repo-url>
cd pos-doctor

# Install dependencies
npm install

# Configure database environment
cd packages/db
cp .env.example .env
```

Edit `packages/db/.env`:
```bash
DATABASE_URL="postgresql://postgres:[PASSWORD]@db.[PROJECT-ID].supabase.co:5432/postgres"
DIRECT_URL="postgresql://postgres:[PASSWORD]@db.[PROJECT-ID].supabase.co:5432/postgres"
SUPABASE_URL="https://[PROJECT-ID].supabase.co"
SUPABASE_ANON_KEY="[YOUR-ANON-KEY]"
SUPABASE_SERVICE_ROLE_KEY="[YOUR-SERVICE-ROLE-KEY]"
```

Get keys from Supabase:
- Dashboard → Settings → API
- Copy `URL`, `anon public`, and `service_role` keys

### 1.3 Run Migrations

```bash
cd packages/db

# Generate Prisma Client
npx prisma generate

# Run migrations
npx prisma migrate deploy

# Verify schema
npx prisma studio
```

### 1.4 Set Up Row Level Security (RLS)

```bash
# Run RLS setup script
./scripts/setup-supabase.sh

# Or manually via SQL Editor in Supabase Dashboard:
# Copy contents of supabase/setup.sql and execute
```

Verify RLS policies:
1. Go to Supabase Dashboard → Table Editor
2. Select a table (e.g., User)
3. Click "Policies" tab
4. Verify policies are created

### 1.5 Configure Authentication

In Supabase Dashboard → Authentication:

**Email Settings:**
- Enable email confirmations
- Set redirect URL: `com.healthmed.app://auth/callback`
- Customize email templates (Portuguese)

**OAuth Providers:**

**Google OAuth:**
1. Go to Google Cloud Console
2. Create OAuth 2.0 credentials
3. Add to Supabase: Authentication → Providers → Google
4. Set redirect URL: `https://[PROJECT-ID].supabase.co/auth/v1/callback`

**Apple OAuth:**
1. Go to Apple Developer → Certificates, Identifiers & Profiles
2. Create Sign In with Apple identifier
3. Add to Supabase: Authentication → Providers → Apple
4. Configure Services ID and Key ID

## Part 2: Backend Services (2-3h)

### 2.1 RevenueCat Setup

1. Create account at https://revenuecat.com
2. Create new project: `Health Med`
3. Create iOS app:
   - Bundle ID: `com.healthmed.app`
   - App Store Connect → In-App Purchases → API Key
   - Upload to RevenueCat

4. Create Android app:
   - Package: `com.healthmed.app`
   - Google Play Console → API Access → Service Account
   - Upload JSON to RevenueCat

**Create Products:**

In RevenueCat Dashboard → Products:

1. **Premium Monthly** (`premium_monthly`)
   - Apple Product ID: `com.healthmed.premium.monthly`
   - Google Product ID: `premium_monthly`
   - Price: $4.99/month

2. **Premium Yearly** (`premium_yearly`)
   - Apple Product ID: `com.healthmed.premium.yearly`
   - Google Product ID: `premium_yearly`
   - Price: $49.99/year (save 17%)

3. **Family Monthly** (`family_monthly`)
   - Apple Product ID: `com.healthmed.family.monthly`
   - Google Product ID: `family_monthly`
   - Price: $9.99/month

**Create Offerings:**

- **Default Offering**: Premium Monthly, Premium Yearly
- **Family Offering**: Family Monthly

**Get API Keys:**
- iOS: `appl_xxxxxxxxxxxxxxxxx`
- Android: `goog_xxxxxxxxxxxxxxxxx`

### 2.2 Create In-App Purchases (iOS)

1. Go to App Store Connect
2. My Apps → Health Medication Manager → In-App Purchases
3. Click "+" → Auto-Renewable Subscription

**Premium Monthly:**
- Reference Name: Premium Monthly
- Product ID: `com.healthmed.premium.monthly`
- Subscription Group: Premium Features
- Duration: 1 Month
- Price: $4.99
- Localization (Portuguese):
  - Display Name: Plano Premium Mensal
  - Description: Acesso ilimitado a todas as funcionalidades premium

Repeat for Premium Yearly and Family Monthly.

### 2.3 Create In-App Products (Android)

1. Go to Google Play Console
2. Your app → Monetize → Subscriptions
3. Create subscription

**Premium Monthly:**
- Product ID: `premium_monthly`
- Name: Premium Monthly
- Description: Unlimited access to premium features
- Billing period: 1 month
- Price: $4.99
- Free trial: 7 days

Repeat for Premium Yearly and Family Monthly.

### 2.4 Mixpanel Setup

1. Create account at https://mixpanel.com
2. Create project: `Health Med Production`
3. Get project token from Project Settings
4. Configure data retention: 90 days (free tier)

**Create Events:**
- Already tracked in `analyticsService.ts`
- 30+ events auto-tracked

**Create Funnels:**
1. Onboarding Funnel:
   - Onboarding Started → Step Completed → Onboarding Completed

2. Subscription Funnel:
   - Paywall Viewed → Package Selected → Purchase Started → Purchase Completed

3. Engagement Funnel:
   - Session Started → Medication Added → Dose Marked

### 2.5 Sentry Setup

1. Create account at https://sentry.io
2. Create organization: `Health Med`
3. Create project:
   - Platform: React Native
   - Project name: `health-med-mobile`

4. Get DSN from Settings → Client Keys (DSN)
   - Format: `https://xxx@o000.ingest.sentry.io/000`

**Configure Alerts:**
- New issues (immediate email)
- Error rate > 1% (Slack notification)
- Crash-free rate < 99% (email)

**Set up Releases:**
- Enable source maps upload (done via CI/CD)
- Track release health

### 2.6 OpenAI Setup

1. Create account at https://platform.openai.com
2. Add payment method
3. Create API key:
   - Settings → API Keys → Create new secret key
   - Name: `Health Med Production`

4. Set usage limits:
   - Monthly budget: $100
   - Email alerts at 80%

5. Test OCR:
```bash
curl https://api.openai.com/v1/chat/completions \
  -H "Authorization: Bearer $OPENAI_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "gpt-4-vision-preview",
    "messages": [{"role": "user", "content": "Test"}]
  }'
```

## Part 3: Mobile App Configuration (2-3h)

### 3.1 Configure Environment Variables

Create `apps/mobile/.env.production`:

```bash
# API Configuration
EXPO_PUBLIC_API_URL=https://api.healthmed.app/trpc

# Supabase Configuration
EXPO_PUBLIC_SUPABASE_URL=https://[PROJECT-ID].supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=[YOUR-ANON-KEY]

# RevenueCat Configuration
EXPO_PUBLIC_REVENUECAT_IOS_KEY=appl_xxxxxxxxxxxxxxxxx
EXPO_PUBLIC_REVENUECAT_ANDROID_KEY=goog_xxxxxxxxxxxxxxxxx

# Analytics Configuration
EXPO_PUBLIC_MIXPANEL_TOKEN=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

# Error Tracking Configuration
EXPO_PUBLIC_SENTRY_DSN=https://xxx@o000.ingest.sentry.io/000

# OpenAI Configuration
EXPO_PUBLIC_OPENAI_API_KEY=sk-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

# Production Mode
EXPO_PUBLIC_DEV_MODE=false
```

### 3.2 Update app.json

Edit `apps/mobile/app.json`:

```json
{
  "expo": {
    "name": "Health Medication Manager",
    "slug": "health-med",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/icon.png",
    "userInterfaceStyle": "automatic",
    "splash": {
      "image": "./assets/splash.png",
      "resizeMode": "contain",
      "backgroundColor": "#78A8CF"
    },
    "assetBundlePatterns": ["**/*"],
    "ios": {
      "supportsTablet": true,
      "bundleIdentifier": "com.healthmed.app",
      "buildNumber": "1",
      "infoPlist": {
        "NSCameraUsageDescription": "Precisamos acessar a câmera para escanear suas receitas médicas",
        "NSPhotoLibraryUsageDescription": "Precisamos acessar suas fotos para visualizar receitas salvas"
      }
    },
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/adaptive-icon.png",
        "backgroundColor": "#78A8CF"
      },
      "package": "com.healthmed.app",
      "versionCode": 1,
      "permissions": [
        "CAMERA",
        "READ_EXTERNAL_STORAGE",
        "WRITE_EXTERNAL_STORAGE",
        "RECEIVE_BOOT_COMPLETED",
        "VIBRATE"
      ]
    },
    "web": {
      "favicon": "./assets/favicon.png"
    },
    "plugins": [
      "expo-router",
      "@react-native-firebase/app",
      "expo-notifications"
    ],
    "extra": {
      "eas": {
        "projectId": "your-project-id"
      }
    }
  }
}
```

### 3.3 Configure EAS Build

```bash
cd apps/mobile

# Login to Expo
eas login

# Configure EAS
eas build:configure
```

Edit `eas.json`:

```json
{
  "cli": {
    "version": ">= 5.0.0"
  },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal",
      "env": {
        "EXPO_PUBLIC_DEV_MODE": "true"
      }
    },
    "preview": {
      "distribution": "internal",
      "channel": "preview",
      "env": {
        "EXPO_PUBLIC_DEV_MODE": "false"
      }
    },
    "production": {
      "channel": "production",
      "env": {
        "EXPO_PUBLIC_DEV_MODE": "false"
      },
      "ios": {
        "buildConfiguration": "Release"
      },
      "android": {
        "buildType": "aab"
      }
    }
  },
  "submit": {
    "production": {
      "ios": {
        "appleId": "your-apple-id@email.com",
        "ascAppId": "0000000000",
        "appleTeamId": "XXXXXXXXXX"
      },
      "android": {
        "serviceAccountKeyPath": "./google-play-service-account.json",
        "track": "production"
      }
    }
  }
}
```

## Part 4: Build & Deploy (2-3h)

### 4.1 Test Locally

```bash
cd apps/mobile

# Install dependencies
npm install --legacy-peer-deps

# Type check
npm run type-check

# Lint
npm run lint

# Test
npm test

# Start dev server
npm start
```

Test all features:
- [ ] Authentication (email, Google, Apple)
- [ ] Medication management
- [ ] OCR scanning
- [ ] Push notifications
- [ ] Offline mode
- [ ] Error boundaries
- [ ] Analytics tracking
- [ ] Subscription flow

### 4.2 Build iOS

```bash
# Preview build (internal testing)
eas build --platform ios --profile preview

# Wait for build to complete (~15 minutes)
# Download IPA and test on device via TestFlight

# Production build
eas build --platform ios --profile production
```

### 4.3 Build Android

```bash
# Preview build (internal testing)
eas build --platform android --profile preview

# Wait for build to complete (~15 minutes)
# Download APK and test on device

# Production build (AAB for Play Store)
eas build --platform android --profile production
```

### 4.4 Set Up CI/CD

Create GitHub secrets:

```bash
# Repository → Settings → Secrets → Actions

EXPO_TOKEN=your-expo-token
SUPABASE_URL=https://[PROJECT-ID].supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
REVENUECAT_IOS_KEY=appl_xxx
REVENUECAT_ANDROID_KEY=goog_xxx
MIXPANEL_TOKEN=xxx
SENTRY_DSN=https://xxx@o000.ingest.sentry.io/000
SENTRY_AUTH_TOKEN=your-sentry-auth-token
OPENAI_API_KEY=sk-xxx
```

Workflows are already configured in `.github/workflows/`:
- `mobile-ci.yml` - Runs on push/PR
- `mobile-release.yml` - Runs on version tags

### 4.5 Create Release

```bash
# Tag version
git tag v1.0.0
git push origin v1.0.0

# GitHub Actions will:
# 1. Run tests
# 2. Build iOS and Android
# 3. Submit to stores (if configured)
# 4. Create GitHub release
```

## Part 5: Store Submission (2-3h)

### 5.1 Prepare App Store Connect (iOS)

1. Go to App Store Connect
2. My Apps → + → New App

**App Information:**
- Platform: iOS
- Name: Health Medication Manager
- Primary Language: Portuguese (Brazil)
- Bundle ID: com.healthmed.app
- SKU: health-med-001

**Pricing:**
- Price: Free
- Available in: All countries

**App Privacy:**
- Privacy Policy URL: https://healthmed.app/privacy
- Data collected:
  - Contact Info (email)
  - Health & Fitness (medications)
  - Usage Data (analytics)
  - Identifiers (user ID)

**Categories:**
- Primary: Health & Fitness
- Secondary: Medical

### 5.2 Prepare Google Play Console (Android)

1. Go to Google Play Console
2. All apps → Create app

**App Details:**
- App name: Health Medication Manager
- Default language: Portuguese (Brazil)
- App or game: App
- Free or paid: Free

**Store Listing:**
- App name: Health Medication Manager - Pill Reminder
- Short description: Never forget your medications
- Full description: (see APP_STORE_OPTIMIZATION.md)
- Category: Health & Fitness
- Content rating: Everyone

**Privacy Policy:**
- URL: https://healthmed.app/privacy

### 5.3 Submit iOS App

```bash
# Submit to App Store
eas submit --platform ios --latest

# Or manually:
# 1. Download build from EAS
# 2. Upload via Transporter app
# 3. Go to App Store Connect
# 4. Select build
# 5. Fill metadata
# 6. Submit for review
```

**Review Information:**
- Contact: your-email@domain.com
- Phone: +55 11 99999-9999
- Demo account: (create test account)
- Notes: (explain OCR, camera permissions)

### 5.4 Submit Android App

```bash
# Submit to Google Play
eas submit --platform android --latest

# Or manually:
# 1. Download AAB from EAS
# 2. Upload to Play Console
# 3. Fill store listing
# 4. Submit for review
```

**Release:**
- Release name: 1.0.0
- Release notes: Initial release
- Rollout: 100% (or staged 10% → 50% → 100%)

## Part 6: Post-Deployment (1-2h)

### 6.1 Monitoring Setup

**Sentry Alerts:**
- Configure email notifications
- Set up Slack integration
- Create custom alert rules

**Mixpanel Dashboards:**
- User acquisition funnel
- Engagement metrics
- Retention cohorts
- Subscription metrics

**Supabase Monitoring:**
- Database performance
- API usage
- Storage usage
- Auth activity

### 6.2 Performance Monitoring

**Key Metrics:**
- Crash-free rate: > 99.5%
- App load time: < 3s
- API response time: < 500ms
- Error rate: < 0.1%

**Tools:**
- Sentry Performance
- Expo Metrics
- Google Analytics (web)

### 6.3 User Feedback

**Channels:**
- In-app feedback form
- App Store/Play Store reviews
- Email: support@healthmed.app
- Social media: @healthmed

**Response SLA:**
- Critical bugs: 2 hours
- High priority: 24 hours
- Medium priority: 72 hours
- Low priority: 1 week

## Part 7: Scaling Considerations

### Database Scaling

**Current Limits (Supabase Pro):**
- Database: 8 GB
- Storage: 100 GB
- Bandwidth: 50 GB/month
- API requests: 500K/day

**Upgrade Path:**
- Team ($599/month): 100 GB DB, 200 GB storage
- Enterprise: Custom pricing

**Optimization:**
- Enable connection pooling
- Add database indexes
- Implement caching (Redis)
- Archive old data

### API Scaling

**Current Setup:**
- Serverless tRPC
- No rate limiting

**Future:**
- Add rate limiting (100 req/min per user)
- Implement CDN (Cloudflare)
- Add API key authentication
- Scale horizontally (multiple instances)

### Cost Estimates

**Monthly Costs (0-1K users):**
- Supabase Pro: $25
- Expo EAS: $29
- RevenueCat: Free
- Mixpanel: Free
- Sentry: Free
- OpenAI: ~$50
- **Total: ~$104/month**

**Monthly Costs (1K-10K users):**
- Supabase Team: $599
- Expo EAS: $99
- RevenueCat: $250
- Mixpanel: $89
- Sentry: $26
- OpenAI: ~$200
- **Total: ~$1,263/month**

## Troubleshooting

### Build Failures

**Error: "Unable to resolve dependency"**
```bash
rm -rf node_modules
npm install --legacy-peer-deps
```

**Error: "Provisioning profile doesn't match"**
- Check Bundle ID in app.json
- Regenerate certificates in Apple Developer

**Error: "Android build failed"**
- Check package name in app.json
- Verify signing configuration

### Runtime Errors

**Supabase connection timeout:**
- Check DATABASE_URL in .env
- Verify RLS policies
- Check Supabase service status

**RevenueCat not working:**
- Verify API keys
- Check bundle ID matches
- Ensure products are approved

**Analytics not tracking:**
- Check Mixpanel token
- Verify DEV_MODE is false
- Check network requests in debugger

## Rollback Procedure

If critical issues are found after deployment:

1. **Disable OTA updates:**
```bash
eas channel:edit production --branch main
```

2. **Revert to previous version:**
```bash
eas channel:rollback production
```

3. **Fix issue and redeploy:**
```bash
git revert HEAD
git push
eas build --platform all --profile production
```

4. **Submit hotfix to stores:**
- Increment version number
- Mark as "Bug fixes" in release notes
- Request expedited review (if critical)

## Checklist

### Pre-Deployment
- [ ] All environment variables configured
- [ ] Database migrations run
- [ ] RLS policies set up
- [ ] RevenueCat products created
- [ ] Mixpanel project configured
- [ ] Sentry project configured
- [ ] OpenAI API key valid
- [ ] Local testing complete
- [ ] E2E tests passing
- [ ] Type check passing
- [ ] Lint passing

### Deployment
- [ ] iOS build successful
- [ ] Android build successful
- [ ] TestFlight beta distributed
- [ ] Internal testing complete
- [ ] App Store submission
- [ ] Google Play submission
- [ ] CI/CD configured
- [ ] Monitoring set up

### Post-Deployment
- [ ] App approved in App Store
- [ ] App approved in Google Play
- [ ] Monitoring dashboards created
- [ ] Alert rules configured
- [ ] Support channels ready
- [ ] Documentation updated
- [ ] Team trained on support

---

**Last Updated**: November 2025
**Version**: 1.0.0
**Status**: 🚀 Ready for Production

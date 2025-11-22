# Authentication Integration Guide

This document explains how authentication is implemented in the Health Medication Manager mobile app.

## Overview

The app uses **Supabase Auth** for authentication with support for:
- Email/Password authentication
- OAuth (Google, Apple)
- Password reset
- Email verification
- Development mode with mock authentication

## Architecture

### 1. Supabase Client (`src/lib/supabase.ts`)

The Supabase client is configured with:
- **Secure Storage**: Uses `expo-secure-store` on native platforms, `localStorage` on web
- **Lazy Initialization**: Avoids accessing `process.env` at import time
- **Dev Mode Support**: Automatically detects and disables features when running without backend
- **Proxy Pattern**: Uses ES6 Proxy for lazy client initialization

Key features:
```typescript
// Auto-detects dev mode
const isDevMode = process.env.EXPO_PUBLIC_DEV_MODE === 'true' ||
                  !process.env.EXPO_PUBLIC_SUPABASE_URL;

// Secure session storage on native
storage: ExpoSecureStoreAdapter
```

### 2. Auth Context (`src/contexts/AuthContext.tsx`)

Provides authentication state and methods throughout the app.

**State:**
- `session: Session | null` - Current Supabase session
- `user: SupabaseUser | null` - Current authenticated user
- `loading: boolean` - Auth state loading indicator

**Methods:**
- `signIn(email, password)` - Email/password sign in
- `signUp(email, password, name)` - Create new account
- `signOut()` - Sign out current user
- `signInWithGoogle()` - OAuth with Google
- `signInWithApple()` - OAuth with Apple (iOS only)
- `resetPassword(email)` - Send password reset email
- `updatePassword(newPassword)` - Update user password

**Dev Mode Behavior:**
When running in dev mode (no Supabase configured), the context:
- Creates mock sessions with `dev-token`
- Simulates successful authentication
- Saves mock session to localStorage for tRPC integration
- Skips OAuth and password reset (throws helpful errors)

### 3. Auth Screens

#### WelcomeScreen (`src/screens/auth/WelcomeScreen.tsx`)
- Landing page with narrative storytelling
- "Get Started" and "Sign In" CTAs
- Optional OCR quick try (no account needed)
- Dev login button (visible in dev mode)

#### SignInScreen (`src/screens/auth/SignInScreen.tsx`)
- Email/password sign in
- "Forgot Password?" link
- OAuth buttons (Google, Apple on iOS)
- Error handling with alerts

#### SignUpScreen (`src/screens/auth/SignUpScreen.tsx`)
- Email/password sign up
- Name field for user profile
- Password validation (min 6 characters)
- Dev mode banner when applicable
- Terms of service notice

#### ForgotPasswordScreen (`src/screens/auth/ForgotPasswordScreen.tsx`)
- Email input for password reset
- Sends reset link via Supabase
- Success confirmation
- Help text for checking spam

## Environment Variables

Required environment variables in `.env`:

```bash
# Supabase Configuration
EXPO_PUBLIC_SUPABASE_URL="https://your-project.supabase.co"
EXPO_PUBLIC_SUPABASE_ANON_KEY="your-anon-key"

# Optional: Explicit dev mode (disables Supabase even if configured)
EXPO_PUBLIC_DEV_MODE="true"
```

## OAuth Configuration

### Deep Linking Setup

The app uses the scheme `com.healthmed.app://` for OAuth callbacks.

**app.json:**
```json
{
  "expo": {
    "scheme": "com.healthmed.app",
    "ios": {
      "bundleIdentifier": "com.healthmed.app"
    },
    "android": {
      "package": "com.healthmed.app"
    }
  }
}
```

### Supabase OAuth Redirect URLs

Configure these URLs in your Supabase project settings (Authentication > URL Configuration):

**Redirect URLs:**
- `com.healthmed.app://auth/callback` - OAuth success callback
- `com.healthmed.app://auth/reset-password` - Password reset callback
- `https://your-domain.com/auth/callback` - Web fallback

### Google OAuth Setup

1. Create OAuth credentials in [Google Cloud Console](https://console.cloud.google.com/)
2. Add credentials to Supabase (Authentication > Providers > Google)
3. Configure authorized redirect URIs:
   - `https://[your-project-ref].supabase.co/auth/v1/callback`

### Apple OAuth Setup (iOS)

1. Enable "Sign in with Apple" in Apple Developer account
2. Create Service ID and configure return URL
3. Add credentials to Supabase (Authentication > Providers > Apple)
4. Add capability in Xcode:
   - Open `ios/HealthMedication.xcworkspace`
   - Select target > Signing & Capabilities
   - Add "Sign in with Apple"

## Password Reset Flow

1. User taps "Forgot Password?" on SignInScreen
2. ForgotPasswordScreen prompts for email
3. `resetPassword(email)` sends reset link via Supabase
4. Email contains link: `com.healthmed.app://auth/reset-password?token=...`
5. App opens via deep link (handled by navigation)
6. User enters new password
7. `updatePassword(newPassword)` updates password

## Email Verification

Supabase can be configured to require email verification:

1. Enable in Supabase (Authentication > Settings > Enable email confirmations)
2. Customize email template (Authentication > Email Templates > Confirm signup)
3. Set confirmation URL: `com.healthmed.app://auth/verify?token=...`

The database trigger in `packages/db/supabase/setup.sql` automatically creates User records on signup.

## tRPC Integration

The Auth Context saves the session token to make it accessible to tRPC:

**In SignIn (dev mode):**
```typescript
const sessionKey = `sb-${project}-auth-token`;
localStorage.setItem(sessionKey, JSON.stringify(mockSession));
```

**In tRPC Client (`src/lib/trpc.ts`):**
```typescript
const token = session?.access_token || 'dev-token';
headers: {
  authorization: token ? `Bearer ${token}` : undefined,
}
```

**In Backend (`packages/api/src/context.ts`):**
```typescript
// Dev mode: accepts 'dev-token'
if (token === 'dev-token' && process.env.NODE_ENV !== 'production') {
  // Create/return dev user
}

// Production: verify with Supabase
const { data: { user } } = await supabase.auth.getUser(token);
```

## Development Workflow

### Running with Supabase (Production Mode)

1. Set up Supabase project (see `SUPABASE_SETUP.md`)
2. Configure environment variables
3. Run migrations: `cd packages/db && npx prisma migrate deploy`
4. Run app: `npm start`

### Running without Supabase (Dev Mode)

1. Leave `EXPO_PUBLIC_SUPABASE_URL` unconfigured OR set `EXPO_PUBLIC_DEV_MODE=true`
2. Run app: `npm start`
3. Use dev login or sign in with any email/password
4. Mock sessions created automatically

## Security Considerations

### Production Checklist

- [ ] Use environment-specific Supabase projects (dev, staging, production)
- [ ] Enable Row Level Security (RLS) on all tables
- [ ] Configure email rate limiting in Supabase
- [ ] Set up email templates with your branding
- [ ] Enable email verification for production
- [ ] Configure OAuth providers with correct redirect URIs
- [ ] Use `expo-secure-store` for token storage (already implemented)
- [ ] Never commit `.env` files to version control
- [ ] Disable dev mode in production builds

### Row Level Security

RLS policies are defined in `packages/db/supabase/setup.sql`:

```sql
-- Users can only see their own data
CREATE POLICY "Users can view own profile"
  ON "User" FOR SELECT
  USING ("id" = auth.uid());

-- Caregivers can view patient data
CREATE POLICY "Caregivers can view patients"
  ON "Medication" FOR SELECT
  USING ("userId" = auth.uid() OR is_caregiver_for("userId"));
```

## Testing

### Manual Testing

1. **Email/Password Sign Up:**
   - Create account with valid email
   - Verify email (if enabled)
   - Sign in with credentials

2. **OAuth:**
   - Test Google sign in
   - Test Apple sign in (iOS only)
   - Verify account creation in database

3. **Password Reset:**
   - Request password reset
   - Check email for reset link
   - Click link and reset password
   - Sign in with new password

4. **Dev Mode:**
   - Test without Supabase configured
   - Verify mock authentication works
   - Verify tRPC calls succeed with dev-token

### E2E Testing

Authentication flows are covered in `e2e/critical-flows.test.ts`:

```typescript
describe('Authentication', () => {
  it('should sign up with email/password', async () => {
    await element(by.id('signup-email')).typeText('test@example.com');
    await element(by.id('signup-password')).typeText('password123');
    await element(by.id('signup-submit')).tap();
    // ... assertions
  });

  it('should use dev login in development', async () => {
    await element(by.text('Dev Login')).multiTap(3);
    await waitFor(element(by.text('Plano Diário'))).toBeVisible();
  });
});
```

Run E2E tests:
```bash
npm run test:e2e
```

## Troubleshooting

### "Invalid JWT" Error

**Problem:** Backend rejects authentication token

**Solutions:**
- Verify `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are correct in backend `.env`
- Check token is being sent in Authorization header
- Ensure Supabase project is accessible
- Verify RLS policies allow access

### OAuth Redirect Not Working

**Problem:** OAuth flow doesn't return to app

**Solutions:**
- Verify `scheme` is set in `app.json`
- Check redirect URL in Supabase matches: `com.healthmed.app://auth/callback`
- Ensure OAuth provider (Google/Apple) has correct redirect URI
- Test deep linking: `npx uri-scheme open com.healthmed.app://auth/callback --ios`

### Email Not Sending

**Problem:** Password reset or verification emails not received

**Solutions:**
- Check Supabase email settings (Authentication > Email Templates)
- Verify email provider is configured (Supabase uses built-in SMTP by default)
- Check spam folder
- Test with different email provider
- Review Supabase logs for errors

### Dev Mode Not Working

**Problem:** App still requires real authentication in dev mode

**Solutions:**
- Set `EXPO_PUBLIC_DEV_MODE=true` in `.env`
- OR remove `EXPO_PUBLIC_SUPABASE_URL` from `.env`
- Clear Metro cache: `npx expo start --clear`
- Check console logs for "🔧 Running in DEV MODE"

## Next Steps

After authentication is working:

1. **Email Templates:** Customize Supabase email templates with branding
2. **Profile Management:** Add screens for updating user profile
3. **Account Deletion:** Implement account deletion flow (GDPR compliance)
4. **Biometric Auth:** Add Face ID/Touch ID for quick access
5. **Session Management:** Handle session expiration and refresh
6. **Multi-factor Auth:** Consider adding 2FA for premium users

## References

- [Supabase Auth Documentation](https://supabase.com/docs/guides/auth)
- [Expo Secure Store](https://docs.expo.dev/versions/latest/sdk/securestore/)
- [React Navigation Auth Flow](https://reactnavigation.org/docs/auth-flow)
- [OAuth 2.0 Deep Linking](https://docs.expo.dev/guides/linking/)

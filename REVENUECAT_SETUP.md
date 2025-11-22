# RevenueCat + Stripe Setup Guide

This guide explains how to configure RevenueCat for in-app purchases and subscriptions in the Health Medication Manager app.

## Overview

**RevenueCat** is a subscription infrastructure that handles:
- In-app purchases (iOS App Store + Google Play)
- Subscription management
- Cross-platform purchase syncing
- Webhook notifications
- Analytics

**Stripe** is integrated via RevenueCat for:
- Payment processing
- PCI compliance
- International payments
- Invoice generation

## Prerequisites

- [ ] Apple Developer Account ($99/year)
- [ ] Google Play Developer Account ($25 one-time)
- [ ] Stripe Account (free)
- [ ] RevenueCat Account (free tier available)

## Step 1: Create RevenueCat Account

1. Go to [RevenueCat Dashboard](https://app.revenuecat.com/)
2. Sign up for free account
3. Create new project: **Health Medication Manager**
4. Note your **API Keys**:
   - iOS SDK Key: `appl_xxxxxxxxxxxxx`
   - Android SDK Key: `goog_xxxxxxxxxxxxx`

## Step 2: Configure Products

### 2.1 Create Entitlements

Entitlements represent features users get access to:

1. Go to **Entitlements** tab
2. Create two entitlements:

**Premium Entitlement:**
- Identifier: `premium`
- Description: "Premium features access"

**Family Entitlement:**
- Identifier: `family`
- Description: "Family plan features access"

### 2.2 Create Products (iOS)

1. Go to [App Store Connect](https://appstoreconnect.apple.com/)
2. Navigate to your app > Subscriptions
3. Create Subscription Group: `Health Med Subscriptions`
4. Create products:

**Premium Monthly:**
- Product ID: `health_med_premium_monthly`
- Type: Auto-Renewable Subscription
- Duration: 1 month
- Price: $4.99/month (or local equivalent)
- Localizations: Add names/descriptions
- Free trial: 7 days (optional)

**Premium Yearly:**
- Product ID: `health_med_premium_yearly`
- Type: Auto-Renewable Subscription
- Duration: 1 year
- Price: $49.99/year (or local equivalent)
- Localizations: Add names/descriptions
- Free trial: 14 days (optional)

**Family Monthly:**
- Product ID: `health_med_family_monthly`
- Type: Auto-Renewable Subscription
- Duration: 1 month
- Price: $9.99/month
- Family Sharing: Enabled

**Family Yearly:**
- Product ID: `health_med_family_yearly`
- Type: Auto-Renewable Subscription
- Duration: 1 year
- Price: $99.99/year
- Family Sharing: Enabled

5. Submit for review (test in sandbox first)

### 2.3 Create Products (Android)

1. Go to [Google Play Console](https://play.google.com/console)
2. Select app > Monetize > Products > Subscriptions
3. Create products (match iOS):

**Premium Monthly:**
- Product ID: `health_med_premium_monthly`
- Billing period: 1 month
- Price: $4.99

**Premium Yearly:**
- Product ID: `health_med_premium_yearly`
- Billing period: 1 year
- Price: $49.99

**Family Monthly:**
- Product ID: `health_med_family_monthly`
- Billing period: 1 month
- Price: $9.99

**Family Yearly:**
- Product ID: `health_med_family_yearly`
- Billing period: 1 year
- Price: $99.99

4. Activate subscriptions

### 2.4 Link Products in RevenueCat

1. Go to RevenueCat Dashboard > Products
2. Click **+ New**
3. Select platform (iOS or Android)
4. Enter Product ID
5. Link to appropriate entitlement
6. Repeat for all products

## Step 3: Create Offerings

Offerings group products into packages for display in the app.

1. Go to **Offerings** tab
2. Create offering:

**Identifier:** `default`
**Packages:**
- Monthly Premium (`$rc_monthly`) → `health_med_premium_monthly`
- Yearly Premium (`$rc_annual`) → `health_med_premium_yearly`
- Monthly Family (`$rc_monthly_family`) → `health_med_family_monthly`
- Yearly Family (`$rc_annual_family`) → `health_med_family_yearly`

3. Set as **Current Offering**

## Step 4: Configure App

### 4.1 Environment Variables

Add to `apps/mobile/.env`:

```bash
EXPO_PUBLIC_REVENUECAT_IOS_KEY=appl_xxxxxxxxxxxxx
EXPO_PUBLIC_REVENUECAT_ANDROID_KEY=goog_xxxxxxxxxxxxx
```

### 4.2 iOS Configuration

1. Open `apps/mobile/app.json`
2. Ensure bundle ID matches App Store Connect:
   ```json
   "ios": {
     "bundleIdentifier": "com.healthmed.app"
   }
   ```

3. Enable In-App Purchase capability:
   - Open project in Xcode
   - Select target > Signing & Capabilities
   - Click **+ Capability**
   - Add **In-App Purchase**

4. Test with StoreKit configuration (local testing):
   - Create `HealthMed.storekit` file
   - Add products
   - Enable StoreKit testing in scheme

### 4.3 Android Configuration

1. Update `apps/mobile/app.json`:
   ```json
   "android": {
     "package": "com.healthmed.app",
     "permissions": [
       "com.android.vending.BILLING"
     ]
   }
   ```

2. Link to Google Play:
   - In RevenueCat Dashboard > Project Settings > Integrations
   - Click Google Play
   - Upload service account credentials JSON
   - Grant financial permissions

## Step 5: Stripe Integration

1. Go to [Stripe Dashboard](https://dashboard.stripe.com/)
2. Create account / log in
3. Get API keys (Developers > API keys)
4. In RevenueCat:
   - Project Settings > Integrations > Stripe
   - Enter Stripe Secret Key
   - Save

This enables RevenueCat to create Stripe customers automatically.

## Step 6: Webhooks (Backend Sync)

RevenueCat sends webhooks when subscription events occur.

### 6.1 Create Webhook in RevenueCat

1. Project Settings > Integrations > Webhooks
2. Click **+ Add**
3. URL: `https://your-api.com/webhooks/revenuecat`
4. Authorization header (optional): `Bearer your-secret-key`
5. Events to send: Select all

### 6.2 Backend Webhook Handler

Create endpoint in your backend:

```typescript
// packages/api/src/routes/webhooks/revenuecat.ts
export async function handleRevenueCatWebhook(req, res) {
  const event = req.body;

  // Verify signature (optional but recommended)
  // ...

  switch (event.type) {
    case 'INITIAL_PURCHASE':
    case 'RENEWAL':
    case 'PRODUCT_CHANGE':
      await syncSubscription(event);
      break;

    case 'CANCELLATION':
    case 'EXPIRATION':
      await handleCancellation(event);
      break;

    case 'BILLING_ISSUE':
      await handleBillingIssue(event);
      break;
  }

  res.status(200).send('OK');
}

async function syncSubscription(event) {
  const userId = event.app_user_id;
  const entitlements = event.subscriber.entitlements;

  let plan = 'free';
  let status = 'active';
  let expiresAt = null;

  if (entitlements.premium?.expires_date) {
    plan = 'premium';
    expiresAt = new Date(entitlements.premium.expires_date);
  } else if (entitlements.family?.expires_date) {
    plan = 'family';
    expiresAt = new Date(entitlements.family.expires_date);
  }

  await prisma.user.update({
    where: { id: userId },
    data: {
      plan,
      subscriptionStatus: status,
      subscriptionExpiresAt: expiresAt,
      subscriptionProductId: event.product_id,
    },
  });
}
```

## Step 7: Testing

### Test with Sandbox Accounts

**iOS:**
1. Settings > App Store > Sandbox Account
2. Sign in with test account (create in App Store Connect)
3. Run app, make purchase
4. Verify subscription appears

**Android:**
1. Add test account in Google Play Console
2. Run app with test account
3. Make purchase
4. Verify subscription

### Test Scenarios

- [ ] Purchase monthly premium
- [ ] Purchase yearly premium (verify discount shown)
- [ ] Purchase family plan
- [ ] Cancel subscription (verify still works until expiration)
- [ ] Restore purchases on new device
- [ ] Handle billing issues
- [ ] Test free trial
- [ ] Cross-platform sync (purchase on iOS, verify on Android)

## Step 8: Production Checklist

Before launching:

### App Store / Play Store
- [ ] All subscriptions approved and published
- [ ] Pricing configured for all regions
- [ ] Localizations complete
- [ ] Tax/legal documents submitted
- [ ] Subscription groups configured

### RevenueCat
- [ ] Webhook URL using HTTPS
- [ ] Webhook authentication enabled
- [ ] Production API keys configured
- [ ] Offerings marked as current
- [ ] Analytics tracking enabled

### App
- [ ] Environment variables set for production
- [ ] Dev mode disabled in production builds
- [ ] Paywall UI tested on various devices
- [ ] Terms of service link working
- [ ] Privacy policy link working
- [ ] Restore purchases working

### Backend
- [ ] Webhook endpoint deployed
- [ ] Database migration applied (subscription fields)
- [ ] Feature gates configured
- [ ] Usage limits enforced
- [ ] Error handling implemented
- [ ] Monitoring/alerts configured

## Pricing Strategy

### Recommended Pricing

**Premium Plan:**
- Monthly: $4.99 (standard tier)
- Yearly: $49.99 (17% discount = 2 months free)
- 7-day free trial for new users

**Family Plan:**
- Monthly: $9.99 (2x premium for 5-10 users)
- Yearly: $99.99 (17% discount)
- 14-day free trial

**Features:**
- Free: 5 medications, basic features
- Premium: Unlimited medications, AI assistant, advanced analytics, PDF reports
- Family: Premium + caregiver mode, multi-patient management

### Conversion Optimization

1. **Show value early:** Let users add medications before showing paywall
2. **Limit free plan:** Cap at 5 medications (industry standard)
3. **Strategic paywalls:** Gate AI assistant and PDF reports (high-value features)
4. **Trial period:** Offer 7-14 days free to reduce friction
5. **Annual discount:** 17%+ discount encourages yearly commitment
6. **Social proof:** Show "X users upgraded this week"
7. **Feature comparison:** Clear table showing free vs premium features

## Troubleshooting

### Purchase not working

**Check:**
- [ ] Bundle ID / Package name matches
- [ ] API keys correct in .env
- [ ] Products created in both stores
- [ ] Products linked in RevenueCat
- [ ] Offerings configured
- [ ] App submitted for review (iOS)
- [ ] Test account configured

### Restore not working

**Check:**
- [ ] Same Apple ID / Google account
- [ ] Products published (not in draft)
- [ ] RevenueCat user ID consistent
- [ ] Calling `restorePurchases()` correctly

### Webhook not firing

**Check:**
- [ ] URL publicly accessible (use ngrok for local testing)
- [ ] HTTPS enabled
- [ ] Correct endpoint in RevenueCat settings
- [ ] Webhook events selected
- [ ] Check RevenueCat webhook logs

## Analytics & Monitoring

### RevenueCat Charts

Monitor in RevenueCat Dashboard:
- **Active Subscriptions:** Current paying users
- **Revenue:** MRR (Monthly Recurring Revenue)
- **Churn Rate:** Cancellations / total subscriptions
- **Trial Conversion:** Free trial → paid %
- **Lifetime Value (LTV):** Average revenue per user

### Custom Analytics

Track in your own analytics:
```typescript
// On purchase
analytics.track('subscription_purchased', {
  plan: 'premium',
  billing_period: 'monthly',
  price: 4.99,
  trial_offered: true,
});

// On cancellation
analytics.track('subscription_cancelled', {
  plan: 'premium',
  reason: 'too_expensive', // collect from user
  tenure_days: 42,
});
```

### A/B Testing

Test different approaches:
- Trial duration (7 vs 14 days)
- Paywall copy/design
- Pricing ($4.99 vs $5.99)
- Feature gates (when to show paywall)
- Annual discount (15% vs 20%)

Use RevenueCat Experiments or custom implementation.

## Support & Resources

- [RevenueCat Docs](https://docs.revenuecat.com/)
- [RevenueCat Community](https://community.revenuecat.com/)
- [Apple In-App Purchase Guide](https://developer.apple.com/in-app-purchase/)
- [Google Play Billing Guide](https://developer.android.com/google/play/billing)
- [Stripe Documentation](https://stripe.com/docs)

## Next Steps

After subscriptions are live:

1. **Monitor metrics:** Watch MRR, churn, conversion rates
2. **Iterate on paywall:** Test different designs
3. **Add win-back offers:** Re-engage churned users
4. **Implement grace period:** Give users extra time on billing issues
5. **Optimize onboarding:** Improve trial conversion
6. **Add promotional offers:** Seasonal discounts
7. **Consider lifetime pricing:** One-time payment option

---

**Estimated Setup Time:** 6-8 hours
**Maintenance:** ~1 hour/month (monitoring, support)
**Revenue Potential:** $2,000-$10,000/month at 1,000-5,000 active users

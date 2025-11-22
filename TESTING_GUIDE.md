# Testing Guide - Health Medication Manager

Comprehensive testing strategy and checklist for ensuring app quality before launch.

## Table of Contents

1. [Testing Overview](#1-testing-overview)
2. [Unit Testing](#2-unit-testing)
3. [Integration Testing](#3-integration-testing)
4. [E2E Testing](#4-e2e-testing)
5. [Manual Testing](#5-manual-testing)
6. [Performance Testing](#6-performance-testing)
7. [Security Testing](#7-security-testing)
8. [Accessibility Testing](#8-accessibility-testing)
9. [Beta Testing](#9-beta-testing)
10. [Bug Tracking](#10-bug-tracking)

---

## 1. Testing Overview

### 1.1 Testing Pyramid

```
        /\
       /E2E\        ← Few (Critical user flows)
      /──────\
     /Integration\  ← Some (Component interactions)
    /────────────\
   /  Unit Tests  \ ← Many (Individual functions)
  /────────────────\
```

### 1.2 Testing Goals

**Quality Metrics:**
- Code coverage: > 80%
- Crash-free rate: > 99.5%
- Load time: < 3 seconds
- API response: < 500ms
- Zero critical bugs at launch

**Test Types:**
- ✅ Unit tests - Automated
- ✅ Integration tests - Automated
- ✅ E2E tests - Automated (Detox)
- ✅ Manual tests - Human QA
- ✅ Performance tests - Automated
- ✅ Security tests - Manual + Tools
- ✅ Accessibility tests - Manual + Tools
- ✅ Beta tests - Real users

---

## 2. Unit Testing

### 2.1 What to Test

**Services:**
- `analyticsService` - Event tracking
- `errorTrackingService` - Error capture
- `offlineService` - Queue management
- `widgetService` - Widget data calculation
- `subscriptionService` - Feature access checks
- `ocrService` - Prescription extraction validation

**Utils:**
- Date/time helpers
- Formatting functions
- Validation functions

**Components (Logic):**
- Custom hooks
- State management
- Data transformations

### 2.2 Running Unit Tests

```bash
cd apps/mobile

# Run all tests
npm test

# Run with coverage
npm test -- --coverage

# Run specific test file
npm test -- MedicationCard.test.tsx

# Watch mode
npm test -- --watch
```

### 2.3 Writing Unit Tests

**Example: Testing a Service Function**

```typescript
// __tests__/services/widgetService.test.ts

import { widgetService } from '@/services/widgetService';

describe('widgetService', () => {
  describe('calculateWidgetData', () => {
    it('should calculate next medication correctly', async () => {
      const medications = [
        { id: '1', name: 'Losartana', dosage: '50mg', timesOfDay: [] }
      ];

      const logs = [
        {
          id: '1',
          medicationId: '1',
          scheduledTime: new Date('2025-11-17T14:00:00'),
          status: 'pending'
        }
      ];

      const result = await widgetService.calculateWidgetData({
        medications,
        logs,
        streak: 15
      });

      expect(result.nextMedication).toEqual({
        name: 'Losartana',
        time: '14:00',
        dosage: '50mg'
      });
      expect(result.streak).toBe(15);
    });

    it('should handle no upcoming medications', async () => {
      const result = await widgetService.calculateWidgetData({
        medications: [],
        logs: [],
        streak: 0
      });

      expect(result.nextMedication).toBeUndefined();
      expect(result.todayStats.total).toBe(0);
    });
  });
});
```

### 2.4 Unit Test Coverage Goals

| Module | Target Coverage |
|--------|----------------|
| Services | 90% |
| Utils | 95% |
| Hooks | 85% |
| Components | 70% |
| **Overall** | **80%** |

---

## 3. Integration Testing

### 3.1 What to Test

**API Integration:**
- tRPC client with backend
- Supabase authentication flow
- RevenueCat subscription sync
- OpenAI OCR processing

**Component Integration:**
- Form submission flows
- Navigation transitions
- State management with UI

**Service Integration:**
- Analytics + Error Tracking
- Offline Queue + Network Detection
- Widget + Medication Data

### 3.2 Integration Test Examples

**Testing tRPC Mutation:**

```typescript
// __tests__/integration/medication.test.ts

import { trpc } from '@/lib/trpc';
import { setupTestServer } from '../helpers/testServer';

describe('Medication Integration', () => {
  beforeAll(() => {
    setupTestServer();
  });

  it('should create medication via tRPC', async () => {
    const mutation = trpc.medication.create.useMutation();

    await mutation.mutateAsync({
      name: 'Losartana',
      dosage: '50mg',
      frequency: 'daily',
      timesOfDay: [{ period: 'morning', time: '08:00' }]
    });

    expect(mutation.isSuccess).toBe(true);
    expect(mutation.data?.name).toBe('Losartana');
  });
});
```

**Testing Offline Sync:**

```typescript
// __tests__/integration/offline.test.ts

import { offlineService } from '@/services/offlineService';
import NetInfo from '@react-native-community/netinfo';

describe('Offline Integration', () => {
  it('should queue action when offline', async () => {
    // Mock offline state
    jest.spyOn(NetInfo, 'fetch').mockResolvedValue({
      isConnected: false,
      isInternetReachable: false
    });

    await offlineService.queueAction('medication_log', {
      medicationId: '1',
      status: 'taken'
    });

    const queue = await offlineService.getOfflineQueue();
    expect(queue.length).toBe(1);
    expect(queue[0].type).toBe('medication_log');
  });
});
```

---

## 4. E2E Testing

### 4.1 Detox Setup

E2E tests are configured in `apps/mobile/e2e/critical-flows.test.ts`.

**Running E2E Tests:**

```bash
cd apps/mobile

# iOS
npx detox build --configuration ios.sim.debug
npx detox test --configuration ios.sim.debug

# Android
npx detox build --configuration android.emu.debug
npx detox test --configuration android.emu.debug

# Run specific test
npx detox test --configuration ios.sim.debug critical-flows.test.ts
```

### 4.2 Critical Flows to Test

✅ **Already Implemented:**

1. **Onboarding Flow** (lines 10-29)
   - Welcome screen → Sign up → Onboarding steps

2. **Authentication Flow** (lines 31-57)
   - Sign in → Dashboard
   - Sign out → Welcome

3. **Add Medication** (lines 59-86)
   - Open add screen → Fill form → Save → Verify in list

4. **Mark Dose** (lines 88-111)
   - Find medication → Mark as taken → Verify status

5. **History View** (lines 113-131)
   - Navigate to history → Select date → View logs

6. **Generate Report** (lines 133-153)
   - Navigate to reports → Generate PDF → Share

7. **Low Inventory Alert** (lines 155-178)
   - Create medication with stock → Update stock → Verify alert

8. **Settings & Profile** (lines 180-198)
   - Navigate to settings → Update profile → Verify changes

### 4.3 Writing E2E Tests

**Example: Testing OCR Flow**

```typescript
// e2e/ocr-flow.test.ts

describe('OCR Prescription Scanning', () => {
  beforeAll(async () => {
    await device.launchApp();
  });

  beforeEach(async () => {
    await device.reloadReactNative();
  });

  it('should scan prescription and extract medications', async () => {
    // Login
    await element(by.id('email-input')).typeText('test@example.com');
    await element(by.id('password-input')).typeText('password123');
    await element(by.id('login-button')).tap();

    // Navigate to OCR
    await element(by.id('add-medication-button')).tap();
    await element(by.id('scan-prescription-option')).tap();

    // Grant camera permission
    await device.launchApp({ permissions: { camera: 'YES' } });

    // Mock camera capture
    await element(by.id('camera-capture-button')).tap();

    // Wait for OCR processing
    await waitFor(element(by.id('ocr-results-screen')))
      .toBeVisible()
      .withTimeout(10000);

    // Verify extracted data
    await expect(element(by.id('medication-name-field'))).toBeVisible();
    await expect(element(by.id('dosage-field'))).toBeVisible();

    // Save medication
    await element(by.id('save-button')).tap();

    // Verify in medication list
    await expect(element(by.id('medication-list-screen'))).toBeVisible();
  });
});
```

### 4.4 E2E Best Practices

- ✅ Use test IDs, not text (for localization)
- ✅ Wait for elements before interacting
- ✅ Reset app state between tests
- ✅ Mock external services (camera, location)
- ✅ Test on real devices occasionally
- ✅ Keep tests focused and independent
- ❌ Don't rely on fixed timing (use waitFor)
- ❌ Don't test implementation details

---

## 5. Manual Testing

### 5.1 Manual Test Checklist

#### Authentication

- [ ] Email/password signup works
- [ ] Email/password login works
- [ ] Google Sign-In works (iOS & Android)
- [ ] Apple Sign-In works (iOS only)
- [ ] Forgot password sends email
- [ ] Password reset works
- [ ] Logout clears all data
- [ ] Session persists on app restart
- [ ] Invalid credentials show error
- [ ] Network error handled gracefully

#### Onboarding

- [ ] Welcome screen displays correctly
- [ ] Onboarding steps navigate in sequence
- [ ] Skip onboarding works
- [ ] Onboarding only shows once
- [ ] Interface mode selection works
- [ ] Theme selection persists

#### Medications

**Add Medication:**
- [ ] Manual entry form validates inputs
- [ ] OCR scanning captures image
- [ ] OCR extracts medication info correctly
- [ ] Can edit OCR-extracted data before saving
- [ ] Medication saves to database
- [ ] Medication appears in list immediately

**Medication List:**
- [ ] Shows all user medications
- [ ] Grouped by time of day
- [ ] Next dose highlighted
- [ ] Swipe to edit/delete works
- [ ] Search/filter works
- [ ] Empty state shows when no medications

**Medication Details:**
- [ ] Shows full medication info
- [ ] History tab shows past logs
- [ ] Edit medication updates data
- [ ] Delete medication removes from list
- [ ] Stock management updates inventory

#### Notifications

- [ ] Permission request shows on first use
- [ ] Notification scheduled for correct time
- [ ] Notification shows with correct content
- [ ] Tapping notification opens app to medication
- [ ] Mark as taken from notification (if interactive)
- [ ] Snooze notification works (if implemented)
- [ ] Notifications respect quiet hours
- [ ] Can disable notifications per medication

#### Medication Logging

- [ ] Mark as taken updates status immediately
- [ ] Mark as skipped updates status
- [ ] Delay medication reschedules notification
- [ ] Logging updates streak
- [ ] Logging updates today's progress
- [ ] Can add note/mood with log
- [ ] Can take photo of medication
- [ ] Undo recently logged dose

#### History & Reports

- [ ] Calendar view shows all months
- [ ] Can select specific date
- [ ] Shows logs for selected date
- [ ] Adherence chart displays correctly
- [ ] PDF report generates successfully
- [ ] Can share report via email/messaging
- [ ] Report includes all relevant data

#### Offline Mode

- [ ] Can view medications offline
- [ ] Can log doses offline
- [ ] Offline indicator shows when offline
- [ ] Actions queue when offline
- [ ] Actions sync when back online
- [ ] Conflict resolution works
- [ ] Cached data displayed while offline

#### Subscription

- [ ] Free plan limits enforced (5 medications)
- [ ] Paywall shows when hitting limit
- [ ] Can view all subscription options
- [ ] Trial starts correctly (7 days)
- [ ] Purchase flow completes successfully
- [ ] Premium features unlock after purchase
- [ ] Restore purchases works
- [ ] Subscription status syncs correctly
- [ ] Downgrade to free retains data

#### AI Assistant (Premium)

- [ ] Assistant opens from home screen
- [ ] Can ask questions about medications
- [ ] Responses are relevant and helpful
- [ ] Shows medication interactions
- [ ] Provides side effect information
- [ ] Disclaimers shown (not medical advice)
- [ ] Chat history persists
- [ ] Can clear chat history

#### Caregiver Mode (Family)

- [ ] Can add patient
- [ ] Can switch between patients
- [ ] Each patient has separate data
- [ ] Can invite caregiver via email
- [ ] Caregiver receives invitation
- [ ] Caregiver can view assigned patient
- [ ] Permissions respected (view-only vs edit)
- [ ] Can remove caregiver access
- [ ] Dashboard shows all patients

#### Settings & Profile

- [ ] Can update profile photo
- [ ] Can update name
- [ ] Can change password
- [ ] Can change email
- [ ] Can select theme (light/dark/auto)
- [ ] Can change interface mode
- [ ] Can set language
- [ ] Can enable/disable analytics
- [ ] Can export data (JSON/PDF)
- [ ] Can delete account
- [ ] Account deletion confirmed

#### Error Handling

- [ ] Network errors show friendly message
- [ ] Retry button works after error
- [ ] Error boundary catches React errors
- [ ] App doesn't crash on errors
- [ ] Errors logged to Sentry
- [ ] User can report bugs

#### Widgets

- [ ] Widget installs successfully (iOS & Android)
- [ ] Small widget shows next medication
- [ ] Medium widget shows stats
- [ ] Large widget shows full schedule
- [ ] Widget updates after logging dose
- [ ] Widget updates every 15 minutes
- [ ] Tapping widget opens app
- [ ] Widget clears on logout

### 5.2 Device Testing Matrix

Test on minimum 2 devices per platform:

**iOS:**
- [ ] iPhone SE (3rd gen) - iOS 14 (minimum)
- [ ] iPhone 13 - iOS 16
- [ ] iPhone 15 Pro - iOS 17 (latest)
- [ ] iPad Air - iPadOS 16

**Android:**
- [ ] Samsung Galaxy A series - Android 8 (minimum)
- [ ] Google Pixel 6 - Android 13
- [ ] Samsung Galaxy S23 - Android 14 (latest)
- [ ] Tablet - Android 12+

### 5.3 Orientation Testing

- [ ] Portrait mode (primary)
- [ ] Landscape mode (tablets)
- [ ] Rotation doesn't cause data loss
- [ ] UI adapts to orientation

### 5.4 Accessibility Testing

**VoiceOver (iOS):**
- [ ] All interactive elements have labels
- [ ] Screen reader can navigate app
- [ ] Announcements are clear and helpful
- [ ] Medication names pronounced correctly

**TalkBack (Android):**
- [ ] All interactive elements have labels
- [ ] Screen reader can navigate app
- [ ] Announcements are clear and helpful

**Visual:**
- [ ] Text size adjusts with system settings
- [ ] High contrast mode supported
- [ ] Color contrast meets WCAG AA (minimum)
- [ ] No information conveyed by color alone

**Motor:**
- [ ] Touch targets minimum 44x44pt (iOS) / 48x48dp (Android)
- [ ] Can navigate with keyboard (tablets)
- [ ] No gestures require precision

---

## 6. Performance Testing

### 6.1 Load Time Testing

**Metrics to Measure:**

```bash
# React Native Performance Monitor
# Enable in development mode:
# Shake device → Show Perf Monitor

- JavaScript thread FPS: > 55 FPS
- UI thread FPS: > 58 FPS
- Memory usage: < 200 MB
- Bundle size: < 10 MB
```

**Key Screens to Test:**
- [ ] App launch: < 3 seconds to usable
- [ ] Medication list: < 1 second to render
- [ ] Calendar view: < 2 seconds to render
- [ ] OCR processing: < 5 seconds
- [ ] Report generation: < 3 seconds

### 6.2 Network Performance

**Test Scenarios:**
- [ ] Good 4G (50 Mbps)
- [ ] Slow 3G (400 Kbps)
- [ ] Offline mode
- [ ] Flaky connection (intermittent)

**Metrics:**
- API response time: < 500ms (p95)
- Image loading: < 2s
- Failed requests: Auto-retry with exponential backoff

### 6.3 Battery Usage

**Test:**
1. Full charge device
2. Use app for 1 hour continuously
3. Measure battery drain

**Expected:**
- < 10% battery drain per hour of active use
- < 2% battery drain per hour in background

### 6.4 Memory Leaks

**Testing for Leaks:**

```bash
# iOS - Xcode Instruments
1. Open in Xcode
2. Product → Profile (⌘I)
3. Choose "Leaks" template
4. Run app and navigate all screens
5. Check for memory leaks

# Android - Android Studio Profiler
1. Open Android Studio
2. Run → Profile 'app'
3. Memory Profiler tab
4. Navigate all screens
5. Force GC, check for leaks
```

**No leaks should be found in:**
- Screen transitions
- Image loading/unloading
- List scrolling
- Modal open/close

---

## 7. Security Testing

### 7.1 Authentication Security

- [ ] Passwords hashed (bcrypt)
- [ ] JWT tokens expire (15 min)
- [ ] Refresh tokens rotate
- [ ] Failed login attempts limited (5 max)
- [ ] Password requirements enforced (8+ chars)
- [ ] SQL injection prevented (Prisma ORM)

### 7.2 Data Security

- [ ] Data encrypted in transit (TLS 1.3)
- [ ] Data encrypted at rest (AES-256)
- [ ] Sensitive data not logged
- [ ] No hardcoded secrets in code
- [ ] API keys stored in secure storage
- [ ] AsyncStorage encrypted (iOS Keychain, Android EncryptedSharedPreferences)

### 7.3 API Security

- [ ] Rate limiting implemented (100 req/min per user)
- [ ] CORS configured correctly
- [ ] Auth tokens validated on every request
- [ ] RLS policies enforced (database level)
- [ ] Input validation on all endpoints (Zod)
- [ ] XSS prevention (no dangerouslySetInnerHTML)

### 7.4 Privacy

- [ ] LGPD compliance verified
- [ ] Privacy policy accessible
- [ ] User can delete account
- [ ] User can export data
- [ ] Analytics can be disabled
- [ ] No tracking without consent

### 7.5 Penetration Testing

**Tools:**
- **OWASP ZAP** - API security testing
- **Burp Suite** - Intercepting proxy
- **MobSF** - Mobile security framework

**Tests:**
- [ ] Token tampering (should fail)
- [ ] Unauthorized access (should fail)
- [ ] Data injection (should fail)
- [ ] Man-in-the-middle (should fail - TLS)

---

## 8. Accessibility Testing

### 8.1 Automated Accessibility Testing

**Tools:**
- **Accessibility Scanner** (Android)
- **Xcode Accessibility Inspector** (iOS)

### 8.2 WCAG 2.1 Level AA Compliance

**Perceivable:**
- [ ] Text alternatives for images
- [ ] Color contrast ratio ≥ 4.5:1 (text)
- [ ] Color contrast ratio ≥ 3:1 (UI components)
- [ ] Text can resize 200%
- [ ] No information by color alone

**Operable:**
- [ ] All functionality available via keyboard (tablets)
- [ ] No keyboard traps
- [ ] Skip links available
- [ ] Descriptive page titles
- [ ] Focus order logical
- [ ] Touch targets ≥ 44x44pt

**Understandable:**
- [ ] Language specified
- [ ] Error messages clear
- [ ] Labels and instructions provided
- [ ] Consistent navigation
- [ ] Consistent identification

**Robust:**
- [ ] Valid HTML (web view)
- [ ] Name, role, value for UI components
- [ ] Status messages announced

---

## 9. Beta Testing

### 9.1 TestFlight (iOS)

**Setup:**
1. Create app in App Store Connect
2. Upload build via EAS or Xcode
3. Add internal testers (up to 100)
4. Add external testers (up to 10,000)

**Beta Checklist:**
- [ ] Build uploaded successfully
- [ ] Test notes provided
- [ ] Minimum 10 internal testers
- [ ] Minimum 50 external testers
- [ ] Beta period: 2-4 weeks
- [ ] Feedback form included

### 9.2 Google Play Internal Testing

**Setup:**
1. Create app in Play Console
2. Upload AAB via EAS or manual
3. Create email list of testers
4. Share internal testing link

**Beta Checklist:**
- [ ] AAB uploaded successfully
- [ ] Release notes provided
- [ ] Minimum 10 internal testers
- [ ] Minimum 50 external testers (Open Testing)
- [ ] Beta period: 2-4 weeks
- [ ] Feedback email provided

### 9.3 Beta Tester Recruitment

**Where to Find Testers:**
- Friends and family
- Healthcare professionals
- Elderly care communities
- Reddit (r/androidapps, r/iOSBeta)
- ProductHunt "Ship" page
- BetaList
- TestFlight Public Link

**Tester Criteria:**
- Mix of tech-savvy and non-tech users
- Mix of ages (especially 50+)
- Some with chronic conditions (target audience)
- Some healthcare professionals
- Different devices and OS versions

### 9.4 Beta Feedback Collection

**Feedback Channels:**
- In-app feedback form
- Email: beta@healthmed.app
- Google Forms survey
- Weekly video calls with select testers

**Questions to Ask:**
- What was confusing or unclear?
- What bugs did you encounter?
- What features are missing?
- How likely to recommend (NPS)?
- Would you pay for premium features?

**Metrics to Track:**
- Daily active users
- Retention (Day 1, Day 7, Day 30)
- Crash-free rate
- Feature usage
- Time to first medication added
- Medications added per user

---

## 10. Bug Tracking

### 10.1 Severity Levels

**P0 - Critical** (Fix immediately)
- App crashes on launch
- Data loss
- Security vulnerability
- Payment processing broken

**P1 - High** (Fix before launch)
- Major feature broken
- Crashes on common flows
- UI rendering issues
- Performance degradation

**P2 - Medium** (Fix soon)
- Minor feature broken
- UI polish issues
- Rare crashes
- Non-blocking errors

**P3 - Low** (Nice to have)
- Cosmetic issues
- Feature requests
- Edge cases
- Documentation

### 10.2 Bug Report Template

```markdown
## Bug Title
Clear, concise title (e.g., "App crashes when adding medication")

## Severity
P0 / P1 / P2 / P3

## Environment
- Device: iPhone 15 Pro
- OS: iOS 17.0
- App Version: 1.0.0 (build 1)

## Steps to Reproduce
1. Open app
2. Tap "Add Medication"
3. Enter name "Losartana"
4. Tap "Save"

## Expected Behavior
Medication should save and appear in list

## Actual Behavior
App crashes to home screen

## Screenshots/Video
[Attach if applicable]

## Logs
[Paste crash logs or error messages]

## Additional Context
- Happens 100% of the time
- Only on iOS 17
- Works fine on Android
```

### 10.3 Bug Tracking Tools

**Recommended:**
- **GitHub Issues** (free, integrated with code)
- **Linear** (paid, beautiful UX)
- **Jira** (enterprise)

**Bug Reporting (In-App):**
- Shake to report
- Screenshot annotation
- Auto-attach device info
- Email to support@healthmed.app

---

## 11. Testing Timeline

### Week 1-2: Development Testing
- [ ] Write unit tests as you code
- [ ] Run tests locally before commits
- [ ] Code review checks test coverage

### Week 3: Integration Testing
- [ ] Test all tRPC endpoints
- [ ] Test third-party integrations
- [ ] Test offline sync
- [ ] Test widget updates

### Week 4: E2E Testing
- [ ] Run all Detox tests
- [ ] Fix failing tests
- [ ] Add tests for new features
- [ ] Test on real devices

### Week 5: Manual Testing
- [ ] Complete manual test checklist
- [ ] Test on all devices
- [ ] Test edge cases
- [ ] Accessibility testing

### Week 6: Performance & Security
- [ ] Load testing
- [ ] Battery testing
- [ ] Memory leak testing
- [ ] Security audit
- [ ] Penetration testing

### Week 7-8: Beta Testing
- [ ] Deploy to TestFlight/Play Console
- [ ] Recruit beta testers
- [ ] Collect feedback
- [ ] Fix critical bugs
- [ ] Release beta updates

### Week 9: Pre-Launch
- [ ] Final regression testing
- [ ] Performance validation
- [ ] Security review
- [ ] Legal compliance check
- [ ] Store assets review

### Week 10: Launch! 🚀

---

## 12. Testing Checklist Summary

### Pre-Launch Checklist

Automated Testing:
- [ ] Unit tests passing (80%+ coverage)
- [ ] Integration tests passing
- [ ] E2E tests passing (critical flows)
- [ ] CI/CD pipeline green

Manual Testing:
- [ ] Manual test checklist 100% complete
- [ ] Tested on 4+ devices (2 iOS, 2 Android)
- [ ] Tested on minimum OS version
- [ ] Tested on latest OS version

Performance:
- [ ] App launches in < 3 seconds
- [ ] No memory leaks
- [ ] Battery usage acceptable
- [ ] Works on slow 3G

Security:
- [ ] No hardcoded secrets
- [ ] Data encrypted
- [ ] Auth working correctly
- [ ] RLS policies enforced

Accessibility:
- [ ] VoiceOver/TalkBack tested
- [ ] Color contrast checked
- [ ] Touch targets sufficient
- [ ] WCAG AA compliant

Beta Testing:
- [ ] 2+ weeks of beta testing
- [ ] Feedback collected and addressed
- [ ] Crash-free rate > 99%
- [ ] No P0/P1 bugs remaining

---

**Last Updated:** November 2025
**Version:** 1.0.0
**Status:** ✅ Ready for Testing

# Beta Testing Guide

Complete guide for preparing and running beta testing for Health Medication Manager.

## Overview

Beta testing goals:
1. **Validate core functionality** - Ensure all features work as expected
2. **Gather user feedback** - Understand user experience and pain points
3. **Find bugs** - Identify and fix issues before public launch
4. **Test on real devices** - Verify compatibility across devices and OS versions
5. **Validate value proposition** - Confirm users find the app valuable

## Beta Testing Strategy

### Phase 1: Internal Alpha (1 week)
**Audience:** Team members, close friends, family
**Goal:** Find critical bugs, test basic functionality
**Size:** 5-10 users

### Phase 2: Closed Beta (2 weeks)
**Audience:** Healthcare professionals, caregivers
**Goal:** Validate use cases, gather detailed feedback
**Size:** 50-100 users

### Phase 3: Open Beta (3-4 weeks)
**Audience:** Public sign-ups via website/social media
**Goal:** Stress test, gather diverse feedback, build buzz
**Size:** 500-1000 users

## TestFlight Setup (iOS)

### 1. Create App in App Store Connect

```bash
# 1. Build production app
cd apps/mobile
eas build --platform ios --profile preview

# 2. Upload to TestFlight automatically
# Build will appear in App Store Connect > TestFlight within 15 minutes
```

### 2. Configure TestFlight

1. Go to App Store Connect > TestFlight
2. Select your app
3. Add test information:
   - **Beta App Name:** Health Medication Manager Beta
   - **Beta App Description:** Help us test our medication management app!
   - **Feedback Email:** beta@healthmedmanager.com
   - **Marketing URL:** https://healthmedmanager.com/beta
   - **Privacy Policy:** https://healthmedmanager.com/privacy

4. Add **What to Test** for each build:
```
## Version 1.0 (Build 1)

Thank you for testing Health Medication Manager! 🎉

### Focus Areas
- Scan a prescription using the camera
- Add medications manually
- Set up reminder schedules
- Mark doses as taken
- Try the AI assistant (Premium)
- Generate a PDF report (Premium)

### Known Issues
- OCR may struggle with handwritten prescriptions
- AI assistant response time is ~5 seconds

### How to Provide Feedback
- Use the shake gesture to report bugs
- Email beta@healthmedmanager.com
- Fill out the feedback form: healthmedmanager.com/beta-feedback

Please test for 15-30 minutes daily if possible!
```

### 3. Add Internal Testers

1. TestFlight > Internal Testing > Add Users
2. Add team members by email
3. They'll receive invite via email
4. Install TestFlight app from App Store
5. Accept invitation

### 4. Add External Testers

**Option A: Groups**
1. Create groups (Healthcare Professionals, Caregivers, General)
2. Add users by email
3. Send invites

**Option B: Public Link**
1. Enable public link
2. Share link on website/social media
3. Users can join without invite (up to 10,000 testers)

Example public link: `https://testflight.apple.com/join/ABC123XYZ`

## Google Play Testing (Android)

### 1. Create Closed Testing Track

```bash
# Build Android AAB
cd apps/mobile
eas build --platform android --profile preview

# Upload to Google Play Console
eas submit --platform android --track internal
```

### 2. Configure Testing Track

1. Go to Google Play Console > Testing > Internal testing
2. Create new release
3. Upload AAB from EAS Build
4. Add release notes (same as TestFlight "What to Test")
5. Save and review

### 3. Add Testers

**Internal Testing:**
1. Create email list in Console
2. Add tester emails
3. Testers receive email invitation
4. Click link to opt-in
5. Install from Play Store

**Closed Testing:**
1. Create testers list
2. Share opt-in URL: `https://play.google.com/apps/testing/com.healthmed.app`
3. Users opt-in and install from Play Store

**Open Testing:**
1. Publish to open testing track
2. Anyone can join (up to 2000 users in open testing)
3. Visible in Play Store with "Early Access" badge

## Feedback Collection

### 1. In-App Feedback

Implement shake-to-report:

```typescript
import { DeviceEventEmitter } from 'react-native';
import { Accelerometer } from 'expo-sensors';

// Detect shake gesture
Accelerometer.addListener(({ x, y, z }) => {
  const acceleration = Math.sqrt(x * x + y * y + z * z);
  if (acceleration > 2.5) {
    showFeedbackModal();
  }
});

function showFeedbackModal() {
  // Show modal with:
  // - Bug report
  // - Feature request
  // - General feedback
  // - Screenshot attachment
}
```

### 2. Feedback Form

Create form at `healthmedmanager.com/beta-feedback`:

**Fields:**
- Name (optional)
- Email
- Device (iOS/Android)
- OS Version
- App Version (auto-filled)
- Feedback Type (Bug, Feature Request, General)
- Description
- Screenshots (optional)
- Would you pay for this app? (Yes/No/Maybe)

**Submit to:**
- Notion database
- Google Sheets
- Or dedicated tool (e.g., UserVoice, Canny)

### 3. Surveys

Send after 1 week of testing:

**Key Questions:**
1. How easy was it to set up your first medication? (1-5)
2. How accurate was the prescription scanning? (1-5)
3. Did reminders work as expected? (Yes/No)
4. What feature did you like most?
5. What feature needs improvement?
6. Would you recommend this app to friends? (NPS score: 0-10)
7. Would you pay $4.99/month for premium features? (Yes/No/Maybe)
8. Any bugs or issues?
9. Any feature requests?

**Tools:**
- Google Forms
- Typeform
- SurveyMonkey

### 4. Analytics Tracking

Track beta user behavior:

```typescript
// Track beta-specific events
analyticsService.track('Beta Tester Action', {
  action: 'completed_onboarding',
  beta_phase: 'closed',
  device_type: Platform.OS,
});

// Track feature usage
analyticsService.features.aiAssistantOpened();
analyticsService.ocr.completed(...);

// Track errors
analyticsService.error.occurred({
  error: 'OCR Failed',
  screen: 'PrescriptionScanner',
  beta_phase: 'closed',
});
```

## Testing Checklist

### Core Functionality

**Authentication:**
- [ ] Sign up with email/password
- [ ] Sign in with Google (iOS + Android)
- [ ] Sign in with Apple (iOS only)
- [ ] Password reset
- [ ] Sign out
- [ ] Dev login (development builds only)

**Onboarding:**
- [ ] View onboarding slides
- [ ] Complete onboarding
- [ ] Skip onboarding

**Medication Management:**
- [ ] Add medication manually
- [ ] Scan prescription with OCR
- [ ] Edit medication
- [ ] Delete medication
- [ ] Set up schedule (daily, weekly, custom)
- [ ] Add multiple times per day
- [ ] Set duration (continuous, X days, until date)

**Reminders:**
- [ ] Receive push notification at scheduled time
- [ ] Mark dose as taken
- [ ] Skip dose with reason
- [ ] Add mood after taking
- [ ] Add notes

**History:**
- [ ] View calendar
- [ ] See daily timeline
- [ ] Filter by status (taken/skipped/pending)
- [ ] Search medications
- [ ] View adherence stats

**Premium Features:**
- [ ] View paywall
- [ ] Purchase subscription (use test account)
- [ ] Access AI assistant
- [ ] Generate PDF report
- [ ] Customize theme
- [ ] Restore purchases

**Settings:**
- [ ] Change interface mode (Simple/Caregiver)
- [ ] Toggle notifications
- [ ] Change language (if localized)
- [ ] View privacy policy
- [ ] View terms of service
- [ ] Delete account

### Device Compatibility

**iOS:**
- [ ] iPhone SE (small screen)
- [ ] iPhone 15 Pro (standard)
- [ ] iPhone 15 Pro Max (large)
- [ ] iPad (if supported)
- [ ] iOS 15.0 (minimum supported)
- [ ] iOS 17.0 (latest)

**Android:**
- [ ] Small phone (5" screen)
- [ ] Standard phone (6")
- [ ] Large phone (6.5"+)
- [ ] Tablet (if supported)
- [ ] Android 10 (minimum supported)
- [ ] Android 14 (latest)

### Edge Cases

- [ ] Airplane mode / offline usage
- [ ] Low battery mode
- [ ] Low storage
- [ ] Slow internet connection
- [ ] App in background for 24+ hours
- [ ] Receive notification while app is open
- [ ] Take photo in low light
- [ ] Scan blurry prescription
- [ ] Add 20+ medications
- [ ] Schedule complex medication (3x daily for 30 days)

### Performance

- [ ] App launches in < 3 seconds
- [ ] Screens load in < 1 second
- [ ] OCR processes in < 10 seconds
- [ ] AI responses in < 5 seconds
- [ ] No crashes during 30-minute session
- [ ] Smooth animations (60fps)
- [ ] Low battery drain

## Bug Reporting

### Severity Levels

**Critical (P0):**
- App crashes on launch
- Data loss
- Cannot sign in
- Cannot add medications
- Payment processing broken

**High (P1):**
- Feature completely broken
- Notifications not working
- OCR not working
- Cannot access premium features

**Medium (P2):**
- Feature partially broken
- UI issues
- Performance issues
- Minor data inconsistencies

**Low (P3):**
- Cosmetic issues
- Typos
- Feature requests

### Bug Report Template

```markdown
## Bug Report

**Title:** [Short description]

**Severity:** Critical / High / Medium / Low

**Device:** iPhone 15 Pro / Pixel 7
**OS:** iOS 17.0 / Android 14
**App Version:** 1.0.0 (Build 1)

**Steps to Reproduce:**
1. Open app
2. Tap "Add Medication"
3. Fill in name and dosage
4. Tap "Save"

**Expected Behavior:**
Medication should be added to the list

**Actual Behavior:**
App crashes with white screen

**Screenshots:**
[Attach screenshots]

**Logs:**
[Attach error logs if available]

**Additional Context:**
Happens every time, started after update to version 1.0.0
```

## Communication Plan

### Tester Onboarding

**Welcome Email:**
```
Subject: Welcome to Health Medication Manager Beta! 🎉

Hi [Name],

Thank you for joining our beta program!

You're part of an exclusive group helping us build the best medication management app. Your feedback is invaluable.

GETTING STARTED:
1. Install the app via TestFlight (iOS) or Google Play (Android)
2. Complete the onboarding
3. Add at least one medication
4. Test for 15-30 minutes daily if possible

FOCUS AREAS:
- Prescription scanning accuracy
- Reminder reliability
- Overall ease of use

HOW TO PROVIDE FEEDBACK:
- Shake your device to report bugs
- Email us: beta@healthmedmanager.com
- Fill out survey: [link]

REWARDS:
- Free Premium access for 6 months after launch
- Your name in the app credits (optional)
- Early access to new features

Questions? Reply to this email!

Best regards,
The Health Medication Manager Team
```

### Weekly Updates

Send every Friday:

```
Subject: Beta Update - Week [X]

Hi Beta Testers! 👋

This week's updates:

NEW FEATURES:
- Improved OCR accuracy (now 95%!)
- Faster AI assistant responses
- New confetti animation when marking doses

BUG FIXES:
- Fixed notification timing issue
- Resolved crash on iPad
- Fixed dark mode colors

COMING NEXT WEEK:
- Family sharing feature
- Medication interactions checker
- Widget support

THANK YOU:
Special thanks to Sarah M. for reporting the notification bug and John D. for the excellent UI suggestions!

Keep the feedback coming!

[Team Name]
```

### Feedback Response

Respond to all feedback within 24-48 hours:

```
Hi [Name],

Thank you for reporting this issue! We've identified the problem and are working on a fix for the next update.

In the meantime, here's a workaround: [describe workaround]

We'll notify you when it's fixed.

Thanks again for your help!

Best,
[Your Name]
```

## Launch Criteria

Before moving from beta to production, ensure:

### Quality Metrics

- [ ] **Crash-free rate:** > 99.5%
- [ ] **App Store rating:** > 4.5 stars (from beta testers)
- [ ] **Critical bugs:** 0 open
- [ ] **High priority bugs:** < 3 open
- [ ] **NPS score:** > 50
- [ ] **Feature completion:** 100% of planned features working

### Feedback Metrics

- [ ] **Survey responses:** > 50% of testers
- [ ] **Positive feedback:** > 70%
- [ ] **Would recommend:** > 60%
- [ ] **Would pay:** > 40%

### Performance Metrics

- [ ] **App launch:** < 3 seconds (avg)
- [ ] **Screen load:** < 1 second (avg)
- [ ] **OCR processing:** < 10 seconds (avg)
- [ ] **Battery drain:** < 5% per hour

### Business Metrics

- [ ] **Retention (Day 7):** > 40%
- [ ] **Trial conversion:** > 5%
- [ ] **Feature adoption (OCR):** > 60%
- [ ] **Feature adoption (AI):** > 30%

## Tools & Resources

### Testing Platforms

- **TestFlight (iOS):** https://developer.apple.com/testflight/
- **Google Play Testing:** https://play.google.com/console/internal-testing
- **EAS Build:** https://docs.expo.dev/build/introduction/

### Feedback Tools

- **Shake to Report:** https://www.instabug.com/
- **UserVoice:** https://www.uservoice.com/
- **Canny:** https://canny.io/
- **Google Forms:** https://forms.google.com/

### Analytics

- **Mixpanel:** https://mixpanel.com/
- **Firebase Analytics:** https://firebase.google.com/products/analytics
- **Amplitude:** https://amplitude.com/

### Bug Tracking

- **Linear:** https://linear.app/
- **Jira:** https://www.atlassian.com/software/jira
- **GitHub Issues:** https://github.com/features/issues

## Timeline

**Week 1-2: Internal Alpha**
- Build and distribute internal build
- Team testing
- Fix critical bugs
- Iterate on UX based on feedback

**Week 3-4: Closed Beta**
- Invite 50-100 external testers
- Gather feedback via surveys
- Fix high-priority bugs
- Monitor analytics

**Week 5-8: Open Beta**
- Open to public (500-1000 testers)
- Scale infrastructure
- Monitor performance
- Prepare for launch

**Week 9: Pre-Launch**
- Final bug fixes
- Submit to app stores
- Prepare marketing materials
- Brief support team

**Week 10: Launch!** 🚀

---

**Estimated Time:** 5 hours setup + ongoing management
**Cost:** $0 (TestFlight and Google Play testing are free)
**Expected Outcomes:**
- 50-100 pieces of feedback
- 20-50 bugs identified and fixed
- Validation of product-market fit
- Launch-ready app

# App Store Assets Guide - Health Medication Manager

Complete guide for creating all visual assets required for App Store and Google Play Store submission.

## Table of Contents

1. [App Icons](#1-app-icons)
2. [Screenshots](#2-screenshots)
3. [Preview Videos](#3-preview-videos)
4. [Marketing Assets](#4-marketing-assets)
5. [Localization](#5-localization)
6. [Design Tools & Resources](#6-design-tools--resources)

---

## 1. App Icons

### 1.1 iOS App Icon Requirements

**Sizes Required:**

| Device | Size | @Scale | Filename |
|--------|------|--------|----------|
| iPhone | 180x180 | @3x | icon-180.png |
| iPhone | 120x120 | @2x | icon-120.png |
| iPad Pro | 167x167 | @2x | icon-167.png |
| iPad | 152x152 | @2x | icon-152.png |
| App Store | 1024x1024 | @1x | icon-1024.png |

**Technical Specifications:**
- Format: PNG (no transparency)
- Color space: sRGB or P3
- No alpha channel
- No rounded corners (iOS adds automatically)
- No text overlay (poor readability at small sizes)

**Design Guidelines:**
- Simple, recognizable shape
- Bold colors with good contrast
- Center-focused design (edges get cropped)
- Avoid fine details (won't be visible at small sizes)
- Test at actual size on device

### 1.2 Android App Icon Requirements

**Adaptive Icon (Modern Android):**

| Type | Size | Purpose |
|------|------|---------|
| Foreground | 1024x1024 | Icon foreground layer |
| Background | 1024x1024 | Icon background layer |

**Legacy Icon:**

| Density | Size | Filename |
|---------|------|----------|
| MDPI | 48x48 | ic_launcher.png |
| HDPI | 72x72 | ic_launcher.png |
| XHDPI | 96x96 | ic_launcher.png |
| XXHDPI | 144x144 | ic_launcher.png |
| XXXHDPI | 192x192 | ic_launcher.png |
| Play Store | 512x512 | ic_launcher-playstore.png |

**Technical Specifications:**
- Format: PNG with transparency (foreground only)
- Safe zone: Center 66% of canvas
- Foreground can be transparent
- Background must be solid or gradient

### 1.3 Design Concept for Health Med Icon

**Recommended Design:**
```
Background: Gradient (#78A8CF → #A8D5BA)
Foreground: White pill icon with calendar mark
Alternative: Heart with plus sign
```

**Color Palette:**
- Primary: #78A8CF (Serenity Blue)
- Secondary: #A8D5BA (Soft Green)
- Accent: #FFFFFF (White)

**Tools:**
- Figma template: [Download Here]
- Sketch template: [Download Here]
- Adobe Illustrator template: [Download Here]

---

## 2. Screenshots

### 2.1 iOS Screenshots

**Required Devices:**

| Device | Size | Orientation |
|--------|------|-------------|
| iPhone 15 Pro Max | 1290x2796 | Portrait |
| iPhone 15 Pro | 1179x2556 | Portrait |
| iPhone 8 Plus | 1242x2208 | Portrait |
| iPad Pro 12.9" | 2048x2732 | Portrait |

**Number of Screenshots:**
- Minimum: 3
- Maximum: 10
- Recommended: 5-6

**Order Matters:**
- First screenshot is most important
- Shows as preview in search results
- Tells your app's story in sequence

### 2.2 Android Screenshots

**Required:**

| Type | Size | Aspect Ratio |
|------|------|--------------|
| Phone | 1080x1920 | 9:16 |
| 7" Tablet | 1200x1920 | - |
| 10" Tablet | 1600x2560 | - |

**Number of Screenshots:**
- Minimum: 2
- Maximum: 8
- Recommended: 4-6

### 2.3 Screenshot Content Strategy

**Screenshot 1: Hero/Welcome**
- Welcome screen or main dashboard
- Tagline: "Nunca Esqueça Suas Medicações"
- Clean, simple, inviting

**Screenshot 2: Key Feature - Medication List**
- Show medication list with upcoming doses
- Highlight: "Organize todas as suas medicações"
- Include streak badge visible

**Screenshot 3: Key Feature - Reminders**
- Notification mockup
- Highlight: "Lembretes Inteligentes"
- Show phone notification UI

**Screenshot 4: Key Feature - OCR**
- Camera scanning prescription
- Before/After of prescription → extracted data
- Highlight: "Escaneamento Automático de Receitas"

**Screenshot 5: Analytics/Reports**
- Calendar view or adherence chart
- Highlight: "Acompanhe seu Progresso"
- Show streak, percentage taken

**Screenshot 6: Premium Features** (optional)
- Feature comparison or premium UI
- Highlight: "Recursos Premium"
- Show AI assistant or PDF report

### 2.4 Screenshot Design Template

```
┌─────────────────────┐
│                     │
│                     │  ← Device Frame (optional)
│   ┌─────────────┐   │
│   │             │   │
│   │             │   │
│   │   App UI    │   │  ← Actual App Screenshot
│   │             │   │
│   │             │   │
│   └─────────────┘   │
│                     │
│  "Feature Title"    │  ← Text Overlay (optional)
│  Short description  │
│                     │
└─────────────────────┘
```

**Text Overlay Guidelines:**
- Font: San Francisco (iOS) / Roboto (Android)
- Size: Large title (40-60pt), small description (20-30pt)
- Color: High contrast with background
- Keep text minimal (max 10 words)
- Portuguese primary, English secondary

### 2.5 Screenshot Creation Tools

**Design Tools:**
- **Figma** (recommended, free)
  - Template: [Health Med Screenshot Template]
  - Devices frames library built-in

- **Sketch** (Mac only)
  - Plugin: Sketch Runner for device frames

- **Photoshop/Illustrator**
  - Use device mockup PSDs

**Screenshot Apps:**
- **Simulator** (iOS) - Built-in screenshot tool
- **Android Studio** - Emulator screenshots
- **Screely** - Add device frames online
- **Rotato** - 3D device mockups

**Screenshot Generators:**
- **App Store Screenshot Generator** - https://www.appscreenshot.com
- **AppLaunchpad** - https://theapplaunchpad.com
- **Previewed** - https://previewed.app

### 2.6 Creating Screenshots: Step-by-Step

**Method 1: From Simulator/Emulator**

```bash
# iOS Simulator
1. Open app in simulator
2. Navigate to screen
3. Cmd + S to save screenshot
4. Find in ~/Desktop
5. Add device frame and text in Figma

# Android Emulator
1. Open app in emulator
2. Navigate to screen
3. Camera icon in emulator toolbar
4. Find in ~/AndroidStudioProjects
5. Add device frame and text in Figma
```

**Method 2: From Real Device**

```bash
# iOS Device
1. Connect device to Mac
2. Open Xcode → Window → Devices and Simulators
3. Select device, click "Take Screenshot"
4. Edit in Figma

# Android Device
1. Enable Developer Options
2. Connect via USB
3. Use Android Studio Device File Explorer
4. Navigate to screen and capture
```

**Method 3: Design Mockups**

```bash
# For pixel-perfect screenshots
1. Export app screens as images
2. Import to Figma/Sketch
3. Place in device frame
4. Add text overlays and backgrounds
5. Export at required sizes
```

---

## 3. Preview Videos

### 3.1 App Preview Video (iOS)

**Requirements:**
- Duration: 15-30 seconds
- Format: .mov, .m4v, or .mp4
- Codec: H.264 or HEVC
- Resolution: Matches screenshot sizes
- Orientation: Portrait (recommended)
- Max file size: 500 MB
- Frame rate: 30 fps

**Sizes Required:**

| Device | Resolution |
|--------|------------|
| iPhone 15 Pro Max | 1290x2796 |
| iPhone 15 Pro | 1179x2556 |
| iPad Pro 12.9" | 2048x2732 |

### 3.2 Feature Graphic Video (Android)

**Requirements:**
- Duration: 15-30 seconds
- Format: .mp4 or .webm
- Resolution: 1920x1080 (landscape) or 1080x1920 (portrait)
- Max file size: 100 MB
- Frame rate: 30 fps

### 3.3 Video Content Strategy

**15-30 Second Video Structure:**

```
[0-3s]   App icon animation + title
[3-8s]   Core feature 1: Adding medication
[8-13s]  Core feature 2: Receiving reminder
[13-18s] Core feature 3: Tracking progress
[18-23s] Premium features (optional)
[23-30s] Call to action + app name
```

**Narration Script (Portuguese):**

```
[0s] Health Medication Manager
[3s] Adicione suas medicações em segundos
[8s] Receba lembretes no horário certo
[13s] Acompanhe sua evolução diária
[18s] Recursos premium: IA, relatórios e muito mais
[23s] Baixe agora e nunca mais esqueça suas medicações
```

**Visual Guidelines:**
- Show actual app UI (not animations)
- Use real hands interacting with app
- Smooth transitions (0.3-0.5s)
- Background music (subtle, non-intrusive)
- No voiceover (text overlays only)
- Captions for accessibility

### 3.4 Video Creation Tools

**Screen Recording:**
- **iOS**: QuickTime Player (free)
  ```bash
  1. Connect iPhone to Mac
  2. Open QuickTime
  3. File → New Movie Recording
  4. Select iPhone from dropdown
  5. Click record
  ```

- **Android**: AZ Screen Recorder (free)
  - Install from Play Store
  - Enable floating button
  - Record while using app

**Video Editing:**
- **iMovie** (free, Mac/iOS)
- **DaVinci Resolve** (free, professional)
- **Adobe Premiere Pro** (paid, professional)
- **Final Cut Pro** (paid, Mac)
- **Canva** (free/paid, browser-based)

**Text Animation:**
- **Motion** (Mac)
- **After Effects** (paid)
- **Keynote** (free, Mac) - Simple text animations

### 3.5 Video Production Checklist

Pre-Production:
- [ ] Write script (15-30s)
- [ ] Storyboard key screens
- [ ] Prepare demo account with data
- [ ] Choose background music

Production:
- [ ] Record screen at highest resolution
- [ ] Capture each segment separately
- [ ] Record multiple takes
- [ ] Ensure good lighting (for hands)

Post-Production:
- [ ] Edit clips together
- [ ] Add transitions
- [ ] Add text overlays
- [ ] Add background music (low volume)
- [ ] Add captions
- [ ] Export at correct resolution
- [ ] Test on device before uploading

---

## 4. Marketing Assets

### 4.1 Feature Graphic (Android)

**Requirements:**
- Size: 1024x500 pixels
- Format: PNG or JPEG
- Max file size: 1 MB
- No transparency

**Content:**
- App name
- Tagline: "Nunca Esqueça Suas Medicações"
- Key visuals (pill icon, phone mockup)
- Gradient background (#78A8CF → #A8D5BA)

**Design Template:**
```
┌────────────────────────────────────────┐
│                                        │
│  💊  Health Medication Manager         │
│                                        │
│  Nunca Esqueça Suas Medicações        │
│                                        │
│  [Phone mockup showing app]            │
│                                        │
└────────────────────────────────────────┘
```

### 4.2 Promotional Text

**Short Description (80 chars max):**
```
Gerencie medicações, receba lembretes e nunca mais esqueça suas doses
```

**Long Description (4000 chars max):**

See `APP_STORE_OPTIMIZATION.md` for full copy.

**Key Bullet Points:**
- 💊 Organize todas as suas medicações em um só lugar
- ⏰ Lembretes inteligentes no horário certo
- 📸 Escaneamento automático de receitas médicas
- 📊 Acompanhe sua adesão ao tratamento
- 👨‍⚕️ Modo cuidador para gerenciar medicações de familiares
- 🔒 100% seguro e privado - dados criptografados

### 4.3 Press Kit

Create a press kit folder with:

```
/press-kit/
  /icons/
    app-icon-1024.png
    app-icon-512.png
    app-icon.svg
  /screenshots/
    screenshot-1.png
    screenshot-2.png
    ...
  /logos/
    logo-horizontal.png
    logo-vertical.png
    logo-icon-only.png
  /mockups/
    phone-mockup-1.png
    phone-mockup-2.png
  /videos/
    preview-video.mp4
  brand-guidelines.pdf
  fact-sheet.pdf
  README.md
```

**Fact Sheet Contents:**
- App name, tagline
- Release date
- Platforms (iOS 14+, Android 8+)
- Price (Free with IAP)
- Key features
- Company information
- Contact information
- High-resolution logos

---

## 5. Localization

### 5.1 Primary Language: Portuguese (Brazil)

**All text must be in PT-BR:**
- Screenshot overlays
- App Store description
- Keywords
- Promotional text
- Privacy policy link text

### 5.2 Secondary Languages (Optional)

If expanding internationally:
- English (US)
- Spanish (Spain/Latin America)
- French (France)

**Localized Assets Required Per Language:**
- Screenshots with translated text
- App Store description
- Keywords
- Preview video (optional)

### 5.3 Translation Quality

**Professional Translation:**
- Use native speakers
- Context-aware (medical terminology)
- Consistent terminology across app and store

**Translation Services:**
- Gengo - https://gengo.com
- Transifex - https://www.transifex.com
- DeepL Pro - https://www.deepl.com/pro

---

## 6. Design Tools & Resources

### 6.1 Recommended Tools

**Design:**
- **Figma** (free) - https://figma.com
  - Collaborative
  - Device frames built-in
  - Export to all sizes

- **Sketch** (Mac, paid) - https://sketch.com
  - Mac-native
  - Extensive plugin ecosystem

- **Adobe Creative Cloud**
  - Photoshop - Raster graphics
  - Illustrator - Vector graphics
  - XD - UI design

**Mockups:**
- **Rotato** - https://rotato.app
- **Previewed** - https://previewed.app
- **Mockuuups** - https://mockuuups.studio

**Icons:**
- **SF Symbols** (iOS) - https://developer.apple.com/sf-symbols/
- **Material Icons** (Android) - https://fonts.google.com/icons
- **Remix Icon** - https://remixicon.com

**Fonts:**
- **San Francisco** (iOS) - Built into macOS
- **Roboto** (Android) - https://fonts.google.com/specimen/Roboto

### 6.2 Device Mockup Resources

**Free Mockups:**
- **Facebook Design** - https://facebook.design/devices
- **MockuPhone** - https://mockuphone.com
- **Screely** - https://www.screely.com

**Premium Mockups:**
- **LS Graphics** - https://www.ls.graphics
- **Mockup World** - https://www.mockupworld.co
- **GraphicBurger** - https://graphicburger.com

### 6.3 Stock Photos (for Marketing)

**Free:**
- **Unsplash** - https://unsplash.com
- **Pexels** - https://pexels.com
- **Pixabay** - https://pixabay.com

**Paid:**
- **iStock** - https://istockphoto.com
- **Shutterstock** - https://shutterstock.com
- **Adobe Stock** - https://stock.adobe.com

**Search Terms:**
- "elderly medication"
- "pill organizer"
- "senior healthcare"
- "family caregiver"
- "medication reminder"

### 6.4 Color Tools

**Palette Generators:**
- **Coolors** - https://coolors.co
- **Adobe Color** - https://color.adobe.com

**Accessibility Checkers:**
- **WebAIM Contrast Checker** - https://webaim.org/resources/contrastchecker/
- **Stark** (Figma plugin) - Check color contrast

**Health Med Color Palette:**
```css
Primary:    #78A8CF (Serenity Blue)
Secondary:  #A8D5BA (Soft Green)
Warning:    #FFC857 (Yellow)
Error:      #FF6B6B (Soft Red)
Success:    #A8D5BA (Green)
Background: #F6F9FB (Light Gray)
Text:       #2C3E50 (Dark Blue-Gray)
```

---

## 7. Asset Checklist

### iOS App Store

Icon:
- [ ] 1024x1024 App Store icon (PNG, no transparency)
- [ ] 180x180 iPhone icon @3x
- [ ] 120x120 iPhone icon @2x
- [ ] 167x167 iPad icon @2x
- [ ] 152x152 iPad icon @2x

Screenshots:
- [ ] 1290x2796 iPhone 15 Pro Max (3-10 images)
- [ ] 1179x2556 iPhone 15 Pro (3-10 images)
- [ ] 1242x2208 iPhone 8 Plus (3-10 images)
- [ ] 2048x2732 iPad Pro 12.9" (3-10 images)

Video (optional):
- [ ] 15-30s preview video for each size

Text:
- [ ] App name (30 chars max)
- [ ] Subtitle (30 chars max)
- [ ] Promotional text (170 chars max)
- [ ] Description (4000 chars max)
- [ ] Keywords (100 chars max)
- [ ] What's New (4000 chars max)

### Google Play Store

Icon:
- [ ] 512x512 High-res icon (PNG)
- [ ] 1024x1024 Adaptive icon foreground
- [ ] 1024x1024 Adaptive icon background

Screenshots:
- [ ] 1080x1920 Phone (2-8 images)
- [ ] 1200x1920 7" Tablet (2-8 images)
- [ ] 1600x2560 10" Tablet (2-8 images)

Graphics:
- [ ] 1024x500 Feature graphic (PNG/JPEG)
- [ ] 180x120 Promo graphic (optional)
- [ ] 1024x1024 TV banner (optional, if supporting Android TV)

Video (optional):
- [ ] YouTube preview video URL

Text:
- [ ] Short description (80 chars max)
- [ ] Full description (4000 chars max)
- [ ] What's New (500 chars max)

---

## 8. Export Settings

### Figma Export Settings

```
Icons:
- Format: PNG
- Scale: 1x, 2x, 3x
- Suffix: @2x, @3x
- Compression: Lossless

Screenshots:
- Format: PNG
- Scale: 1x (actual size)
- Compression: Lossless
- Color Profile: sRGB

Vectors:
- Format: SVG
- Include IDs
- Outline text
```

### Photoshop Export Settings

```
File → Export → Export As...

Format: PNG
Quality: Maximum
Metadata: None
Color Space: sRGB
Resize: Actual size
Suffix: -@2x, -@3x
```

---

## 9. Quality Checklist

Before Submission:

Visual Quality:
- [ ] All images high resolution (no pixelation)
- [ ] Consistent color palette across all assets
- [ ] Text readable at actual size
- [ ] No typos in screenshots or descriptions
- [ ] Consistent branding (fonts, colors, style)

Technical Quality:
- [ ] All images correct size
- [ ] All images correct format
- [ ] File sizes under limits
- [ ] No alpha channel on app icon
- [ ] Color space sRGB

Content Quality:
- [ ] Screenshots show actual app UI
- [ ] No fake features or misleading images
- [ ] No competitor mentions or comparisons
- [ ] No pricing in screenshots (can change)
- [ ] Translations accurate and natural

Legal:
- [ ] No copyrighted images without permission
- [ ] No stock photo watermarks
- [ ] Privacy policy URL live and accessible
- [ ] Terms of service URL live and accessible

---

**Last Updated:** November 2025
**Version:** 1.0.0
**Status:** 📱 Ready for Asset Creation

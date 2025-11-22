# Widget Setup Guide

This guide explains how to set up home screen widgets for iOS and Android.

## Overview

The app includes home screen widgets that display:
- **Next medication**: Time and details of the next scheduled dose
- **Today's progress**: Number of doses taken vs total
- **Streak**: Current medication adherence streak
- **Daily schedule**: Full list of today's medications (large widget only)

## Widget Sizes

### iOS (WidgetKit)
- **Small**: 155x155pt - Shows next medication only
- **Medium**: 329x155pt - Shows next medication + stats
- **Large**: 329x345pt - Shows full daily schedule

### Android (Glance API / App Widgets)
- **Small**: 2x2 grid - Shows next medication
- **Medium**: 4x2 grid - Shows next medication + stats
- **Large**: 4x4 grid - Shows full daily schedule

## Implementation

### Widget Component

The widget UI is implemented in `src/widgets/MedicationWidget.tsx`:

```typescript
<MedicationWidget
  data={{
    nextMedication: {
      name: 'Losartana 50mg',
      time: '14:00',
      dosage: '1 comprimido'
    },
    todayStats: {
      total: 4,
      taken: 2,
      pending: 2
    },
    streak: 15
  }}
  size="medium"
/>
```

### Widget Service

The widget service (`src/services/widgetService.ts`) manages data updates:

```typescript
import { widgetService } from '@/services/widgetService';

// Update widget after logging a dose
await widgetService.refreshWidget({
  medications: medicationsList,
  logs: todayLogs,
  streak: currentStreak
});

// Clear widget on logout
await widgetService.clearWidgetData();
```

## iOS Setup (WidgetKit)

### 1. Create Widget Extension

1. Open the iOS project in Xcode:
   ```bash
   cd apps/mobile/ios
   open HealthMed.xcworkspace
   ```

2. Add a new target:
   - File → New → Target
   - Choose "Widget Extension"
   - Product Name: `HealthMedWidget`
   - Language: Swift
   - Include Configuration Intent: ✅ (for widget configuration)

### 2. Widget Configuration

Create `HealthMedWidget/HealthMedWidget.swift`:

```swift
import WidgetKit
import SwiftUI

struct Provider: TimelineProvider {
    func placeholder(in context: Context) -> WidgetEntry {
        WidgetEntry(date: Date(), widgetData: mockData)
    }

    func getSnapshot(in context: Context, completion: @escaping (WidgetEntry) -> ()) {
        let entry = WidgetEntry(date: Date(), widgetData: loadWidgetData())
        completion(entry)
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<Entry>) -> ()) {
        let currentDate = Date()
        let widgetData = loadWidgetData()

        // Create entry for current time
        let entry = WidgetEntry(date: currentDate, widgetData: widgetData)

        // Refresh every 15 minutes
        let nextUpdate = Calendar.current.date(byAdding: .minute, value: 15, to: currentDate)!
        let timeline = Timeline(entries: [entry], policy: .after(nextUpdate))

        completion(timeline)
    }

    func loadWidgetData() -> WidgetData {
        // Load from shared UserDefaults
        let sharedDefaults = UserDefaults(suiteName: "group.com.healthmed.app")
        guard let jsonString = sharedDefaults?.string(forKey: "widgetData"),
              let jsonData = jsonString.data(using: .utf8) else {
            return mockData
        }

        let decoder = JSONDecoder()
        return (try? decoder.decode(WidgetData.self, from: jsonData)) ?? mockData
    }
}

struct WidgetEntry: TimelineEntry {
    let date: Date
    let widgetData: WidgetData
}

struct WidgetData: Codable {
    let nextMedication: NextMedication?
    let todayStats: TodayStats
    let streak: Int

    struct NextMedication: Codable {
        let name: String
        let time: String
        let dosage: String
    }

    struct TodayStats: Codable {
        let total: Int
        let taken: Int
        let pending: Int
    }
}

struct HealthMedWidgetEntryView : View {
    var entry: Provider.Entry
    @Environment(\.widgetFamily) var family

    var body: some View {
        switch family {
        case .systemSmall:
            SmallWidgetView(data: entry.widgetData)
        case .systemMedium:
            MediumWidgetView(data: entry.widgetData)
        case .systemLarge:
            LargeWidgetView(data: entry.widgetData)
        @unknown default:
            SmallWidgetView(data: entry.widgetData)
        }
    }
}

struct SmallWidgetView: View {
    let data: WidgetData

    var body: some View {
        ZStack {
            Color(red: 0.96, green: 0.97, blue: 0.98)

            VStack(spacing: 8) {
                HStack {
                    VStack(alignment: .leading, spacing: 2) {
                        Text("💊")
                            .font(.system(size: 20))
                        Text("Health Med")
                            .font(.system(size: 10, weight: .semibold))
                            .foregroundColor(.secondary)
                    }
                    Spacer()
                }

                Spacer()

                if let next = data.nextMedication {
                    VStack(spacing: 4) {
                        Text(next.time)
                            .font(.system(size: 24, weight: .bold))
                            .foregroundColor(Color(red: 0.47, green: 0.66, blue: 0.81))
                        Text(next.name)
                            .font(.system(size: 14, weight: .semibold))
                            .lineLimit(1)
                        Text(next.dosage)
                            .font(.system(size: 12))
                            .foregroundColor(.secondary)
                            .lineLimit(1)
                    }
                } else {
                    VStack(spacing: 4) {
                        Text("✅")
                            .font(.system(size: 32))
                        Text("Tudo feito!")
                            .font(.system(size: 12, weight: .semibold))
                            .foregroundColor(.secondary)
                    }
                }

                Spacer()

                Divider()
                Text("\(data.todayStats.taken)/\(data.todayStats.total) hoje")
                    .font(.system(size: 11, weight: .semibold))
                    .foregroundColor(.secondary)
            }
            .padding(16)
        }
    }
}

@main
struct HealthMedWidget: Widget {
    let kind: String = "HealthMedWidget"

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: Provider()) { entry in
            HealthMedWidgetEntryView(entry: entry)
        }
        .configurationDisplayName("Medicações")
        .description("Veja suas próximas medicações")
        .supportedFamilies([.systemSmall, .systemMedium, .systemLarge])
    }
}
```

### 3. Configure App Groups

1. In Xcode, select the main app target
2. Go to "Signing & Capabilities"
3. Add capability "App Groups"
4. Create group: `group.com.healthmed.app`
5. Repeat for the widget extension target

### 4. Update React Native Code

In `widgetService.ts`, update the shared storage access:

```typescript
import SharedGroupPreferences from 'react-native-shared-group-preferences';

async updateWidgetData(data: MedicationWidgetData): Promise<void> {
  try {
    await AsyncStorage.setItem(WIDGET_DATA_KEY, JSON.stringify(data));

    // Update iOS widget via App Groups
    if (Platform.OS === 'ios') {
      await SharedGroupPreferences.setItem(
        'widgetData',
        JSON.stringify(data),
        'group.com.healthmed.app'
      );
    }

    console.log('✅ Widget data updated');
  } catch (error) {
    console.error('Failed to update widget data:', error);
  }
}
```

### 5. Install Dependencies

```bash
cd apps/mobile
npm install react-native-shared-group-preferences --legacy-peer-deps
npx pod-install
```

## Android Setup (Glance API)

### 1. Add Widget Dependencies

In `apps/mobile/android/app/build.gradle`:

```gradle
dependencies {
    // ... existing dependencies

    // Glance API for widgets
    implementation "androidx.glance:glance-appwidget:1.0.0"
    implementation "androidx.glance:glance-material3:1.0.0"
}
```

### 2. Create Widget Provider

Create `android/app/src/main/kotlin/com/healthmed/app/widgets/MedicationWidget.kt`:

```kotlin
package com.healthmed.app.widgets

import android.content.Context
import androidx.compose.runtime.Composable
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.glance.GlanceId
import androidx.glance.GlanceModifier
import androidx.glance.appwidget.GlanceAppWidget
import androidx.glance.appwidget.provideContent
import androidx.glance.background
import androidx.glance.currentState
import androidx.glance.layout.*
import androidx.glance.text.FontWeight
import androidx.glance.text.Text
import androidx.glance.text.TextStyle
import androidx.glance.unit.ColorProvider
import com.google.gson.Gson

class MedicationWidget : GlanceAppWidget() {
    override suspend fun provideGlance(context: Context, id: GlanceId) {
        provideContent {
            val widgetData = loadWidgetData()
            MedicationWidgetContent(widgetData)
        }
    }

    @Composable
    private fun MedicationWidgetContent(data: WidgetData?) {
        Column(
            modifier = GlanceModifier
                .fillMaxSize()
                .background(ColorProvider(android.graphics.Color.parseColor("#F6F9FB")))
                .padding(16.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            if (data?.nextMedication != null) {
                Text(
                    text = data.nextMedication.time,
                    style = TextStyle(
                        fontSize = 24.sp,
                        fontWeight = FontWeight.Bold,
                        color = ColorProvider(android.graphics.Color.parseColor("#78A8CF"))
                    )
                )
                Spacer(modifier = GlanceModifier.height(8.dp))
                Text(
                    text = data.nextMedication.name,
                    style = TextStyle(fontSize = 14.sp, fontWeight = FontWeight.Medium)
                )
                Text(
                    text = data.nextMedication.dosage,
                    style = TextStyle(fontSize = 12.sp)
                )
            } else {
                Text(
                    text = "✅",
                    style = TextStyle(fontSize = 32.sp)
                )
                Spacer(modifier = GlanceModifier.height(4.dp))
                Text(
                    text = "Tudo feito!",
                    style = TextStyle(fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                )
            }

            Spacer(modifier = GlanceModifier.height(16.dp))

            data?.todayStats?.let { stats ->
                Text(
                    text = "${stats.taken}/${stats.total} doses hoje",
                    style = TextStyle(fontSize = 11.sp, fontWeight = FontWeight.SemiBold)
                )
            }
        }
    }

    private fun loadWidgetData(): WidgetData? {
        val prefs = currentState<Preferences>()
        val jsonString = prefs[stringPreferencesKey("widgetData")] ?: return null
        return Gson().fromJson(jsonString, WidgetData::class.java)
    }
}

data class WidgetData(
    val nextMedication: NextMedication?,
    val todayStats: TodayStats,
    val streak: Int
)

data class NextMedication(
    val name: String,
    val time: String,
    val dosage: String
)

data class TodayStats(
    val total: Int,
    val taken: Int,
    val pending: Int
)
```

### 3. Register Widget Receiver

Create `android/app/src/main/kotlin/com/healthmed/app/widgets/MedicationWidgetReceiver.kt`:

```kotlin
package com.healthmed.app.widgets

import androidx.glance.appwidget.GlanceAppWidget
import androidx.glance.appwidget.GlanceAppWidgetReceiver

class MedicationWidgetReceiver : GlanceAppWidgetReceiver() {
    override val glanceAppWidget: GlanceAppWidget = MedicationWidget()
}
```

### 4. Add to AndroidManifest.xml

In `android/app/src/main/AndroidManifest.xml`:

```xml
<application>
    <!-- ... existing content ... -->

    <!-- Widget Receiver -->
    <receiver
        android:name=".widgets.MedicationWidgetReceiver"
        android:exported="true">
        <intent-filter>
            <action android:name="android.appwidget.action.APPWIDGET_UPDATE" />
        </intent-filter>
        <meta-data
            android:name="android.appwidget.provider"
            android:resource="@xml/medication_widget_info" />
    </receiver>
</application>
```

### 5. Create Widget Info

Create `android/app/src/main/res/xml/medication_widget_info.xml`:

```xml
<?xml version="1.0" encoding="utf-8"?>
<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android"
    android:minWidth="250dp"
    android:minHeight="110dp"
    android:targetCellWidth="4"
    android:targetCellHeight="2"
    android:updatePeriodMillis="900000"
    android:description="@string/widget_description"
    android:initialLayout="@layout/widget_loading"
    android:previewImage="@drawable/widget_preview"
    android:resizeMode="horizontal|vertical"
    android:widgetCategory="home_screen">
</appwidget-provider>
```

## Usage in App

### Update Widget After Actions

```typescript
import { widgetService } from '@/services/widgetService';
import { trpc } from '@/lib/trpc';

// After logging a dose
const handleMarkDose = async (medicationId: string, status: 'taken' | 'skipped') => {
  await logMutation.mutateAsync({
    medicationId,
    status,
    timestamp: new Date(),
  });

  // Refresh widget
  const medications = await trpc.medication.list.fetch();
  const logs = await trpc.medicationLog.getTodayLogs.fetch();
  const streak = await trpc.user.getStreak.fetch();

  await widgetService.refreshWidget({
    medications,
    logs,
    streak,
  });
};
```

### Clear on Logout

```typescript
import { widgetService } from '@/services/widgetService';

const handleLogout = async () => {
  await signOut();
  await widgetService.clearWidgetData();
};
```

## Testing

### iOS
1. Build the widget extension in Xcode
2. Run on simulator or device
3. Long press home screen → Add widget → HealthMed
4. Widget should display mock data initially
5. Log a dose in the app → widget updates

### Android
1. Build the app with widget support
2. Run on device/emulator
3. Long press home screen → Widgets → HealthMed
4. Drag widget to home screen
5. Log a dose in the app → widget updates

## Troubleshooting

### Widget Not Updating (iOS)
- Check App Group is configured correctly
- Verify widget extension has access to shared UserDefaults
- Check widget refresh timeline (15 minutes)
- Force-refresh: Remove and re-add widget

### Widget Not Updating (Android)
- Check widget update interval (15 minutes minimum)
- Verify SharedPreferences access
- Check Android battery optimization settings
- Force-refresh: Remove and re-add widget

### Widget Shows Old Data
- Widget data is cached for performance
- Updates occur every 15 minutes or when app is opened
- Manual refresh: Open app and navigate to home screen

## Performance

- **Update Frequency**: Every 15 minutes (iOS/Android system limit)
- **Data Size**: < 1KB (JSON serialized)
- **Battery Impact**: Minimal (no background processes)
- **Network Usage**: None (uses cached local data)

## Future Enhancements

- [ ] Interactive buttons (mark dose from widget)
- [ ] Multiple widget configurations (different medications)
- [ ] Dark mode support
- [ ] Customizable themes
- [ ] Apple Watch complication
- [ ] Lock screen widget (iOS 16+)
- [ ] Interactive widgets (iOS 17+ / Android 12+)

## Resources

- [Apple WidgetKit Documentation](https://developer.apple.com/documentation/widgetkit)
- [Android Glance API Guide](https://developer.android.com/jetpack/compose/glance)
- [Expo Widget Guide](https://docs.expo.dev/versions/latest/sdk/widget/)
- [React Native Shared Group Preferences](https://github.com/KjellConnelly/react-native-shared-group-preferences)

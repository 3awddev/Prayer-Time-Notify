# Prayer Times App - Design Guidelines

## Brand Identity

**Purpose**: A spiritual companion that helps Muslims perform their five daily prayers on time through precise, location-based calculations.

**Aesthetic Direction**: Editorial/refined meets organic/natural
- Calm, reverent, trustworthy atmosphere
- Typographic clarity with generous breathing room
- Subtle Islamic geometric patterns (non-literal, respectful)
- Earth tones evoking tranquility and focus

**Memorable Element**: Prayer times displayed with elegant type hierarchy and subtle sunrise/sunset gradient transitions that shift throughout the day.

## Navigation Architecture

**Root Navigation**: Bottom Tab Navigation (3 tabs)

**Tabs**:
1. **Home** - Today's prayer times with countdown to next prayer
2. **Qibla** - Compass pointing to Mecca
3. **Settings** - Notifications, location, audio preferences

**Modal Screens**:
- Location Search (presented over Home)
- Notification Permission prompt (one-time, on first launch)

## Screen-by-Screen Specifications

### 1. Home Screen (Prayer Times)
**Purpose**: Display today's five prayer times with countdown to next prayer.

**Layout**:
- Header: Transparent, no title, right button: location name (tappable to open Location Search)
- Main content: Scrollable
- Safe area insets: top = insets.top + Spacing.xl, bottom = tabBarHeight + Spacing.xl

**Components**:
- Current date (Hijri + Gregorian) at top
- Large countdown card: "Asr in 2h 34m" (shows next upcoming prayer)
- List of 5 prayer times (Fajr, Dhuhr, Asr, Maghrib, Isha):
  - Prayer name
  - Time (large, legible)
  - Visual indicator for current/completed prayers (subtle checkmark or highlight)
- Pull to refresh gesture

**Empty State**: When location not set, show empty-location.png with message "Set your location to see prayer times" and "Set Location" button.

### 2. Qibla Compass Screen
**Purpose**: Show direction to Mecca using device compass.

**Layout**:
- Header: Transparent, title: "Qibla Direction"
- Main content: Non-scrollable, centered compass
- Safe area insets: top = insets.top + Spacing.xl, bottom = tabBarHeight + Spacing.xl

**Components**:
- Large compass illustration (qibla-compass.png) that rotates based on device orientation
- Distance to Mecca text below compass
- Small instruction text: "Point your device north"

**Permission State**: If location/compass permission not granted, show permission-prompt.png with explanation and button to open settings.

### 3. Settings Screen
**Purpose**: Configure notifications, location, adhan audio, and app preferences.

**Layout**:
- Header: Default Material header, title: "Settings"
- Main content: Scrollable form/list
- Safe area insets: top = Spacing.xl, bottom = tabBarHeight + Spacing.xl

**Sections**:
1. **Profile** (even without auth):
   - Avatar (preset mosque silhouette icon)
   - Display name field (optional, for personalization)
2. **Location**:
   - Current location display with edit button
   - Auto-detect toggle
3. **Notifications**:
   - Enable/disable for each prayer time
   - Notification sound selection (Adhan audio)
   - Lead time before prayer (5/10/15 mins)
4. **Audio**:
   - Auto-play Adhan toggle
   - Volume control
   - Adhan reciter selection
5. **Appearance**:
   - Theme: Light/Dark/System
6. **About**:
   - App version
   - Calculation method info
   - Privacy policy (placeholder)

### 4. Location Search (Modal)
**Purpose**: Manual location entry via search.

**Layout**:
- Header: Material header with close button (left), title: "Select Location"
- Main content: Search bar at top, scrollable results list below
- Safe area insets: top = Spacing.xl, bottom = insets.bottom + Spacing.xl

**Components**:
- Search input with icon
- List of matching cities/locations
- Current location option at top (if permission granted)

## Color Palette

**Primary**: Deep Teal `#006B5E` - spiritual, calming, Islamic association
**Primary Variant**: `#00483E` - for pressed states

**Background**: 
- Light: `#F5F5F0` (warm off-white)
- Dark: `#1A1A1A`

**Surface**: 
- Light: `#FFFFFF`
- Dark: `#2A2A2A`

**Accent**: Soft Gold `#C9A961` - for highlights, next prayer indicator

**Text**:
- Primary: `#1A1A1A` (light mode), `#F5F5F0` (dark mode)
- Secondary: `#666666` (light mode), `#A0A0A0` (dark mode)

**Semantic**:
- Success (prayer completed): `#2E7D32`
- Warning (prayer soon): `#F57C00`

## Typography

**Primary Font**: System (Roboto on Android)
**Accent Font**: Playfair Display (Google Font) - for prayer names only

**Type Scale**:
- Display (Countdown): Roboto Regular, 48sp
- Headline (Prayer times): Roboto Medium, 28sp
- Title (Prayer names): Playfair Display Regular, 20sp
- Body: Roboto Regular, 16sp
- Caption: Roboto Regular, 14sp

## Visual Design

**Touchable Feedback**: Material ripple effect (Android standard)

**Cards**: Subtle elevation (4dp), rounded corners (12dp)

**Icons**: Material Icons from @expo/vector-icons

**Floating Action**: None (tab navigation handles primary actions)

**Shadows**: Use Material elevation system (avoid custom shadows)

## Assets to Generate

1. **icon.png** - App icon featuring minimalist mosque silhouette with crescent, teal gradient background - USED: Device home screen

2. **splash-icon.png** - Same mosque silhouette on solid teal background - USED: App launch screen

3. **empty-location.png** - Simple illustration of location pin with dotted circular radius lines, muted teal - USED: Home screen empty state when location not set

4. **qibla-compass.png** - Circular compass rose with ornate Islamic geometric border (subtle, not overly decorative), clear directional marker pointing to Kaaba icon - USED: Qibla screen main visual

5. **permission-prompt.png** - Minimalist phone outline with location/compass icon, warm teal accent - USED: Qibla/notification permission prompts

6. **preset-avatar.png** - Simple mosque dome silhouette icon for user profile - USED: Settings screen profile section

All illustrations should use the app's teal/gold color palette, simple line art style, and generous whitespace. Avoid overly ornate or literal religious imagery - keep it respectful and universal.
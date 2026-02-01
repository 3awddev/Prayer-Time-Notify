# Prayer Times App

## Overview
A beautiful Islamic prayer times application built with React Native (Expo) and Express.js backend. The app calculates accurate prayer times based on user location and provides a Qibla compass.

## Features
- **Prayer Times**: Location-based prayer time calculation using astronomical algorithms
- **Qibla Compass**: Direction to Mecca using device magnetometer
- **Offline Support**: Prayer times cached locally with AsyncStorage
- **Multiple Calculation Methods**: ISNA, MWL, Egypt, Makkah, Karachi, Tehran, Jafari
- **Hijri Calendar**: Islamic date display alongside Gregorian date

## Project Structure

### Frontend (client/)
- `App.tsx` - Root component with providers
- `screens/` - Main screens (Home, Qibla, Settings, LocationSearch)
- `components/` - Reusable UI components
- `hooks/` - Custom hooks (usePrayerTimes, useQibla)
- `lib/` - Utilities (prayer-times calculation, storage)
- `navigation/` - React Navigation setup
- `constants/theme.ts` - Design tokens (colors, spacing, typography)

### Backend (server/)
- `index.ts` - Express server entry point
- `routes.ts` - API routes
- `storage.ts` - Data storage utilities

### Key Libraries
- expo-location: GPS and geocoding
- expo-sensors: Magnetometer for compass
- @react-native-async-storage/async-storage: Offline storage
- @expo-google-fonts/playfair-display: Typography
- expo-haptics: Tactile feedback

## Running the App
- **Frontend**: `npm run expo:dev` (port 8081)
- **Backend**: `npm run server:dev` (port 5000)

## Design
- Primary Color: Deep Teal (#006B5E)
- Accent Color: Soft Gold (#C9A961)
- Typography: System fonts + Playfair Display for prayer names
- Theme: Supports light and dark modes

## Calculation Methods
The app supports multiple prayer time calculation methods:
- **ISNA**: Fajr 15°, Isha 15° (North America)
- **MWL**: Fajr 18°, Isha 17° (Muslim World League)
- **Egypt**: Fajr 19.5°, Isha 17.5°
- **Makkah**: Fajr 18.5°, Isha 90 mins after Maghrib
- **Karachi**: Fajr 18°, Isha 18°
- **Tehran**: Fajr 17.7°, Isha 14°
- **Jafari**: Fajr 16°, Isha 14° (Shia)

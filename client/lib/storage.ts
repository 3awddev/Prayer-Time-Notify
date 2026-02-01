import AsyncStorage from '@react-native-async-storage/async-storage';
import { CalculationMethod } from './prayer-times';

const KEYS = {
  LOCATION: '@prayer_times/location',
  SETTINGS: '@prayer_times/settings',
  CACHED_TIMES: '@prayer_times/cached_times',
};

export interface StoredLocation {
  latitude: number;
  longitude: number;
  name: string;
  timezone: number;
}

export interface AppSettings {
  calculationMethod: CalculationMethod;
  notifications: {
    fajr: boolean;
    dhuhr: boolean;
    asr: boolean;
    maghrib: boolean;
    isha: boolean;
  };
  notificationLeadTime: number; // minutes before prayer
  autoPlayAdhan: boolean;
  adhanVolume: number; // 0-1
  selectedReciter: string;
  theme: 'light' | 'dark' | 'system';
  autoDetectLocation: boolean;
}

const DEFAULT_SETTINGS: AppSettings = {
  calculationMethod: 'ISNA',
  notifications: {
    fajr: true,
    dhuhr: true,
    asr: true,
    maghrib: true,
    isha: true,
  },
  notificationLeadTime: 10,
  autoPlayAdhan: false,
  adhanVolume: 0.8,
  selectedReciter: 'default',
  theme: 'system',
  autoDetectLocation: true,
};

// Location
export async function saveLocation(location: StoredLocation): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.LOCATION, JSON.stringify(location));
  } catch (error) {
    console.error('Error saving location:', error);
  }
}

export async function getLocation(): Promise<StoredLocation | null> {
  try {
    const data = await AsyncStorage.getItem(KEYS.LOCATION);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error('Error getting location:', error);
    return null;
  }
}

export async function clearLocation(): Promise<void> {
  try {
    await AsyncStorage.removeItem(KEYS.LOCATION);
  } catch (error) {
    console.error('Error clearing location:', error);
  }
}

// Settings
export async function saveSettings(settings: AppSettings): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
  } catch (error) {
    console.error('Error saving settings:', error);
  }
}

export async function getSettings(): Promise<AppSettings> {
  try {
    const data = await AsyncStorage.getItem(KEYS.SETTINGS);
    if (data) {
      return { ...DEFAULT_SETTINGS, ...JSON.parse(data) };
    }
    return DEFAULT_SETTINGS;
  } catch (error) {
    console.error('Error getting settings:', error);
    return DEFAULT_SETTINGS;
  }
}

export async function updateSettings(updates: Partial<AppSettings>): Promise<AppSettings> {
  const current = await getSettings();
  const updated = { ...current, ...updates };
  await saveSettings(updated);
  return updated;
}

// Cached prayer times for offline use
export interface CachedTimes {
  date: string;
  location: StoredLocation;
  times: {
    fajr: string;
    sunrise: string;
    dhuhr: string;
    asr: string;
    maghrib: string;
    isha: string;
  };
}

export async function cachePrayerTimes(data: CachedTimes): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.CACHED_TIMES, JSON.stringify(data));
  } catch (error) {
    console.error('Error caching prayer times:', error);
  }
}

export async function getCachedPrayerTimes(): Promise<CachedTimes | null> {
  try {
    const data = await AsyncStorage.getItem(KEYS.CACHED_TIMES);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error('Error getting cached prayer times:', error);
    return null;
  }
}

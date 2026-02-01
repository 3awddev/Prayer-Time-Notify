import { useState, useEffect, useCallback } from 'react';
import * as Location from 'expo-location';
import {
  calculatePrayerTimes,
  getPrayerTimesArray,
  getNextPrayer,
  formatCountdown,
  getHijriDate,
  PrayerTimesResult,
  PrayerTime,
  CalculationMethod,
} from '@/lib/prayer-times';
import {
  getLocation,
  saveLocation,
  getSettings,
  StoredLocation,
  cachePrayerTimes,
  getCachedPrayerTimes,
} from '@/lib/storage';

interface UsePrayerTimesResult {
  prayerTimes: PrayerTime[];
  nextPrayer: { name: string; time: Date; timeUntil: number } | null;
  countdown: string;
  hijriDate: { day: number; month: string; year: number };
  gregorianDate: string;
  location: StoredLocation | null;
  isLoading: boolean;
  error: string | null;
  hasLocation: boolean;
  refresh: () => Promise<void>;
  requestLocation: () => Promise<boolean>;
}

export function usePrayerTimes(): UsePrayerTimesResult {
  const [prayerTimes, setPrayerTimes] = useState<PrayerTime[]>([]);
  const [nextPrayer, setNextPrayer] = useState<{ name: string; time: Date; timeUntil: number } | null>(null);
  const [countdown, setCountdown] = useState<string>('');
  const [location, setLocation] = useState<StoredLocation | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [calculationMethod, setCalculationMethod] = useState<CalculationMethod>('ISNA');

  const today = new Date();
  const hijriDate = getHijriDate(today);
  const gregorianDate = today.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const calculateTimes = useCallback((loc: StoredLocation) => {
    const result = calculatePrayerTimes(
      new Date(),
      loc.latitude,
      loc.longitude,
      loc.timezone,
      calculationMethod
    );
    const times = getPrayerTimesArray(result);
    setPrayerTimes(times);
    
    const next = getNextPrayer(result);
    setNextPrayer(next);
    
    // Cache for offline use
    cachePrayerTimes({
      date: new Date().toISOString().split('T')[0],
      location: loc,
      times: {
        fajr: result.fajr.toISOString(),
        sunrise: result.sunrise.toISOString(),
        dhuhr: result.dhuhr.toISOString(),
        asr: result.asr.toISOString(),
        maghrib: result.maghrib.toISOString(),
        isha: result.isha.toISOString(),
      },
    });
  }, [calculationMethod]);

  const loadLocation = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Try to get saved location first
      const savedLocation = await getLocation();
      if (savedLocation) {
        setLocation(savedLocation);
        calculateTimes(savedLocation);
        setIsLoading(false);
        return;
      }

      // Try to get cached times for offline
      const cached = await getCachedPrayerTimes();
      if (cached) {
        setLocation(cached.location);
        const times: PrayerTime[] = [
          { name: 'Fajr', time: new Date(cached.times.fajr), displayTime: '' },
          { name: 'Sunrise', time: new Date(cached.times.sunrise), displayTime: '' },
          { name: 'Dhuhr', time: new Date(cached.times.dhuhr), displayTime: '' },
          { name: 'Asr', time: new Date(cached.times.asr), displayTime: '' },
          { name: 'Maghrib', time: new Date(cached.times.maghrib), displayTime: '' },
          { name: 'Isha', time: new Date(cached.times.isha), displayTime: '' },
        ].map(t => ({
          ...t,
          displayTime: t.time.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }),
        }));
        setPrayerTimes(times);
      }

      setIsLoading(false);
    } catch (err) {
      setError('Failed to load location');
      setIsLoading(false);
    }
  }, [calculateTimes]);

  const requestLocation = useCallback(async (): Promise<boolean> => {
    try {
      setIsLoading(true);
      setError(null);

      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setError('Location permission denied');
        setIsLoading(false);
        return false;
      }

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      // Get timezone offset in hours
      const timezone = -new Date().getTimezoneOffset() / 60;

      // Reverse geocode to get location name
      let locationName = 'Current Location';
      try {
        const [geocoded] = await Location.reverseGeocodeAsync({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
        if (geocoded) {
          locationName = geocoded.city || geocoded.subregion || geocoded.region || 'Current Location';
        }
      } catch (e) {
        // Ignore geocoding errors
      }

      const newLocation: StoredLocation = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        name: locationName,
        timezone,
      };

      await saveLocation(newLocation);
      setLocation(newLocation);
      calculateTimes(newLocation);
      setIsLoading(false);
      return true;
    } catch (err) {
      setError('Failed to get location');
      setIsLoading(false);
      return false;
    }
  }, [calculateTimes]);

  const refresh = useCallback(async () => {
    if (location) {
      calculateTimes(location);
    } else {
      await loadLocation();
    }
  }, [location, calculateTimes, loadLocation]);

  // Load settings and location on mount
  useEffect(() => {
    const init = async () => {
      const settings = await getSettings();
      setCalculationMethod(settings.calculationMethod);
      await loadLocation();
    };
    init();
  }, [loadLocation]);

  // Update countdown every second
  useEffect(() => {
    if (!nextPrayer) return;

    const updateCountdown = () => {
      const now = new Date();
      const timeUntil = nextPrayer.time.getTime() - now.getTime();
      if (timeUntil > 0) {
        setCountdown(formatCountdown(timeUntil));
      } else {
        // Prayer time has passed, recalculate
        if (location) {
          calculateTimes(location);
        }
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [nextPrayer, location, calculateTimes]);

  return {
    prayerTimes,
    nextPrayer,
    countdown,
    hijriDate,
    gregorianDate,
    location,
    isLoading,
    error,
    hasLocation: location !== null,
    refresh,
    requestLocation,
  };
}

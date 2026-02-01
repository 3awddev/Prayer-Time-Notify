import { useState, useEffect, useCallback } from 'react';
import { Platform } from 'react-native';
import { Magnetometer, MagnetometerMeasurement } from 'expo-sensors';
import * as Location from 'expo-location';
import {
  calculateQiblaDirection,
  calculateDistanceToMecca,
} from '@/lib/prayer-times';
import { getLocation, StoredLocation } from '@/lib/storage';

interface UseQiblaResult {
  qiblaDirection: number;
  compassHeading: number;
  qiblaOffset: number;
  distanceToMecca: number;
  location: StoredLocation | null;
  isLoading: boolean;
  error: string | null;
  hasPermission: boolean;
  requestPermission: () => Promise<boolean>;
}

export function useQibla(): UseQiblaResult {
  const [qiblaDirection, setQiblaDirection] = useState<number>(0);
  const [compassHeading, setCompassHeading] = useState<number>(0);
  const [distanceToMecca, setDistanceToMecca] = useState<number>(0);
  const [location, setLocation] = useState<StoredLocation | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hasPermission, setHasPermission] = useState(false);

  const calculateHeading = (data: MagnetometerMeasurement): number => {
    let { x, y } = data;
    let heading = Math.atan2(y, x) * (180 / Math.PI);
    heading = (heading + 360) % 360;
    return heading;
  };

  const requestPermission = useCallback(async (): Promise<boolean> => {
    try {
      setIsLoading(true);
      setError(null);

      // Request location permission
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setError('Location permission denied');
        setHasPermission(false);
        setIsLoading(false);
        return false;
      }

      // Check magnetometer availability
      const available = await Magnetometer.isAvailableAsync();
      if (!available && Platform.OS !== 'web') {
        setError('Compass not available on this device');
        setIsLoading(false);
        return false;
      }

      setHasPermission(true);

      // Get current location
      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const timezone = -new Date().getTimezoneOffset() / 60;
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

      setLocation(newLocation);
      setQiblaDirection(calculateQiblaDirection(newLocation.latitude, newLocation.longitude));
      setDistanceToMecca(calculateDistanceToMecca(newLocation.latitude, newLocation.longitude));
      setIsLoading(false);
      return true;
    } catch (err) {
      setError('Failed to initialize compass');
      setIsLoading(false);
      return false;
    }
  }, []);

  // Initialize
  useEffect(() => {
    const init = async () => {
      // Try to get saved location first
      const savedLocation = await getLocation();
      if (savedLocation) {
        setLocation(savedLocation);
        setQiblaDirection(calculateQiblaDirection(savedLocation.latitude, savedLocation.longitude));
        setDistanceToMecca(calculateDistanceToMecca(savedLocation.latitude, savedLocation.longitude));
      }

      // Check if magnetometer is available
      const available = await Magnetometer.isAvailableAsync();
      if (available || Platform.OS === 'web') {
        setHasPermission(true);
      }

      setIsLoading(false);
    };

    init();
  }, []);

  // Subscribe to magnetometer
  useEffect(() => {
    if (!hasPermission || Platform.OS === 'web') return;

    Magnetometer.setUpdateInterval(100);
    const subscription = Magnetometer.addListener((data) => {
      setCompassHeading(calculateHeading(data));
    });

    return () => {
      subscription.remove();
    };
  }, [hasPermission]);

  const qiblaOffset = (qiblaDirection - compassHeading + 360) % 360;

  return {
    qiblaDirection,
    compassHeading,
    qiblaOffset,
    distanceToMecca,
    location,
    isLoading,
    error,
    hasPermission,
    requestPermission,
  };
}

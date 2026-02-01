import React, { useState, useCallback } from 'react';
import { View, TextInput, FlatList, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useHeaderHeight } from '@react-navigation/elements';
import { useNavigation } from '@react-navigation/native';
import { Feather } from '@expo/vector-icons';
import * as Location from 'expo-location';
import * as Haptics from 'expo-haptics';

import { ThemedText } from '@/components/ThemedText';
import { useTheme } from '@/hooks/useTheme';
import { Spacing, BorderRadius } from '@/constants/theme';
import { saveLocation, StoredLocation } from '@/lib/storage';

interface SearchResult {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
}

// Common cities for quick selection
const POPULAR_CITIES: SearchResult[] = [
  { id: '1', name: 'Mecca', latitude: 21.4225, longitude: 39.8262, country: 'Saudi Arabia' },
  { id: '2', name: 'Medina', latitude: 24.5247, longitude: 39.5692, country: 'Saudi Arabia' },
  { id: '3', name: 'Cairo', latitude: 30.0444, longitude: 31.2357, country: 'Egypt' },
  { id: '4', name: 'Istanbul', latitude: 41.0082, longitude: 28.9784, country: 'Turkey' },
  { id: '5', name: 'Dubai', latitude: 25.2048, longitude: 55.2708, country: 'UAE' },
  { id: '6', name: 'Kuala Lumpur', latitude: 3.1390, longitude: 101.6869, country: 'Malaysia' },
  { id: '7', name: 'Jakarta', latitude: -6.2088, longitude: 106.8456, country: 'Indonesia' },
  { id: '8', name: 'London', latitude: 51.5074, longitude: -0.1278, country: 'United Kingdom' },
  { id: '9', name: 'New York', latitude: 40.7128, longitude: -74.0060, country: 'USA' },
  { id: '10', name: 'Los Angeles', latitude: 34.0522, longitude: -118.2437, country: 'USA' },
];

export default function LocationSearchScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const navigation = useNavigation();
  const { theme } = useTheme();

  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isGettingLocation, setIsGettingLocation] = useState(false);

  const handleSearch = useCallback(async (query: string) => {
    setSearchQuery(query);
    
    if (query.length < 2) {
      setSearchResults([]);
      return;
    }

    setIsSearching(true);
    
    // Filter popular cities based on search query
    const filtered = POPULAR_CITIES.filter(
      city => 
        city.name.toLowerCase().includes(query.toLowerCase()) ||
        city.country?.toLowerCase().includes(query.toLowerCase())
    );
    
    setSearchResults(filtered);
    setIsSearching(false);
  }, []);

  const handleSelectLocation = async (result: SearchResult) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    
    const timezone = -new Date().getTimezoneOffset() / 60;
    const location: StoredLocation = {
      latitude: result.latitude,
      longitude: result.longitude,
      name: result.name,
      timezone,
    };

    await saveLocation(location);
    navigation.goBack();
  };

  const handleUseCurrentLocation = async () => {
    setIsGettingLocation(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setIsGettingLocation(false);
        return;
      }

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

      const location: StoredLocation = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        name: locationName,
        timezone,
      };

      await saveLocation(location);
      navigation.goBack();
    } catch (error) {
      console.error('Error getting location:', error);
    }

    setIsGettingLocation(false);
  };

  const displayResults = searchQuery.length > 0 ? searchResults : POPULAR_CITIES;

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.backgroundRoot,
          paddingTop: headerHeight + Spacing.lg,
        },
      ]}
    >
      {/* Search Input */}
      <View style={[styles.searchContainer, { paddingHorizontal: Spacing.lg }]}>
        <View
          style={[
            styles.searchInputContainer,
            { backgroundColor: theme.backgroundDefault },
          ]}
        >
          <Feather name="search" size={20} color={theme.textSecondary} />
          <TextInput
            style={[styles.searchInput, { color: theme.text }]}
            placeholder="Search city..."
            placeholderTextColor={theme.textSecondary}
            value={searchQuery}
            onChangeText={handleSearch}
            autoFocus
          />
          {isSearching ? (
            <ActivityIndicator size="small" color={theme.primary} />
          ) : null}
        </View>
      </View>

      {/* Current Location Option */}
      <Pressable
        style={[
          styles.currentLocationButton,
          { backgroundColor: theme.backgroundDefault, marginHorizontal: Spacing.lg },
        ]}
        onPress={handleUseCurrentLocation}
        disabled={isGettingLocation}
      >
        <View style={[styles.iconContainer, { backgroundColor: theme.primary + '15' }]}>
          <Feather name="navigation" size={20} color={theme.primary} />
        </View>
        <View style={styles.locationTextContainer}>
          <ThemedText style={styles.currentLocationText}>Use Current Location</ThemedText>
          <ThemedText style={[styles.currentLocationSubtext, { color: theme.textSecondary }]}>
            Automatically detect your location
          </ThemedText>
        </View>
        {isGettingLocation ? (
          <ActivityIndicator size="small" color={theme.primary} />
        ) : (
          <Feather name="chevron-right" size={20} color={theme.textSecondary} />
        )}
      </Pressable>

      {/* Section Title */}
      <ThemedText style={[styles.sectionTitle, { color: theme.textSecondary }]}>
        {searchQuery.length > 0 ? 'SEARCH RESULTS' : 'POPULAR CITIES'}
      </ThemedText>

      {/* Results List */}
      <FlatList
        data={displayResults}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{
          paddingHorizontal: Spacing.lg,
          paddingBottom: insets.bottom + Spacing.xl,
        }}
        renderItem={({ item, index }) => (
          <Pressable
            style={[
              styles.resultItem,
              {
                backgroundColor: theme.backgroundDefault,
                borderBottomWidth: index < displayResults.length - 1 ? 1 : 0,
                borderBottomColor: theme.border,
              },
            ]}
            onPress={() => handleSelectLocation(item)}
          >
            <View style={styles.resultContent}>
              <ThemedText style={styles.resultName}>{item.name}</ThemedText>
              {item.country ? (
                <ThemedText style={[styles.resultCountry, { color: theme.textSecondary }]}>
                  {item.country}
                </ThemedText>
              ) : null}
            </View>
            <Feather name="chevron-right" size={20} color={theme.textSecondary} />
          </Pressable>
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <ThemedText style={[styles.emptyText, { color: theme.textSecondary }]}>
              No cities found
            </ThemedText>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  searchContainer: {
    marginBottom: Spacing.lg,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    height: 48,
    borderRadius: BorderRadius.sm,
  },
  searchInput: {
    flex: 1,
    marginLeft: Spacing.sm,
    fontSize: 16,
  },
  currentLocationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
    marginBottom: Spacing.xl,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  locationTextContainer: {
    flex: 1,
  },
  currentLocationText: {
    fontSize: 16,
    fontWeight: '500',
  },
  currentLocationSubtext: {
    fontSize: 13,
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0.5,
    marginBottom: Spacing.sm,
    marginLeft: Spacing.lg + Spacing.lg,
  },
  resultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.lg,
  },
  resultContent: {
    flex: 1,
  },
  resultName: {
    fontSize: 16,
    fontWeight: '500',
  },
  resultCountry: {
    fontSize: 13,
    marginTop: 2,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: Spacing['3xl'],
  },
  emptyText: {
    fontSize: 16,
  },
});

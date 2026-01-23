import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Alert,
  ScrollView,
  Pressable,
  TextInput,
} from "react-native";
import MapView, { Marker, PROVIDER_GOOGLE } from "react-native-maps";
import * as Location from "expo-location";
import { MapPin, Phone, Star, Navigation2 } from "lucide-react-native";

type ServiceProvider = {
  id: string;
  name: string;
  type: string;
  latitude: number;
  longitude: number;
  rating?: number;
  distance: number;
  phone?: string;
  address?: string;
};

const SERVICE_TYPES = [
  { label: "Plumbing", query: "plumber" },
  { label: "Electrical", query: "electrician" },
  { label: "HVAC", query: "hvac repair" },
  { label: "Roofing", query: "roofing contractor" },
  { label: "Appliance Repair", query: "appliance repair" },
];

export default function ServicesScreen() {
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [providers, setProviders] = useState<ServiceProvider[]>([]);
  const [selectedType, setSelectedType] = useState<string>("plumber");
  const [selectedProvider, setSelectedProvider] = useState<ServiceProvider | null>(null);
  const [mapRef, setMapRef] = useState<any>(null);

  // Mock data for service providers (fallback for when API is unavailable)
  const mockProviders: ServiceProvider[] = [
    {
      id: "1",
      name: "Plumb Works Inc.",
      type: "Plumbing",
      latitude: 33.7482,
      longitude: -84.3880,
      rating: 4.8,
      distance: 0.5,
      phone: "(404) 555-0101",
      address: "123 Main St, Atlanta, GA",
    },
    {
      id: "2",
      name: "TE Certified Electricians",
      type: "Electrical",
      latitude: 33.7533,
      longitude: -84.3875,
      rating: 4.9,
      distance: 0.8,
      phone: "(404) 555-0102",
      address: "456 Oak Ave, Atlanta, GA",
    },
    {
      id: "3",
      name: "Coolray Heating & Cooling",
      type: "HVAC",
      latitude: 33.7490,
      longitude: -84.3845,
      rating: 4.7,
      distance: 1.2,
      phone: "(404) 555-0103",
      address: "789 Elm Dr, Atlanta, GA",
    },
    {
      id: "4",
      name: "Findlay Roofing",
      type: "Roofing",
      latitude: 33.7520,
      longitude: -84.3900,
      rating: 4.6,
      distance: 1.5,
      phone: "(404) 555-0104",
      address: "321 Pine Rd, Atlanta, GA",
    },
    {
      id: "5",
      name: "ProFix Appliance Repair",
      type: "Appliance Repair",
      latitude: 33.7470,
      longitude: -84.3890,
      rating: 4.5,
      distance: 0.7,
      phone: "(404) 555-0105",
      address: "654 Maple St, Atlanta, GA",
    },
  ];

  useEffect(() => {
    requestLocationPermission();
  }, []);

  const requestLocationPermission = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission Denied", "Location permission is required to find nearby services.");
        setLoading(false);
        return;
      }

      const userLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const coords = {
        latitude: userLocation.coords.latitude,
        longitude: userLocation.coords.longitude,
      };

      setLocation(coords);
      
      // Use mock data for demo (in production, integrate Google Places API)
      const typeObj = SERVICE_TYPES.find(t => t.query === selectedType);
      const filtered = mockProviders.filter(p => 
        p.type.toLowerCase().includes(typeObj?.label.toLowerCase() || "")
      );
      
      setProviders(filtered);
      setLoading(false);
    } catch (error) {
      console.error("Location error:", error);
      Alert.alert("Error", "Failed to get your location");
      setLoading(false);
    }
  };

  const handleServiceTypeChange = (serviceQuery: string) => {
    setSelectedType(serviceQuery);
    const typeObj = SERVICE_TYPES.find(t => t.query === serviceQuery);
    const filtered = mockProviders.filter(p => 
      p.type.toLowerCase().includes(typeObj?.label.toLowerCase() || "")
    );
    setProviders(filtered);
  };

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 3959; // Earth's radius in miles
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return (R * c).toFixed(1);
  };

  if (loading || !location) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#4F46E5" />
        <Text style={styles.loadingText}>Finding your location...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Map View */}
      <MapView
        ref={setMapRef}
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        initialRegion={{
          latitude: location.latitude,
          longitude: location.longitude,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        }}
      >
        {/* User Location */}
        <Marker
          coordinate={location}
          title="Your Location"
          pinColor="#4F46E5"
        />

        {/* Service Providers */}
        {providers.map((provider) => (
          <Marker
            key={provider.id}
            coordinate={{
              latitude: provider.latitude,
              longitude: provider.longitude,
            }}
            title={provider.name}
            description={provider.type}
            pinColor="#FF6B6B"
            onPress={() => setSelectedProvider(provider)}
          />
        ))}
      </MapView>

      {/* Service Type Filter */}
      <View style={styles.filterContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {SERVICE_TYPES.map((service) => (
            <Pressable
              key={service.query}
              style={[
                styles.filterButton,
                selectedType === service.query && styles.filterButtonActive,
              ]}
              onPress={() => handleServiceTypeChange(service.query)}
            >
              <Text
                style={[
                  styles.filterButtonText,
                  selectedType === service.query && styles.filterButtonTextActive,
                ]}
              >
                {service.label}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {/* Provider Details Panel */}
      {selectedProvider && (
        <View style={styles.detailsPanel}>
          <Text style={styles.detailsTitle}>{selectedProvider.name}</Text>
          
          <View style={styles.detailRow}>
            <Star size={16} color="#FFB800" fill="#FFB800" />
            <Text style={styles.detailText}>
              {selectedProvider.rating} • {selectedProvider.type}
            </Text>
          </View>

          <View style={styles.detailRow}>
            <MapPin size={16} color="#666" />
            <Text style={styles.detailText}>{selectedProvider.distance} mi away</Text>
          </View>

          {selectedProvider.address && (
            <View style={styles.detailRow}>
              <Navigation2 size={16} color="#666" />
              <Text style={styles.detailText}>{selectedProvider.address}</Text>
            </View>
          )}

          {selectedProvider.phone && (
            <View style={styles.detailRow}>
              <Phone size={16} color="#666" />
              <Text style={styles.detailText}>{selectedProvider.phone}</Text>
            </View>
          )}

          <View style={styles.buttonRow}>
            <Pressable style={styles.callButton} onPress={() => Alert.alert("Call", `Would call ${selectedProvider.phone}`)}>
              <Text style={styles.callButtonText}>Call</Text>
            </Pressable>
            <Pressable style={styles.directionsButton} onPress={() => Alert.alert("Directions", "Opening directions...")}>
              <Text style={styles.directionsButtonText}>Directions</Text>
            </Pressable>
          </View>
        </View>
      )}

      {/* Provider List */}
      {providers.length > 0 && !selectedProvider && (
        <View style={styles.listContainer}>
          <Text style={styles.listTitle}>Nearby Services</Text>
          <ScrollView style={styles.providerList} showsVerticalScrollIndicator={false}>
            {providers.map((provider) => (
              <Pressable
                key={provider.id}
                style={styles.providerCard}
                onPress={() => setSelectedProvider(provider)}
              >
                <View>
                  <Text style={styles.providerName}>{provider.name}</Text>
                  <View style={styles.providerMeta}>
                    <Star size={14} color="#FFB800" fill="#FFB800" />
                    <Text style={styles.ratingText}>
                      {provider.rating} • {provider.distance} mi
                    </Text>
                  </View>
                </View>
              </Pressable>
            ))}
          </ScrollView>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  map: {
    flex: 1,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: "#666",
  },
  filterContainer: {
    position: "absolute",
    top: 20,
    left: 0,
    right: 0,
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  filterButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginHorizontal: 4,
    borderRadius: 20,
    backgroundColor: "#f3f4f6",
    borderWidth: 1,
    borderColor: "#d1d5db",
  },
  filterButtonActive: {
    backgroundColor: "#4F46E5",
    borderColor: "#4F46E5",
  },
  filterButtonText: {
    fontSize: 12,
    color: "#666",
    fontWeight: "500",
  },
  filterButtonTextActive: {
    color: "#fff",
  },
  detailsPanel: {
    position: "absolute",
    bottom: 20,
    left: 20,
    right: 20,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 5,
  },
  detailsTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 12,
    color: "#111827",
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
    gap: 8,
  },
  detailText: {
    fontSize: 14,
    color: "#555",
  },
  buttonRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 16,
  },
  callButton: {
    flex: 1,
    backgroundColor: "#4F46E5",
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
  },
  callButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
  },
  directionsButton: {
    flex: 1,
    backgroundColor: "#e5e7eb",
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
  },
  directionsButtonText: {
    color: "#111827",
    fontWeight: "600",
    fontSize: 14,
  },
  listContainer: {
    position: "absolute",
    bottom: 20,
    left: 20,
    right: 20,
    maxHeight: 300,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 5,
  },
  listTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 8,
    color: "#111827",
  },
  providerList: {
    maxHeight: 250,
  },
  providerCard: {
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#f3f4f6",
  },
  providerName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111827",
  },
  providerMeta: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
    gap: 4,
  },
  ratingText: {
    fontSize: 12,
    color: "#666",
  },
});

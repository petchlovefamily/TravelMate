import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  ScrollView,
  Modal,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
  FlatList,
  Animated
} from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';
import * as Location from 'expo-location';
import axios from 'axios';
import { Ionicons } from '@expo/vector-icons';
import { MaterialIcons } from '@expo/vector-icons';
import { FontAwesome } from '@expo/vector-icons';

// เปลี่ยนเป็น IP ของ XAMPP
const API_URL = "http://192.168.1.101/api/getPlaces.php";
const RATE_URL = "http://192.168.1.101/api/ratePlace.php";

const MapScreen = () => {
  const [startLocation, setStartLocation] = useState(null);
  const [endLocation, setEndLocation] = useState(null);
  const [routeCoordinates, setRouteCoordinates] = useState([]);
  const [directions, setDirections] = useState(null);
  const [loading, setLoading] = useState(false);
  const [distance, setDistance] = useState(null);
  const [isRouteCalculated, setIsRouteCalculated] = useState(false);
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [travelMode, setTravelMode] = useState('driving');
  const [places, setPlaces] = useState([]);
  const [selectedRating, setSelectedRating] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [isNavigationExpanded, setIsNavigationExpanded] = useState(true);
  const mapRef = useRef(null);
  const navigationHeightValue = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const fetchPlaces = async () => {
      try {
        setLoading(true);
        const response = await axios.get(API_URL);
        if (response.data.status === "success") {
          setPlaces(response.data.data);
        } else {
          Alert.alert("เกิดข้อผิดพลาด", response.data.message || "ไม่สามารถโหลดข้อมูลสถานที่ได้");
        }
      } catch (error) {
        Alert.alert('เกิดข้อผิดพลาด', 'ไม่สามารถดึงข้อมูลสถานที่ได้');
        console.error('Error fetching places:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchPlaces();
  }, []);

  useEffect(() => {
    if (isRouteCalculated) {
      fetchRoute();
    }
  }, [travelMode]);

  // Add this new useEffect to trigger route calculation when endLocation changes
  useEffect(() => {
    if (startLocation && endLocation) {
      fetchRoute();
    }
  }, [endLocation]);

  // Search functionality
  useEffect(() => {
    if (searchQuery.trim() === '') {
      setSearchResults([]);
      setShowSearchResults(false);
      return;
    }

    const filteredPlaces = places.filter(place =>
      place.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setSearchResults(filteredPlaces);
    setShowSearchResults(true);
  }, [searchQuery, places]);

  const toggleNavigationExpanded = () => {
    setIsNavigationExpanded(!isNavigationExpanded);
    Animated.timing(navigationHeightValue, {
      toValue: isNavigationExpanded ? 0 : 1,
      duration: 300,
      useNativeDriver: false
    }).start();
  };

  const handleSearchSelect = (place) => {
    setSearchQuery('');
    setShowSearchResults(false);
    setSelectedPlace(place);
    setModalVisible(true);

    // Animate to the selected place location
    mapRef.current?.animateToRegion({
      latitude: parseFloat(place.latitude),
      longitude: parseFloat(place.longitude),
      latitudeDelta: 0.01,
      longitudeDelta: 0.01,
    }, 1000);
  };

  const handleRatePlace = async (rating) => {
    try {
      const response = await axios.post(RATE_URL, {
        place_id: selectedPlace.id,
        rating: rating,
      });

      if (response.data.status === 'success') {
        const currentRatingCount = selectedPlace.rating_count || 0;
        const currentRating = selectedPlace.rating || 0;

        const updatedRating =
          (currentRating * currentRatingCount + rating) /
          (currentRatingCount + 1);

        const updatedPlace = {
          ...selectedPlace,
          rating: updatedRating,
          rating_count: currentRatingCount + 1,
        };

        setSelectedPlace(updatedPlace);
        setSelectedRating(rating);

        // อัปเดต places
        setPlaces(prev =>
          prev.map(p => p.id === updatedPlace.id ? updatedPlace : p)
        );
      }
    } catch (error) {
      console.error('Rating error:', error);
    }
  };

  const fetchRoute = async () => {
    if (startLocation && endLocation) {
      setLoading(true);
      const { latitude: startLat, longitude: startLng } = startLocation;
      const { latitude: endLat, longitude: endLng } = endLocation;

      const googleMapsAPIKey = 'AIzaSyBE1pBuUi2s3XNxv2FiBAx3uJcD2dmIAVI';
      const url = `https://maps.googleapis.com/maps/api/directions/json?origin=${startLat},${startLng}&destination=${endLat},${endLng}&mode=${travelMode}&key=${googleMapsAPIKey}`;

      try {
        const response = await axios.get(url);
        const points = response.data.routes[0].overview_polyline.points;
        const decodedPoints = decodePolyline(points);
        setRouteCoordinates(decodedPoints);

        const steps = response.data.routes[0].legs[0].steps;
        setDirections(steps);

        // Fit the map to show the entire route
        if (mapRef.current && decodedPoints.length > 0) {
          mapRef.current.fitToCoordinates(decodedPoints, {
            edgePadding: { top: 50, right: 50, bottom: 250, left: 50 },
            animated: true,
          });
        }

        // Set this to true after route is successfully calculated
        setIsRouteCalculated(true);
        // Expand the navigation panel when route is calculated
        setIsNavigationExpanded(true);
        navigationHeightValue.setValue(1);
      } catch (error) {
        console.error('Error fetching directions:', error);
        Alert.alert('เกิดข้อผิดพลาด', 'ไม่สามารถโหลดเส้นทางได้');
      } finally {
        setLoading(false);
      }
    }
  };

  const decodePolyline = (encoded) => {
    let polyline = [];
    let index = 0;
    let lat = 0;
    let lng = 0;

    while (index < encoded.length) {
      let byte;
      let shift = 0;
      let result = 0;

      do {
        byte = encoded.charCodeAt(index++) - 63;
        result |= (byte & 0x1f) << shift;
        shift += 5;
      } while (byte >= 0x20);

      let deltaLat = (result & 1) ? ~(result >> 1) : result >> 1;
      lat += deltaLat;

      shift = 0;
      result = 0;

      do {
        byte = encoded.charCodeAt(index++) - 63;
        result |= (byte & 0x1f) << shift;
        shift += 5;
      } while (byte >= 0x20);

      let deltaLng = (result & 1) ? ~(result >> 1) : result >> 1;
      lng += deltaLng;

      polyline.push({ latitude: lat / 1e5, longitude: lng / 1e5 });
    }

    return polyline;
  };

  const fetchCurrentLocation = async () => {
    try {
      setLoading(true);
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('สิทธิ์ถูกปฏิเสธ', 'แอปไม่สามารถเข้าถึงตำแหน่งของคุณได้');
        return;
      }

      const { coords } = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const currentLocation = {
        latitude: coords.latitude,
        longitude: coords.longitude,
        latitudeDelta: 0.02,
        longitudeDelta: 0.02,
      };

      setStartLocation(currentLocation);

      // Animate to user's location
      mapRef.current?.animateToRegion({
        ...currentLocation,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      }, 1000);
    } catch (error) {
      console.error('Error fetching location:', error);
      Alert.alert('เกิดข้อผิดพลาด', 'ไม่สามารถดึงตำแหน่งของคุณได้');
    } finally {
      setLoading(false);
    }
  };

  const calculateDistance = (start, end) => {
    const R = 6371;
    const dLat = (end.latitude - start.latitude) * (Math.PI / 180);
    const dLng = (end.longitude - start.longitude) * (Math.PI / 180);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(start.latitude * (Math.PI / 180)) *
      Math.cos(end.latitude * (Math.PI / 180)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;
    return distance;
  };

  useEffect(() => {
    fetchCurrentLocation();
  }, []);

  useEffect(() => {
    if (startLocation && endLocation) {
      const calculatedDistance = calculateDistance(startLocation, endLocation);
      setDistance(calculatedDistance.toFixed(2));
    }
  }, [startLocation, endLocation]);

  const handleSelectPlace = (place) => {
    setSelectedPlace(place);
    setModalVisible(true);

    const selectedLocation = {
      latitude: parseFloat(place.latitude),
      longitude: parseFloat(place.longitude),
      latitudeDelta: 0.02,
      longitudeDelta: 0.02,
      name: place.name // Add name to location for reference
    };

    if (!startLocation) {
      setStartLocation(selectedLocation);
    } else if (startLocation && !endLocation) {
      setEndLocation(selectedLocation);
    } else if (startLocation && endLocation) {
      setEndLocation(selectedLocation);
      setRouteCoordinates([]);
      setDirections(null);
      setDistance(null);
      setIsRouteCalculated(false);
    }
  };

  const handleResetRoute = () => {
    setEndLocation(null);
    setRouteCoordinates([]);
    setDirections(null);
    setDistance(null);
    setIsRouteCalculated(false);
  };

  const getMarkerColor = (place) => {
    // Set color based on place type or other criteria
    return '#1E90FF'; // Default blue color
  };

  // Custom map style for a clean blue theme
  const mapStyle = [
    {
      "elementType": "geometry",
      "stylers": [{ "color": "#f5f5f5" }]
    },
    {
      "elementType": "labels.icon",
      "stylers": [{ "visibility": "off" }]
    },
    {
      "elementType": "labels.text.fill",
      "stylers": [{ "color": "#616161" }]
    },
    {
      "elementType": "labels.text.stroke",
      "stylers": [{ "color": "#f5f5f5" }]
    },
    {
      "featureType": "administrative.land_parcel",
      "elementType": "labels.text.fill",
      "stylers": [{ "color": "#bdbdbd" }]
    },
    {
      "featureType": "poi",
      "elementType": "geometry",
      "stylers": [{ "color": "#eeeeee" }]
    },
    {
      "featureType": "poi",
      "elementType": "labels.text.fill",
      "stylers": [{ "color": "#757575" }]
    },
    {
      "featureType": "poi.park",
      "elementType": "geometry",
      "stylers": [{ "color": "#e5e5e5" }]
    },
    {
      "featureType": "poi.park",
      "elementType": "labels.text.fill",
      "stylers": [{ "color": "#9e9e9e" }]
    },
    {
      "featureType": "road",
      "elementType": "geometry",
      "stylers": [{ "color": "#ffffff" }]
    },
    {
      "featureType": "road.arterial",
      "elementType": "labels.text.fill",
      "stylers": [{ "color": "#757575" }]
    },
    {
      "featureType": "road.highway",
      "elementType": "geometry",
      "stylers": [{ "color": "#dadada" }]
    },
    {
      "featureType": "road.highway",
      "elementType": "labels.text.fill",
      "stylers": [{ "color": "#616161" }]
    },
    {
      "featureType": "road.local",
      "elementType": "labels.text.fill",
      "stylers": [{ "color": "#9e9e9e" }]
    },
    {
      "featureType": "transit.line",
      "elementType": "geometry",
      "stylers": [{ "color": "#e5e5e5" }]
    },
    {
      "featureType": "transit.station",
      "elementType": "geometry",
      "stylers": [{ "color": "#eeeeee" }]
    },
    {
      "featureType": "water",
      "elementType": "geometry",
      "stylers": [{ "color": "#c9c9c9" }]
    },
    {
      "featureType": "water",
      "elementType": "labels.text.fill",
      "stylers": [{ "color": "#9e9e9e" }]
    }
  ];

  const navigationCardHeight = navigationHeightValue.interpolate({
    inputRange: [0, 1],
    outputRange: [120, 380] // Adjust these values based on your collapsed and expanded heights
  });

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        customMapStyle={mapStyle}
        initialRegion={{
          latitude: 13.7563,
          longitude: 100.5018,
          latitudeDelta: 0.0922,
          longitudeDelta: 0.0421,
        }}
        showsUserLocation={true}
        showsMyLocationButton={false}
      >
        {places.map((place) => (
          <Marker
            key={place.id}
            coordinate={{
              latitude: parseFloat(place.latitude),
              longitude: parseFloat(place.longitude),
            }}
            title={place.name}
            pinColor={getMarkerColor(place)}
            onPress={() => handleSelectPlace(place)}
          />
        ))}

        {startLocation && (
          <Marker coordinate={startLocation} title="ตำแหน่งของคุณ" pinColor="#1E90FF" />
        )}
        {endLocation && (
          <Marker coordinate={endLocation} title="จุดหมาย" pinColor="#FF1493" />
        )}
        {routeCoordinates.length > 0 && (
          <Polyline coordinates={routeCoordinates} strokeColor="#1E90FF" strokeWidth={4} />
        )}
      </MapView>

      {/* Search bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <TextInput
            style={styles.searchInput}
            placeholder="ค้นหาสถานที่..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor="#aaa"
          />
          <TouchableOpacity
            style={styles.searchButton}
            onPress={() => {
              setShowSearchResults(!!searchQuery);
            }}
          >
            <Ionicons name="search" size={20} color="#fff" />
          </TouchableOpacity>
        </View>

        {showSearchResults && searchResults.length > 0 && (
          <View style={styles.searchResultsContainer}>
            <FlatList
              data={searchResults}
              keyExtractor={(item) => item.id.toString()}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.searchResultItem}
                  onPress={() => handleSearchSelect(item)}
                >
                  <Text style={styles.searchResultText}>{item.name}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        )}
      </View>

      {/* Current location button */}
      <TouchableOpacity
        style={styles.locationButton}
        onPress={fetchCurrentLocation}
      >
        <Ionicons name="locate" size={24} color="#fff" />
      </TouchableOpacity>

      {loading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#1E90FF" />
        </View>
      )}

      {startLocation && endLocation && (
        <Animated.View style={[styles.navigationCard, { height: navigationCardHeight }]}>
          <TouchableOpacity
            style={styles.expandCollapseButton}
            onPress={toggleNavigationExpanded}
          >
            <MaterialIcons
              name={isNavigationExpanded ? "keyboard-arrow-down" : "keyboard-arrow-up"}
              size={28}
              color="#1E90FF"
            />
          </TouchableOpacity>

          <View style={styles.navigationHeader}>
            <View>
              <Text style={styles.locationText}>
                <Ionicons name="location" size={16} color="#1E90FF" />
                จาก: {startLocation.name || 'ตำแหน่งของคุณ'}
              </Text>
              <Text style={styles.locationText}>
                <Ionicons name="flag" size={16} color="#FF1493" />
                ไปยัง: {endLocation.name}
              </Text>
              {distance && (
                <Text style={styles.distanceText}>
                  <Ionicons name="map" size={16} color="#666" />
                  ระยะทาง: {distance} กม.
                </Text>
              )}
            </View>
          </View>

          {isNavigationExpanded && (
            <>
              <View style={styles.transportModes}>
                <TouchableOpacity
                  style={[styles.modeButton, travelMode === 'walking' && styles.activeModeButton]}
                  onPress={() => setTravelMode('walking')}>
                  <MaterialIcons name="directions-walk" size={24}
                    color={travelMode === 'walking' ? '#fff' : '#666'} />
                  <Text style={[styles.modeText, travelMode === 'walking' && styles.activeModeText]}>
                    เดินเท้า
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.modeButton, travelMode === 'driving' && styles.activeModeButton]}
                  onPress={() => setTravelMode('driving')}>
                  <MaterialIcons name="directions-car" size={24}
                    color={travelMode === 'driving' ? '#fff' : '#666'} />
                  <Text style={[styles.modeText, travelMode === 'driving' && styles.activeModeText]}>
                    รถยนต์
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.modeButton, travelMode === 'transit' && styles.activeModeButton]}
                  onPress={() => setTravelMode('transit')}>
                  <MaterialIcons name="directions-bus" size={24}
                    color={travelMode === 'transit' ? '#fff' : '#666'} />
                  <Text style={[styles.modeText, travelMode === 'transit' && styles.activeModeText]}>
                    ขนส่งสาธารณะ
                  </Text>
                </TouchableOpacity>
              </View>

              {!isRouteCalculated ? (
                <TouchableOpacity style={styles.calculateButton} onPress={fetchRoute}>
                  <Text style={styles.calculateButtonText}>คำนวณเส้นทาง</Text>
                </TouchableOpacity>
              ) : (
                <>
                  <ScrollView style={styles.directionsScroll}>
                    {directions && directions.map((step, index) => (
                      <View key={index} style={styles.directionStep}>
                        <MaterialIcons name="arrow-forward" size={20} color="#1E90FF" />
                        <View style={styles.directionContent}>
                          <Text style={styles.directionText}>
                            {step.html_instructions.replace(/<[^>]*>/g, '')}
                          </Text>
                          {step.distance && (
                            <Text style={styles.stepDistance}>{step.distance.text}</Text>
                          )}
                        </View>
                      </View>
                    ))}
                  </ScrollView>
                  <TouchableOpacity style={styles.resetButton} onPress={handleResetRoute}>
                    <Text style={styles.resetButtonText}>รีเซ็ตเส้นทาง</Text>
                  </TouchableOpacity>
                </>
              )}
            </>
          )}
        </Animated.View>
      )}

      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            {selectedPlace && (
              <>
                <Image source={{ uri: selectedPlace.image }} style={styles.placeImage} />
                <Text style={styles.placeName}>{selectedPlace.name}</Text>
                <Text style={styles.placeRating}>
                  ⭐ {selectedPlace.rating ? selectedPlace.rating.toFixed(1) : 'ยังไม่มีคะแนน'}
                  ({selectedPlace.rating_count || 0} รีวิว)
                </Text>
                <Text style={styles.placeHours}>
                  <Ionicons name="time" size={16} color="#666" />
                  เวลาเปิด-ปิด: {selectedPlace.openingHours}
                </Text>

                {/* Navigation buttons */}
                <View style={styles.modalButtonContainer}>
                  <TouchableOpacity
                    style={styles.navigateButton}
                    onPress={() => {
                      setEndLocation({
                        latitude: parseFloat(selectedPlace.latitude),
                        longitude: parseFloat(selectedPlace.longitude),
                        name: selectedPlace.name
                      });
                      setModalVisible(false);
                      // We don't need to set isRouteCalculated here as the new useEffect will handle it
                    }}
                  >
                    <Ionicons name="navigate" size={20} color="#fff" />
                    <Text style={styles.navigateButtonText}>นำทาง</Text>
                  </TouchableOpacity>
                </View>

                {/* Star rating */}
                <View style={styles.ratingContainer}>
                  <Text style={styles.ratingText}>ให้คะแนนสถานที่:</Text>
                  <View style={styles.starsContainer}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <TouchableOpacity
                        key={star}
                        onPress={() => handleRatePlace(star)}
                        style={styles.starButton}
                      >
                        <Ionicons
                          name={(selectedRating || 0) >= star ? 'star' : 'star-outline'}
                          size={30}
                          color="#FFD700"
                        />
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                {/* Close button */}
                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={() => setModalVisible(false)}
                >
                  <Text style={styles.closeButtonText}>ปิด</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0f8ff',
  },
  map: {
    flex: 1,
  },
  searchContainer: {
    position: 'absolute',
    top: 50,
    left: 20,
    right: 20,
    zIndex: 1,
  },
  searchBar: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 25,
    paddingHorizontal: 15,
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  searchInput: {
    flex: 1,
    height: 50,
    fontSize: 16,
    color: '#333',
  },
  searchButton: {
    backgroundColor: '#1E90FF',
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchResultsContainer: {
    backgroundColor: '#fff',
    borderRadius: 10,
    marginTop: 5,
    maxHeight: 200,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  searchResultItem: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  searchResultText: {
    fontSize: 16,
    color: '#333',
  },
  locationButton: {
    position: 'absolute',
    bottom: 200,
    right: 20,
    backgroundColor: '#1E90FF',
    borderRadius: 30,
    width: 60,
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  loadingContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
  },
  navigationCard: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'white',
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    overflow: 'hidden',
  },
  expandCollapseButton: {
    position: 'absolute',
    top: 5,
    right: 20,
    zIndex: 10,
    padding: 5,
  },
  navigationHeader: {
    marginBottom: 15,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  locationText: {
    fontSize: 16,
    color: '#333',
    marginBottom: 8,
    fontWeight: '500',
  },
  distanceText: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
  },
  transportModes: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  modeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    marginHorizontal: 5,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    backgroundColor: '#f5f5f5',
  },
  activeModeButton: {
    backgroundColor: '#1E90FF',
    borderColor: '#1E90FF',
  },
  modeText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  activeModeText: {
    color: '#fff',
  },
  calculateButton: {
    backgroundColor: '#1E90FF',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 5,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  calculateButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  directionsScroll: {
    maxHeight: 200,
    marginVertical: 10,
    borderRadius: 10,
    backgroundColor: '#f9f9f9',
  },
  directionStep: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  directionContent: {
    flex: 1,
    marginLeft: 10,
  },
  directionText: {
    fontSize: 14,
    color: '#333',
  },
  stepDistance: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  resetButton: {
    backgroundColor: '#FF4081',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  resetButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 15,
    width: '85%',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  placeImage: {
    width: '100%',
    height: 200,
    borderRadius: 10,
    marginBottom: 15,
  },
  placeName: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
    textAlign: 'center',
  },
  placeRating: {
    fontSize: 16,
    color: '#666',
    marginBottom: 10,
  },
  placeHours: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
  },
  modalButtonContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    width: '100%',
    marginBottom: 20,
  },
  navigateButton: {
    backgroundColor: '#1E90FF',
    padding: 15,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '80%',
  },
  navigateButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 10,
  },
  ratingContainer: {
    width: '100%',
    marginBottom: 20,
  },
  ratingText: {
    fontSize: 16,
    color: '#333',
    marginBottom: 10,
    textAlign: 'center',
  },
  starsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  starButton: {
    padding: 5,
  },
  closeButton: {
    backgroundColor: '#f0f0f0',
    padding: 12,
    borderRadius: 10,
    width: '100%',
    alignItems: 'center',
  },
  closeButtonText: {
    color: '#333',
    fontSize: 16,
    fontWeight: '500',
  },
});

export default MapScreen;
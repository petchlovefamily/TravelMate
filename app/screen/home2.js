import React, { useState, useEffect, useContext } from 'react';
import { View, Text, TextInput, ScrollView, Image, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import axios from 'axios';
import { Ionicons } from '@expo/vector-icons';
import { ThemeContext } from '../context/ThemeContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';

export default function Home2({ navigation }) {
  const { isDarkMode } = useContext(ThemeContext);
  const [searchQuery, setSearchQuery] = useState('');
  const [places, setPlaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [bookmarks, setBookmarks] = useState([]);

  const API_URL = "http://192.168.1.101/api/getPlaces.php";

  useEffect(() => {
    fetchPlaces();
    fetchBookmarks();
  }, []);

  const fetchPlaces = async () => {
    try {
      const response = await axios.get(API_URL);
      if (response.data.status === "success") {
        setPlaces(response.data.data);
      } else {
        setError("ไม่สามารถโหลดข้อมูลสถานที่ได้");
      }
    } catch (err) {
      setError("เกิดข้อผิดพลาดในการโหลดข้อมูล");
      console.error("Error fetching places:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (query) => {
    setSearchQuery(query);
  };

  const fetchBookmarks = async () => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) return;

      const response = await axios.get(`http://192.168.1.101/api/getBookmarks.php?user_id=${userId}`);
      if (response.data.status === "success") {
        setBookmarks(response.data.data);
      } else {
        setBookmarks([]);
      }
    } catch (error) {
      console.error("Error fetching bookmarks:", error);
    }
  };

  const handleLike = async (place) => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) {
        Alert.alert("Sign In Required", "Please sign in to bookmark places");
        return;
      }

      const response = await axios.post("http://192.168.1.101/api/likePlace.php", {
        user_id: userId,
        place_id: place.id,
      });

      if (response.data.status === "success") {
        Alert.alert("Success", "Place added to your favorites!");
        fetchBookmarks();
      } else {
        Alert.alert("Info", response.data.message);
      }
    } catch (error) {
      console.error("Error liking place:", error);
      Alert.alert("Error", "Something went wrong. Please try again.");
    }
  };

  const handleViewDetails = (place) => {
    navigation.navigate('PlaceDetails', { place });
  };

  const filteredPlaces = places.filter((place) =>
    place.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const isBookmarked = (placeId) => {
    return bookmarks.some(bookmark => bookmark.place_id === placeId);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#1976D2" />
        <Text style={styles.loadingText}>Loading amazing destinations...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="cloud-offline" size={70} color="#1976D2" />
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchPlaces}>
          <Text style={styles.retryButtonText}>Try Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={isDarkMode ? ['#0D47A1', '#1565C0'] : ['#1976D2', '#2196F3']}
        style={styles.header}
      >
        <Text style={styles.headerTitle}>Explore</Text>
        <Text style={styles.headerSubtitle}>Discover amazing places</Text>

        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#BDE0FE" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search destinations..."
            placeholderTextColor="#BDE0FE"
            value={searchQuery}
            onChangeText={handleSearch}
          />
        </View>
      </LinearGradient>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {filteredPlaces.length === 0 ? (
          <View style={styles.noResultsContainer}>
            <Ionicons name="search-circle" size={80} color="#BBDEFB" />
            <Text style={styles.noResultsText}>No places found</Text>
          </View>
        ) : (
          filteredPlaces.map((place) => (
            <TouchableOpacity 
              key={place.id} 
              style={styles.placeContainer}
              onPress={() => handleViewDetails(place)}
            >
              <Image source={{ uri: place.image }} style={styles.placeImage} />
              <TouchableOpacity
                style={styles.likeButton}
                onPress={(e) => {
                  e.stopPropagation();
                  handleLike(place);
                }}
              >
                <Ionicons 
                  name={isBookmarked(place.id) ? "heart" : "heart-outline"} 
                  size={22} 
                  color={isBookmarked(place.id) ? "#E91E63" : "#fff"} 
                />
              </TouchableOpacity>
              <View style={styles.placeInfo}>
                <Text style={styles.placeName}>{place.name}</Text>
                <View style={styles.locationRow}>
                  <Ionicons name="location" size={14} color="#64B5F6" />
                  <Text style={styles.locationText}>{place.location || "Thailand"}</Text>
                </View>
                <Text numberOfLines={2} style={styles.placeDescription}>
                  {place.description}
                </Text>
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F9FF',
  },
  header: {
    paddingTop: 50,
    paddingBottom: 25,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 6,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#E3F2FD',
    marginBottom: 20,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 12,
    paddingHorizontal: 12,
    marginBottom: 5,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    height: 45,
    fontSize: 16,
    color: '#fff',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 90,
  },
  placeContainer: {
    marginBottom: 20,
    borderRadius: 16,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 5,
    overflow: 'hidden',
  },
  placeImage: {
    width: '100%',
    height: 180,
  },
  likeButton: {
    position: 'absolute',
    top: 15,
    right: 15,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeInfo: {
    padding: 15,
  },
  placeName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#263238',
    marginBottom: 4,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  locationText: {
    fontSize: 14,
    color: '#64B5F6',
    marginLeft: 4,
  },
  placeDescription: {
    fontSize: 14,
    color: '#78909C',
    marginBottom: 10,
    lineHeight: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F9FF',
  },
  loadingText: {
    marginTop: 15,
    fontSize: 16,
    color: '#1976D2',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F9FF',
    padding: 20,
  },
  errorText: {
    marginTop: 15,
    fontSize: 16,
    color: '#455A64',
    textAlign: 'center',
    marginBottom: 20,
  },
  retryButton: {
    paddingHorizontal: 25,
    paddingVertical: 12,
    backgroundColor: '#1976D2',
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  noResultsContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
  },
  noResultsText: {
    fontSize: 18,
    color: '#90A4AE',
    marginTop: 10,
  },
});
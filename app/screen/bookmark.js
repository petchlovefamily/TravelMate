import React, { useState, useEffect, useContext, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, Image, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import axios from 'axios';
import { ThemeContext } from '../context/ThemeContext';
import { Ionicons, FontAwesome5 } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';

const Bookmark = ({ navigation }) => {
  const { isDarkMode } = useContext(ThemeContext);
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(false);

  const API_URL = "http://192.168.1.101/api/getBookmarks.php";
  const DELETE_URL = "http://192.168.1.101/api/handleRemove.php";
  
  // สีหลักของธีม
  const theme = {
    primary: '#2196F3',
    secondary: '#1976D2',
    accent: '#64B5F6',
    background: isDarkMode ? '#1A2637' : '#F5F9FF',
    card: isDarkMode ? '#2A3F5C' : '#FFFFFF',
    text: isDarkMode ? '#F5F9FF' : '#1A2637',
    textSecondary: isDarkMode ? '#BDD6F5' : '#5C6B84',
    danger: '#FF5252',
  };

  const fetchBookmarks = async () => {
    try {
      setLoading(true);
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) return;

      console.log("🔹 Fetching Bookmarks for user:", userId);
      const response = await axios.get(`${API_URL}?user_id=${userId}`);

      if (response.data.status === "success") {
        console.log("✅ Bookmark Data:", response.data.data);
        setBookmarks(response.data.data);
      } else {
        setBookmarks([]);
      }
    } catch (error) {
      console.error("❌ Error fetching bookmarks:", error);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      console.log("🔄 useFocusEffect Reloading Bookmarks...");
      fetchBookmarks();
    }, [])
  );

  const handleRemove = async (place_id) => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) return;

      console.log("🔹 Removing Bookmark:", { user_id: userId, place_id });
      const response = await axios.post(DELETE_URL, {
        user_id: userId,
        place_id: place_id,
      });

      if (response.data.status === "success") {
        console.log("✅ Bookmark removed. Refreshing list...");
        fetchBookmarks();
      } else {
        Alert.alert("Error", "ลบไม่สำเร็จ กรุณาลองใหม่");
      }
    } catch (error) {
      console.error("❌ Error removing bookmark:", error);
      Alert.alert("Error", "เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง");
    }
  };

  const EmptyListComponent = () => (
    <View style={styles.emptyContainer}>
      <FontAwesome5 name="bookmark" size={80} color={theme.accent} style={styles.emptyIcon} />
      <Text style={[styles.emptyTitle, { color: theme.text }]}>ยังไม่มีสถานที่บันทึกไว้</Text>
      <Text style={[styles.emptySubtitle, { color: theme.textSecondary }]}>
        ค้นหาสถานที่ท่องเที่ยวโปรดของคุณ
      </Text>
      <TouchableOpacity 
        style={styles.exploreButton}
        onPress={() => navigation.navigate('Home')}
      >
        <LinearGradient
          colors={[theme.primary, theme.secondary]}
          style={styles.gradientButton}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
        >
          <Text style={styles.exploreButtonText}>ค้นหาที่เที่ยว</Text>
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <LinearGradient
        colors={[theme.primary, theme.secondary]}
        style={styles.header}
      >
        <Text style={styles.headerTitle}>สถานที่ที่บันทึกไว้</Text>
        <Text style={styles.headerSubtitle}>จัดการสถานที่โปรดของคุณ</Text>
      </LinearGradient>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.primary} />
          <Text style={[styles.loadingText, { color: theme.text }]}>กำลังโหลดข้อมูล...</Text>
        </View>
      ) : (
        <FlatList
          data={bookmarks}
          keyExtractor={(item) => item.id.toString()}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={bookmarks.length === 0 ? { flex: 1 } : { paddingBottom: 20 }}
          ListEmptyComponent={EmptyListComponent}
          showsVerticalScrollIndicator={false}
          extraData={bookmarks}
          renderItem={({ item }) => (
            <TouchableOpacity 
              style={[styles.card, { backgroundColor: theme.card }]}
              onPress={() => navigation.navigate('PlaceDetails', { place: item })}
              activeOpacity={0.9}
            >
              <View style={styles.imageContainer}>
                <Image source={{ uri: item.image }} style={styles.cardImage} />
                <TouchableOpacity 
                  style={styles.removeButton} 
                  onPress={() => handleRemove(item.id)}
                  activeOpacity={0.8}
                >
                  <Ionicons name="heart" size={20} color="#FF5252" />
                </TouchableOpacity>
              </View>
              <View style={styles.cardContent}>
                <Text style={[styles.cardTitle, { color: theme.text }]} numberOfLines={1}>
                  {item.name}
                </Text>
                <View style={styles.locationContainer}>
                  <Ionicons name="location" size={14} color={theme.primary} />
                  <Text style={[styles.locationText, { color: theme.textSecondary }]} numberOfLines={1}>
                    {item.location || 'ประเทศไทย'}
                  </Text>
                </View>
                <TouchableOpacity 
                  style={styles.detailsButton}
                  onPress={() => navigation.navigate('PlaceDetails', { place: item })}
                >
                  <LinearGradient
                    colors={[theme.primary, theme.secondary]}
                    style={styles.gradientButton}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                  >
                    <Text style={styles.detailsText}>ดูรายละเอียด</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    marginTop: 5,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
  },
  row: {
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  card: {
    flex: 0.48,
    marginTop: 16,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 5,
  },
  imageContainer: {
    position: 'relative',
  },
  cardImage: {
    width: '100%',
    height: 140,
  },
  cardContent: {
    padding: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  locationText: {
    fontSize: 12,
    marginLeft: 4,
  },
  detailsButton: {
    marginTop: 5,
    overflow: 'hidden',
    borderRadius: 8,
  },
  gradientButton: {
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  detailsText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
  },
  removeButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    width: 34,
    height: 34,
    borderRadius: 17,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyIcon: {
    opacity: 0.5,
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 30,
  },
  exploreButton: {
    width: '80%',
    overflow: 'hidden',
    borderRadius: 30,
  },
  exploreButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default Bookmark;
import React, { useState, useEffect, useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SectionList,
  ActivityIndicator,
  Image,
  FlatList,
  TouchableOpacity,
  Modal,
  Dimensions,
  TextInput,
  Button,
  Alert,
  StatusBar,
  Platform,
  ScrollView,
  SafeAreaView,
  Linking
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { ThemeContext } from '../context/ThemeContext';
import axios from 'axios';
import { Ionicons, MaterialIcons, FontAwesome5, AntDesign } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { SharedElement } from 'react-navigation-shared-element';
import * as Animatable from 'react-native-animatable';

const COMMENTS_API = "http://192.168.1.101/api/getComments.php";
const ADD_COMMENT_API = "http://192.168.1.101/api/addComment.php";
const USER_API = "http://192.168.1.101/api/getUser.php";

// Enhanced travel blue-white theme colors
const THEME = {
  primary: '#2196F3',     // Vibrant blue
  secondary: '#64B5F6',   // Light blue
  accent: '#1565C0',      // Dark blue
  background: '#F5F9FF',  // Light blue-white
  cardBg: '#FFFFFF',      // White
  textPrimary: '#0D47A1', // Dark blue
  textSecondary: '#5C6BC0', // Light purple-blue
  border: '#E3F2FD',      // Very light blue
  highlight: '#2196F3',   // Medium blue
  success: '#4CAF50',     // Green
  error: '#F44336',       // Red
  gradientStart: '#2196F3', // Gradient start
  gradientEnd: '#0D47A1',   // Gradient end
  muted: '#90A4AE',       // Muted text
  overlay: 'rgba(0,0,0,0.5)', // Overlay background
};

export default function PlaceDetails({ route, navigation }) {
  const { isDarkMode } = useContext(ThemeContext);
  const { place } = route.params;
  const { id: placeId } = place || {};

  const [placeDetails, setPlaceDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedImage, setSelectedImage] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [userId, setUserId] = useState(null);
  const [userName, setUserName] = useState('');
  const [isUserIdLoaded, setIsUserIdLoaded] = useState(false);
  const [activeTab, setActiveTab] = useState('details');
  const [refreshing, setRefreshing] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const API_URL = "http://192.168.1.101/api/getPlaceDetails.php";

  useEffect(() => {
    if (placeId) {
      fetchPlaceDetails();
      fetchComments();
      fetchUserName();
    } else {
      setError('ไม่พบ placeId');
      setLoading(false);
    }
  }, [placeId]);

  useEffect(() => {
    const loadUserData = async () => {
      try {
        const storedUserId = await AsyncStorage.getItem('userId');
        console.log("🔹 Loaded UserId:", storedUserId);
  
        if (!storedUserId) {
          console.error("❌ userId not found in AsyncStorage");
          Alert.alert("Error", "กรุณาเข้าสู่ระบบใหม่");
          return;
        }
  
        setUserId(storedUserId);
      } catch (error) {
        console.error("❌ Error loading userId:", error);
      }
    };
  
    loadUserData();
  }, []);
  
  useEffect(() => {
    if (userId) {
      fetchUserName(userId);
    }
  }, [userId]);

  const fetchUserName = async (id) => {
    if (!id) {
      return;
    }
  
    try {
      console.log("🔹 Fetching User Name for ID:", id);
      const response = await axios.get(`${USER_API}?user_id=${id}`);
  
      console.log("🔹 API Response:", response.data);
  
      if (response.data && response.data.status === "success" && response.data.data && response.data.data.name) {
        setUserName(response.data.data.name);
        await AsyncStorage.setItem('userName', response.data.data.name);
        console.log("✅ Updated UserName:", response.data.data.name);
      } else {
        console.error("❌ API Error: User not found");
        Alert.alert("Error", "ไม่พบข้อมูลผู้ใช้ กรุณาล็อกอินใหม่");
      }
    } catch (error) {
      console.error("❌ Error fetching userName:", error);
      Alert.alert("Error", "ไม่สามารถโหลดข้อมูลผู้ใช้ได้");
    }
  };
  
  const fetchComments = async () => {
    try {
      console.log("🔹 Fetching Comments for Place:", placeId);
      const response = await axios.get(`${COMMENTS_API}?place_id=${placeId}`);

      if (response.data.status === "success") {
        setComments(response.data.data);
      } else {
        Alert.alert("Error", "โหลดความคิดเห็นไม่สำเร็จ");
      }
    } catch (error) {
      Alert.alert("Error", "Failed to fetch comments");
      console.error("❌ Error fetching comments:", error);
    } finally {
      setLoading(false);
    }
  };

  const addComment = async () => {
    if (!userName || userName.trim() === '') {
      Alert.alert("Error", "ชื่อผู้ใช้ไม่ถูกต้อง กรุณาล็อกอินใหม่");
      return;
    }

    if (!newComment.trim()) {
      Alert.alert("Error", "กรุณาใส่ข้อความคอมเมนต์");
      return;
    }

    try {
      console.log("🔹 Adding Comment:", { place_id: placeId, user_name: userName, comment: newComment });

      const response = await axios.post(ADD_COMMENT_API, {
        place_id: placeId,
        user_name: userName,
        comment: newComment,
      });

      console.log("🔹 Comment API Response:", response.data);

      if (response.data.status === "success") {
        setNewComment('');
        fetchComments();
      } else {
        Alert.alert("Error", response.data.message);
      }
    } catch (error) {
      Alert.alert("Error", "Failed to add comment");
      console.error("❌ Error adding comment:", error);
    }
  };

  const fetchPlaceDetails = async () => {
    try {
      const response = await axios.get(`${API_URL}?place_id=${placeId}`);
      if (response.data.status === "success") {
        setPlaceDetails(response.data.data);
      } else {
        setError(response.data.message);
      }
    } catch (err) {
      setError("เกิดข้อผิดพลาดในการโหลดข้อมูล");
      console.error("❌ Error fetching place details:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleRetry = () => {
    setLoading(true);
    setError(null);
    fetchPlaceDetails();
  };

  const openImageModal = (image, index) => {
    setSelectedImage(image);
    setCurrentImageIndex(index);
    setModalVisible(true);
  };

  const closeImageModal = () => {
    setModalVisible(false);
    setSelectedImage(null);
  };

  const navigateToMap = () => {
    if (placeDetails) {
      const scheme = Platform.select({ ios: 'maps:0,0?q=', android: 'geo:0,0?q=' });
      const latLng = `${placeDetails.latitude},${placeDetails.longitude}`;
      const label = placeDetails.name;
      const url = Platform.select({
        ios: `${scheme}${label}@${latLng}`,
        android: `${scheme}${latLng}(${label})`
      });
      
      Linking.openURL(url);
    }
  };

  const nextImage = () => {
    if (placeDetails && placeDetails.images) {
      const newIndex = (currentImageIndex + 1) % placeDetails.images.length;
      setCurrentImageIndex(newIndex);
      setSelectedImage(placeDetails.images[newIndex]);
    }
  };

  const prevImage = () => {
    if (placeDetails && placeDetails.images) {
      const newIndex = (currentImageIndex - 1 + placeDetails.images.length) % placeDetails.images.length;
      setCurrentImageIndex(newIndex);
      setSelectedImage(placeDetails.images[newIndex]);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    Promise.all([fetchPlaceDetails(), fetchComments()])
      .finally(() => setRefreshing(false));
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={THEME.primary} />
        <Text style={styles.loadingText}>กำลังโหลดข้อมูล...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.loadingContainer}>
        <Animatable.View animation="fadeIn" duration={1000}>
          <MaterialIcons name="error-outline" size={80} color={THEME.error} />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity onPress={handleRetry} style={styles.retryButtonContainer}>
            <Text style={styles.retryButton}>ลองใหม่</Text>
          </TouchableOpacity>
        </Animatable.View>
      </View>
    );
  }

  if (!placeDetails) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.errorText}>ไม่พบข้อมูล</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor={THEME.primary} />
      
      {/* Header */}
      <LinearGradient
        colors={[THEME.gradientStart, THEME.gradientEnd]}
        style={styles.header}
      >
        
        <Animatable.Text 
          animation="fadeIn" 
          duration={800} 
          style={styles.headerTitle}
          numberOfLines={1}
        >
          {placeDetails.name}
        </Animatable.Text>
        
      </LinearGradient>

      {/* Featured Image */}
      <View style={styles.heroImageContainer}>
        <SharedElement id={`place.${placeId}.image`}>
          <Image 
            source={{ uri: placeDetails.images && placeDetails.images.length > 0 ? placeDetails.images[0] : 'https://via.placeholder.com/400' }} 
            style={styles.heroImage}
            resizeMode="cover"
          />
        </SharedElement>
        
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.8)']}
          style={styles.heroOverlay}
        >
          <View style={styles.ratingContainer}>
            <Text style={styles.ratingText}>
              {placeDetails.rating ? placeDetails.rating.toFixed(1) : '0'} 
            </Text>
            <View style={styles.starContainer}>
              {[1, 2, 3, 4, 5].map((star) => (
                <FontAwesome5
                  key={star}
                  name="star"
                  solid={star <= Math.round(placeDetails.rating)}
                  size={18}
                  color="#FFD700"
                />
              ))}
            </View>
            <Text style={styles.reviewCount}>({placeDetails.rating_count || 0} รีวิว)</Text>
          </View>
        </LinearGradient>
      </View>
      
      {/* Tabs */}
      <View style={styles.tabsContainer}>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'details' && styles.activeTab]}
          onPress={() => setActiveTab('details')}
        >
          <Text style={[styles.tabText, activeTab === 'details' && styles.activeTabText]}>รายละเอียด</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'photos' && styles.activeTab]}
          onPress={() => setActiveTab('photos')}
        >
          <Text style={[styles.tabText, activeTab === 'photos' && styles.activeTabText]}>รูปภาพ</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'comments' && styles.activeTab]}
          onPress={() => setActiveTab('comments')}
        >
          <Text style={[styles.tabText, activeTab === 'comments' && styles.activeTabText]}>รีวิว</Text>
          <View style={styles.commentCountBadge}>
            <Text style={styles.commentCountText}>{comments.length}</Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* Content */}
      <ScrollView 
        style={styles.contentContainer}
        contentContainerStyle={{paddingBottom: 30}}
        showsVerticalScrollIndicator={false}
      >
        {activeTab === 'details' && (
          <Animatable.View animation="fadeIn" duration={500}>
            {/* Place Details */}
            <View style={styles.detailsContainer}>
              <View style={styles.infoBox}>
                <View style={styles.infoHeader}>
                  <Ionicons name="location" size={24} color={THEME.primary} />
                  <Text style={styles.infoLabel}>ที่อยู่</Text>
                </View>
                <Text style={styles.info}>{placeDetails.address}</Text>
              </View>

              <View style={styles.infoBox}>
                <View style={styles.infoHeader}>
                  <FontAwesome5 name="route" size={20} color={THEME.primary} />
                  <Text style={styles.infoLabel}>วิธีเดินทาง</Text>
                </View>
                <Text style={styles.info}>{placeDetails.travel_method}</Text>
              </View>

              <View style={styles.infoBox}>
                <View style={styles.infoHeader}>
                  <Ionicons name="time" size={24} color={THEME.primary} />
                  <Text style={styles.infoLabel}>เวลาเปิด-ปิด</Text>
                </View>
                <Text style={styles.info}>{placeDetails.opening_hours}</Text>
              </View>

              <View style={styles.infoBox}>
                <View style={styles.infoHeader}>
                  <Ionicons name="cash" size={24} color={THEME.primary} />
                  <Text style={styles.infoLabel}>ค่าเข้า</Text>
                </View>
                <Text style={styles.info}>{placeDetails.price}</Text>
              </View>

              {/* Description */}
              <View style={styles.descriptionBox}>
                <Text style={styles.descriptionTitle}>เกี่ยวกับสถานที่</Text>
                <Text style={styles.descriptionText}>
                  {placeDetails.description || "ไม่มีรายละเอียดเพิ่มเติม โปรดติดต่อผู้ดูแลสถานที่เพื่อขอข้อมูลเพิ่มเติม"}
                </Text>
              </View>

              {/* Map */}
              <View style={styles.mapContainer}>
                <View style={styles.mapHeader}>
                  <Ionicons name="map" size={24} color={THEME.primary} />
                  <Text style={styles.mapTitle}>แผนที่</Text>
                  <TouchableOpacity style={styles.mapDirectionsButton} onPress={navigateToMap}>
                    <Text style={styles.mapDirectionsText}>นำทาง</Text>
                    <MaterialIcons name="directions" size={16} color={THEME.primary} />
                  </TouchableOpacity>
                </View>
                <View style={styles.mapCardContainer}>
                  <MapView
                    provider={PROVIDER_GOOGLE}
                    style={styles.map}
                    initialRegion={{
                      latitude: parseFloat(placeDetails.latitude),
                      longitude: parseFloat(placeDetails.longitude),
                      latitudeDelta: 0.01,
                      longitudeDelta: 0.01,
                    }}
                    customMapStyle={[
                      {
                        "elementType": "geometry",
                        "stylers": [{ "color": "#f5f5f5" }]
                      },
                      {
                        "elementType": "labels.text.fill",
                        "stylers": [{ "color": "#616161" }]
                      },
                      {
                        "featureType": "water",
                        "elementType": "geometry",
                        "stylers": [{ "color": "#e9e9e9" }]
                      },
                      {
                        "featureType": "water",
                        "elementType": "labels.text.fill",
                        "stylers": [{ "color": "#9e9e9e" }]
                      }
                    ]}
                  >
                    <Marker 
                      coordinate={{ 
                        latitude: parseFloat(placeDetails.latitude), 
                        longitude: parseFloat(placeDetails.longitude) 
                      }}
                      title={placeDetails.name}
                      description={placeDetails.address}
                    >
                      <View style={styles.customMarker}>
                        <FontAwesome5 name="map-marker-alt" size={30} color={THEME.primary} />
                      </View>
                    </Marker>
                  </MapView>
                </View>
              </View>
            </View>
          </Animatable.View>
        )}

        {activeTab === 'photos' && (
          <Animatable.View animation="fadeIn" duration={500} style={styles.photosContainer}>
            {placeDetails.images && placeDetails.images.length > 0 ? (
              <FlatList
                data={placeDetails.images}
                numColumns={2}
                keyExtractor={(item, index) => index.toString()}
                renderItem={({ item, index }) => (
                  <TouchableOpacity 
                    style={styles.photoThumbnailContainer}
                    onPress={() => openImageModal(item, index)}
                  >
                    <Image
                      source={{ uri: item }}
                      style={styles.photoThumbnail}
                      resizeMode="cover"
                    />
                  </TouchableOpacity>
                )}
                contentContainerStyle={styles.photoGrid}
              />
            ) : (
              <View style={styles.noPhotosContainer}>
                <FontAwesome5 name="image" size={80} color={THEME.secondary} />
                <Text style={styles.noPhotosText}>ไม่มีรูปภาพ</Text>
              </View>
            )}
          </Animatable.View>
        )}

        {activeTab === 'comments' && (
          <Animatable.View animation="fadeIn" duration={500} style={styles.commentsContainer}>
            <View style={styles.commentInputContainer}>
              <View style={styles.commentInputHeader}>
                <Text style={styles.commentInputTitle}>แสดงความคิดเห็น</Text>
              </View>
              <View style={styles.commentInputContent}>
                <View style={styles.avatarContainer}>
                  <Text style={styles.avatarText}>{userName ? userName.charAt(0).toUpperCase() : "?"}</Text>
                </View>
                <View style={styles.textInputContainer}>
                  <TextInput
                    style={styles.commentInput}
                    placeholder="เขียนความคิดเห็น..."
                    placeholderTextColor={THEME.muted}
                    value={newComment}
                    onChangeText={setNewComment}
                    multiline
                  />
                </View>
              </View>
              <TouchableOpacity style={styles.submitCommentButton} onPress={addComment}>
                <Text style={styles.submitCommentText}>ส่งความคิดเห็น</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.commentsListHeader}>
              <Text style={styles.commentsListTitle}>ความคิดเห็นทั้งหมด ({comments.length})</Text>
            </View>

            {comments.length > 0 ? (
              comments.map((item) => (
                <Animatable.View 
                  key={item.id}
                  animation="fadeIn" 
                  duration={500} 
                  delay={200}
                  style={styles.commentBox}
                >
                  <View style={styles.commentHeader}>
                    <View style={styles.avatarContainer}>
                      <Text style={styles.avatarText}>{item.user_name.charAt(0).toUpperCase()}</Text>
                    </View>
                    <View style={styles.commentHeaderContent}>
                      <Text style={styles.userName}>{item.user_name}</Text>
                      <Text style={styles.commentDate}>{item.created_at || "ไม่ระบุวันที่"}</Text>
                    </View>
                  </View>
                  <Text style={styles.commentText}>{item.comment}</Text>
                </Animatable.View>
              ))
            ) : (
              <View style={styles.noCommentsContainer}>
                <FontAwesome5 name="comment-slash" size={60} color={THEME.secondary} />
                <Text style={styles.noCommentsText}>ยังไม่มีความคิดเห็น</Text>
                <Text style={styles.noCommentsSubText}>เป็นคนแรกที่แสดงความคิดเห็น</Text>
              </View>
            )}
          </Animatable.View>
        )}
      </ScrollView>

      {/* Bottom Action Bar */}

      {/* Image Modal */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={modalVisible}
        onRequestClose={closeImageModal}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{placeDetails.name}</Text>
            <TouchableOpacity 
              style={styles.modalCloseButton} 
              onPress={closeImageModal}
            >
              <Ionicons name="close" size={28} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
          
          <View style={styles.imageSliderContainer}>
            {selectedImage && (
              <Image
                source={{ uri: selectedImage }}
                style={styles.modalImage}
                resizeMode="contain"
              />
            )}
            
            <View style={styles.imageSliderControls}>
              <TouchableOpacity style={styles.sliderButton} onPress={prevImage}>
                <Ionicons name="chevron-back" size={36} color="#FFFFFF" />
              </TouchableOpacity>
              
              <Text style={styles.imageCounter}>
                {currentImageIndex + 1} / {placeDetails.images ? placeDetails.images.length : 0}
              </Text>
              
              <TouchableOpacity style={styles.sliderButton} onPress={nextImage}>
                <Ionicons name="chevron-forward" size={36} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const { width, height } = Dimensions.get('window');

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: THEME.background,
  },
  header: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  headerBackButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    flex: 1,
    textAlign: 'center',
  },
  headerActionButton: {
    padding: 8,
  },
  heroImageContainer: {
    height: 220,
    width: '100%',
    position: 'relative',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 80,
    paddingHorizontal: 16,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  ratingText: {
    fontSize: 18,
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginRight: 6,
  },
  starContainer: {
    flexDirection: 'row',
    marginRight: 8,
  },
  reviewCount: {
    fontSize: 14,
    color: '#FFFFFF',
  },
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: 'white',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  tab: {
    flex: 1,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  activeTab: {
    borderBottomWidth: 3,
    borderBottomColor: THEME.primary,
  },
  tabText: {
    fontSize: 14,
    color: THEME.muted,
    fontWeight: '500',
  },
  activeTabText: {
    color: THEME.primary,
    fontWeight: 'bold',
  },
  commentCountBadge: {
    backgroundColor: THEME.primary,
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginLeft: 6,
  },
  commentCountText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  contentContainer: {
    flex: 1,
    backgroundColor: THEME.background,
  },
  quickInfoContainer: {
    flexDirection: 'row',
    backgroundColor: 'white',
    paddingVertical: 15,
    paddingHorizontal: 20,
    justifyContent: 'space-between', // Changed from space-around
    alignItems: 'center', // Added to vertically center items
    borderRadius: 10,
    marginHorizontal: 16,
    marginTop: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  quickInfoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1, // Added to give equal space to each item
    paddingHorizontal: 10, // Added horizontal padding
  },
  quickInfoText: {
    marginLeft: 8,
    fontSize: 14,
    color: THEME.textPrimary,
    fontWeight: '500',
    flexShrink: 1, // Added to allow text to shrink if needed
  },
  quickInfoDivider: {
    width: 1,
    backgroundColor: THEME.border,
    height: '70%', // Reduced from 100% to look better
    marginHorizontal: 8, // Added horizontal margin
  },
  detailsContainer: {
    padding: 16,
  },
  infoBox: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 16,
    marginBottom: 16,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1,
  },
  infoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  infoLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: THEME.textPrimary,
    marginLeft: 8,
  },
  info: {
    fontSize: 14,
    color: THEME.textSecondary,
    lineHeight: 20,
    paddingLeft: 32,
  },
  descriptionBox: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 16,
    marginBottom: 16,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1,
  },
  descriptionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: THEME.textPrimary,
    marginBottom: 8,
  },
  descriptionText: {
    fontSize: 14,
    color: THEME.textSecondary,
    lineHeight: 22,
  },
  mapContainer: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 16,
    marginBottom: 16,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1,
  },
  mapHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  mapTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: THEME.textPrimary,
    marginLeft: 8,
    flex: 1,
  },
  mapDirectionsButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  mapDirectionsText: {
    fontSize: 14,
    color: THEME.primary,
    marginRight: 4,
    fontWeight: '500',
  },
  mapCardContainer: {
    borderRadius: 10,
    overflow: 'hidden',
    height: 200,
  },
  map: {
    width: '100%',
    height: '100%',
  },
  customMarker: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  photosContainer: {
    padding: 16,
  },
  photoGrid: {
    paddingBottom: 16,
  },
  photoThumbnailContainer: {
    flex: 1,
    margin: 4,
    borderRadius: 8,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  photoThumbnail: {
    width: '100%',
    height: 120,
  },
  noPhotosContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  noPhotosText: {
    fontSize: 16,
    color: THEME.muted,
    marginTop: 12,
  },
  commentsContainer: {
    padding: 16,
  },
  commentInputContainer: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  commentInputHeader: {
    marginBottom: 12,
  },
  commentInputTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: THEME.textPrimary,
  },
  commentInputContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  avatarContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: THEME.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  textInputContainer: {
    flex: 1,
  },
  commentInput: {
    borderWidth: 1,
    borderColor: THEME.border,
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    minHeight: 100,
    maxHeight: 120,
    textAlignVertical: 'top',
    color: THEME.textPrimary,
  },
  submitCommentButton: {
    backgroundColor: THEME.primary,
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    marginTop: 12,
  },
  submitCommentText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  commentsListHeader: {
    marginBottom: 12,
  },
  commentsListTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: THEME.textPrimary,
  },
  commentBox: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 16,
    marginBottom: 16,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1,
  },
  commentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  commentHeaderContent: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: THEME.textPrimary,
  },
  commentDate: {
    fontSize: 12,
    color: THEME.muted,
    marginTop: 2,
  },
  commentText: {
    fontSize: 14,
    color: THEME.textSecondary,
    lineHeight: 20,
    marginLeft: 52,
  },
  noCommentsContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  noCommentsText: {
    fontSize: 16,
    color: THEME.muted,
    marginTop: 12,
  },
  noCommentsSubText: {
    fontSize: 14,
    color: THEME.muted,
    marginTop: 4,
  },
  bottomActionBar: {
    flexDirection: 'row',
    backgroundColor: THEME.primary,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  actionButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionButtonText: {
    color: 'white',
    fontSize: 12,
    marginTop: 4,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.9)',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    flex: 1,
  },
  modalCloseButton: {
    padding: 8,
  },
  imageSliderContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  modalImage: {
    width: '100%',
    height: '80%',
  },
  imageSliderControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    position: 'absolute',
    bottom: 40,
    left: 0,
    right: 0,
  },
  sliderButton: {
    padding: 8,
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 20,
  },
  imageCounter: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: THEME.background,
  },
  loadingText: {
    fontSize: 16,
    color: THEME.textSecondary,
    marginTop: 12,
  },
  errorText: {
    fontSize: 16,
    color: THEME.error,
    marginTop: 12,
    textAlign: 'center',
  },
  retryButtonContainer: {
    marginTop: 16,
  },
  retryButton: {
    fontSize: 16,
    color: THEME.primary,
    fontWeight: 'bold',
    textAlign: 'center',
  }
});
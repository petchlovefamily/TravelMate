import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, ActivityIndicator, Alert, ImageBackground } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import axios from 'axios';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';

const API_URL = "http://192.168.1.101/api";
const GET_USER_API = `${API_URL}/getUser.php`;
const UPDATE_PROFILE_API = `${API_URL}/updateProfile.php`;

const IMAGE_BASE_URL = `${API_URL}/uploads`;

export default function Profile({ navigation }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      fetchUserData();
    }, [])
  );

  const fetchUserData = async () => {
    try {
      setLoading(true);
      const userId = await AsyncStorage.getItem('userId');

      if (!userId) {
        Alert.alert("ข้อผิดพลาด", "กรุณาเข้าสู่ระบบใหม่");
        return;
      }

      const response = await axios.get(`${GET_USER_API}?user_id=${userId}`);
      console.log("🔍 ข้อมูลที่ได้จาก API:", response.data);

      if (response.data.status === "success") {
        console.log("🖼️ URL รูปโปรไฟล์ดิบ:", response.data.data.profile_picture);
        setUser(response.data.data);
      } else {
        Alert.alert("ข้อผิดพลาด", "ไม่พบข้อมูลผู้ใช้");
      }
    } catch (error) {
      console.error("❌ เกิดข้อผิดพลาดในการโหลดข้อมูล:", error);
      Alert.alert("เกิดข้อผิดพลาด", "ไม่สามารถโหลดข้อมูลได้");
    } finally {
      setLoading(false);
    }
  };

  const getFullImageUrl = (imagePath) => {
    if (!imagePath) return 'https://via.placeholder.com/100';

    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
      return imagePath;
    }

    return `${IMAGE_BASE_URL}/${imagePath}`;
  };

  const handleProfileImageChange = async () => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permissionResult.granted) {
        Alert.alert("ข้อผิดพลาด", "แอปต้องการสิทธิ์เข้าถึงคลังภาพ");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (result.canceled) return;

      const userId = await AsyncStorage.getItem('userId');
      if (!userId) {
        Alert.alert("ข้อผิดพลาด", "กรุณาเข้าสู่ระบบใหม่");
        return;
      }

      const fileUri = result.assets[0].uri;
      const fileType = fileUri.split('.').pop();
      const fileName = `profile_${userId}.${fileType}`;

      const formData = new FormData();
      formData.append('user_id', userId);
      formData.append('name', user.name || "");
      formData.append('bio', user.bio || "");
      formData.append('profile_picture', {
        uri: fileUri,
        name: fileName,
        type: `image/${fileType}`,
      });

      const uploadResponse = await axios.post(UPDATE_PROFILE_API, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (uploadResponse.data.status === "success") {
        Alert.alert("สำเร็จ", "อัปเดตรูปโปรไฟล์เรียบร้อยแล้ว");
        fetchUserData();
      } else {
        Alert.alert("ข้อผิดพลาด", uploadResponse.data.message);
      }
    } catch (error) {
      console.error("🚨 เกิดข้อผิดพลาดในการอัปโหลด:", error);
      Alert.alert("เกิดข้อผิดพลาด", error.message);
    }
  };

  const handleLogout = async () => {
    try {
      Alert.alert(
        "ยืนยันการออกจากระบบ",
        "คุณต้องการออกจากระบบใช่หรือไม่?",
        [
          {
            text: "ยกเลิก",
            style: "cancel"
          },
          {
            text: "ออกจากระบบ",
            onPress: async () => {
              await AsyncStorage.removeItem('userId');
              await AsyncStorage.removeItem('userToken');
              
              // นำทางกลับไปหน้า Login
              navigation.reset({
                index: 0,
                routes: [{ name: 'Login' }],
              });
            }
          }
        ]
      );
    } catch (error) {
      console.error("🚨 เกิดข้อผิดพลาดในการออกจากระบบ:", error);
      Alert.alert("เกิดข้อผิดพลาด", "ไม่สามารถออกจากระบบได้");
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0078D7" />
        <Text style={styles.loadingText}>กำลังโหลดข้อมูล...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* หัวข้อ */}
      <ImageBackground
        source={{ uri: 'https://images.unsplash.com/photo-1517760444937-f6397edcbbcd?auto=format&fit=crop&q=80&w=600&h=200' }}
        style={styles.headerBackground}
      >
      </ImageBackground>

      {/* รูปและข้อมูลหลัก */}
      <View style={styles.profileCard}>
        <TouchableOpacity onPress={handleProfileImageChange} style={styles.profileImageContainer}>
          <Image
            key={user?.profile_picture}
            source={{ uri: getFullImageUrl(user?.profile_picture) }}
            style={styles.profilePic}
          />
          <View style={styles.editIconContainer}>
            <Ionicons name="camera" size={18} color="#FFFFFF" />
          </View>
        </TouchableOpacity>

        <View style={styles.userInfo}>
          <Text style={styles.name}>{user.name || 'ผู้ใช้งาน'}</Text>
          <View style={styles.bioContainer}>
            <Ionicons name="airplane-outline" size={16} color="#0078D7" style={styles.bioIcon} />
            <Text style={styles.bio}>{user.bio || 'เตรียมพร้อมสำหรับการผจญภัยครั้งต่อไป!'}</Text>
          </View>
        </View>
      </View>

      {/* ปุ่มแก้ไขโปรไฟล์ */}
      <TouchableOpacity 
        style={styles.editButton} 
        onPress={() => navigation.navigate('EditProfile')}
      >
        <Ionicons name="create-outline" size={20} color="#FFFFFF" style={styles.buttonIcon} />
        <Text style={styles.buttonText}>แก้ไขโปรไฟล์</Text>
      </TouchableOpacity>

      {/* ปุ่มออกจากระบบ */}
      <TouchableOpacity 
        style={styles.logoutButton} 
        onPress={handleLogout}
      >
        <Ionicons name="log-out-outline" size={20} color="#FFFFFF" style={styles.buttonIcon} />
        <Text style={styles.buttonText}>ออกจากระบบ</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA'
  },
  headerBackground: {
    height: 120,
    justifyContent: 'flex-end'
  },
  headerOverlay: {
    backgroundColor: 'rgba(0, 78, 146, 0.7)',
    padding: 15
  },
  headerText: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center'
  },
  profileCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    marginTop: -30,
    marginHorizontal: 20,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4
  },
  profileImageContainer: {
    position: 'relative'
  },
  profilePic: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    borderColor: '#0078D7'
  },
  editIconContainer: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#0078D7',
    borderRadius: 15,
    width: 30,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF'
  },
  userInfo: {
    marginLeft: 15,
    flex: 1
  },
  name: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0A3D62',
    marginBottom: 5
  },
  bioContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  bioIcon: {
    marginRight: 5
  },
  bio: {
    fontSize: 14,
    color: '#546E7A',
    flex: 1
  },
  editButton: {
    backgroundColor: '#0078D7',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    marginHorizontal: 20,
    marginTop: 30,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2
  },
  logoutButton: {
    backgroundColor: '#E53935',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    marginHorizontal: 20,
    marginTop: 15,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2
  },
  buttonIcon: {
    marginRight: 8
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold'
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F7FA'
  },
  loadingText: {
    marginTop: 10,
    color: '#0078D7',
    fontSize: 16
  }
});
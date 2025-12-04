import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  SafeAreaView
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

const API_URL = "http://192.168.1.101/api";
const UPDATE_USER_API = `${API_URL}/updateProfile.php`;

export default function EditProfile({ navigation }) {
  const [userId, setUserId] = useState(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [bio, setBio] = useState('');
  const [loading, setLoading] = useState(false);
  const [isFormChanged, setIsFormChanged] = useState(false);
  const [initialData, setInitialData] = useState({ name: '', email: '', bio: '' });
  
  // ✅ โหลดข้อมูลผู้ใช้จาก AsyncStorage
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        setLoading(true);
        console.log("🔄 เริ่มต้นการโหลดข้อมูล...");
        
        // ดึงข้อมูลทั้งหมดจาก AsyncStorage เพื่อตรวจสอบ
        const allKeys = await AsyncStorage.getAllKeys();
        const allItems = await AsyncStorage.multiGet(allKeys);
        console.log("🔍 ข้อมูลทั้งหมดใน AsyncStorage:", allItems);
        
        const storedUserId = await AsyncStorage.getItem('userId');
        const storedUser = await AsyncStorage.getItem('user');
        
        console.log("📦 ข้อมูลที่ได้จาก AsyncStorage:", {
          userId: storedUserId,
          user: storedUser
        });
        
        if (!storedUserId || !storedUser) {
          console.warn("⚠️ ไม่พบข้อมูลผู้ใช้ใน AsyncStorage");
          Alert.alert("ข้อผิดพลาด", "กรุณาเข้าสู่ระบบใหม่");
          navigation.replace('Login');
          return;
        }
        
        const userData = JSON.parse(storedUser);
        console.log("🎯 โหลดข้อมูลผู้ใช้:", userData);
        
        const userName = userData.name || '';
        const userEmail = userData.email || '';
        const userBio = userData.bio || '';
        
        setUserId(storedUserId);
        setName(userName);
        setEmail(userEmail);
        setBio(userBio);
        setInitialData({ name: userName, email: userEmail, bio: userBio });
        
        console.log("🎯 ค่าที่ตั้งให้กับ state:", { 
          userId: storedUserId, 
          name: userName,
          email: userEmail,
          bio: userBio 
        });
      } catch (error) {
        console.error("🚨 เกิดข้อผิดพลาดในการโหลดข้อมูล:", error);
        Alert.alert("ข้อผิดพลาด", "ไม่สามารถโหลดข้อมูลผู้ใช้ได้");
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();

    // เพิ่มการรีเฟรชข้อมูลเมื่อกลับมาที่หน้านี้
    const unsubscribe = navigation.addListener('focus', () => {
      console.log("📱 กลับมาที่หน้า EditProfile - รีเฟรชข้อมูล");
      fetchUserData();
    });

    return unsubscribe;
  }, [navigation]);

  // ตรวจสอบการเปลี่ยนแปลงของฟอร์ม
  useEffect(() => {
    if (initialData.name !== name || 
        initialData.email !== email || 
        initialData.bio !== bio || 
        password !== '') {
      setIsFormChanged(true);
    } else {
      setIsFormChanged(false);
    }
  }, [name, email, password, bio, initialData]);

  const validateForm = () => {
    if (password !== '' && password !== confirmPassword) {
      Alert.alert("ข้อผิดพลาด", "รหัสผ่านและการยืนยันรหัสผ่านไม่ตรงกัน");
      return false;
    }
    
    if (email !== '' && !email.includes('@')) {
      Alert.alert("ข้อผิดพลาด", "รูปแบบอีเมลไม่ถูกต้อง");
      return false;
    }
    
    return true;
  };

  const handleSave = async () => {
    if (!userId) {
      Alert.alert("ข้อผิดพลาด", "ไม่พบข้อมูลผู้ใช้");
      return;
    }

    if (!isFormChanged) {
      Alert.alert("แจ้งเตือน", "ไม่มีข้อมูลที่เปลี่ยนแปลง");
      return;
    }
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);

    // สร้าง FormData เพื่อส่งข้อมูลในรูปแบบที่ PHP รับได้
    const formData = new FormData();
    formData.append('user_id', userId);
    formData.append('name', name);
    formData.append('email', email);
    formData.append('bio', bio);
    
    // ส่งรหัสผ่านเฉพาะเมื่อมีการกรอกข้อมูล
    if (password !== '') {
      formData.append('password', password);
    }

    // ✅ Debug เช็คค่าที่จะส่งไป API
    console.log("📤 กำลังส่งข้อมูลไป API:", { 
      user_id: userId, 
      name, 
      email, 
      bio, 
      hasPassword: password !== '' 
    });

    try {
      const response = await axios.post(UPDATE_USER_API, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        }
      });

      console.log("✅ API ตอบกลับ:", response.data);

      if (response.data.status === "success") {
        try {
          const storedUser = await AsyncStorage.getItem('user');
          let userData = storedUser ? JSON.parse(storedUser) : {};

          // อัพเดทข้อมูลใหม่
          userData = {
            ...userData,
            name: name,
            email: email,
            bio: bio,
            // เก็บเวลาที่อัพเดทล่าสุด
            lastUpdated: new Date().toISOString()
          };

          console.log("🔄 อัพเดทข้อมูลใน AsyncStorage เป็น:", userData);

          // บันทึกข้อมูลใหม่ลง AsyncStorage
          await AsyncStorage.setItem('user', JSON.stringify(userData));

          // ตรวจสอบว่าบันทึกสำเร็จหรือไม่
          const updatedUser = await AsyncStorage.getItem('user');
          console.log("✅ ข้อมูลหลังบันทึก:", JSON.parse(updatedUser));

          setInitialData({ name, email, bio });
          setPassword('');
          setConfirmPassword('');
          setIsFormChanged(false);

          Alert.alert("สำเร็จ", "แก้ไขโปรไฟล์เรียบร้อยแล้ว!");
          navigation.goBack();  // กลับไปหน้าก่อนหน้า
        } catch (storageError) {
          console.error("🚨 เกิดข้อผิดพลาดในการบันทึกข้อมูลลง AsyncStorage:", storageError);
          Alert.alert("ผิดพลาด", "บันทึกข้อมูลในแอปไม่สำเร็จ");
        }
      } else {
        Alert.alert("ผิดพลาด", response.data.message || "ไม่สามารถอัปเดตข้อมูลได้");
      }
    } catch (error) {
      console.error("🚨 เกิดข้อผิดพลาดในการอัปเดตโปรไฟล์:", error);
      Alert.alert("เกิดข้อผิดพลาด", "ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้");
    } finally {
      setLoading(false);
    }
  };

  if (loading && !userId) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#ff6f00" />
        <Text style={styles.loadingText}>กำลังโหลดข้อมูล...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeContainer}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardContainer}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.header}>
            <Text style={styles.headerTitle}>แก้ไขโปรไฟล์</Text>
            <Text style={styles.headerSubtitle}>แก้ไขข้อมูลส่วนตัวของคุณ</Text>
          </View>

          <View style={styles.formContainer}>
            <Text style={styles.label}>ชื่อผู้ใช้</Text>
            <TextInput
              style={styles.input}
              placeholder="ใส่ชื่อใหม่..."
              placeholderTextColor="#aaa"
              value={name}
              onChangeText={setName}
            />

            <Text style={styles.label}>อีเมล</Text>
            <TextInput
              style={styles.input}
              placeholder="ใส่อีเมลใหม่..."
              placeholderTextColor="#aaa"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <Text style={styles.label}>รหัสผ่านใหม่</Text>
            <TextInput
              style={styles.input}
              placeholder="ใส่รหัสผ่านใหม่หรือเว้นว่างไว้..."
              placeholderTextColor="#aaa"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoCapitalize="none"
            />

            <Text style={styles.label}>ยืนยันรหัสผ่านใหม่</Text>
            <TextInput
              style={styles.input}
              placeholder="ยืนยันรหัสผ่านใหม่..."
              placeholderTextColor="#aaa"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry
              autoCapitalize="none"
            />

            <Text style={styles.label}>คำอธิบาย</Text>
            <TextInput
              style={[styles.input, styles.bioInput]}
              placeholder="ใส่ข้อมูลเกี่ยวกับตัวคุณ..."
              placeholderTextColor="#aaa"
              value={bio}
              onChangeText={setBio}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />

            <View style={styles.buttonContainer}>
              <TouchableOpacity
                style={[styles.button, styles.cancelButton]}
                onPress={() => navigation.goBack()}
                disabled={loading}
              >
                <Text style={styles.cancelButtonText}>ยกเลิก</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.button,
                  styles.saveButton,
                  (!isFormChanged || loading) && styles.disabledButton
                ]}
                onPress={handleSave}
                disabled={!isFormChanged || loading}
              >
                {loading ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.saveButtonText}>บันทึก</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  keyboardContainer: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    padding: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  loadingText: {
    fontSize: 16,
    marginTop: 10,
    color: '#666',
  },
  header: {
    marginBottom: 24,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#666',
    marginTop: 4,
  },
  formContainer: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  label: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    marginBottom: 20,
    fontSize: 16,
    backgroundColor: '#fafafa',
  },
  bioInput: {
    height: 100,
    paddingTop: 12,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  button: {
    flex: 1,
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 6,
  },
  saveButton: {
    backgroundColor: '#ff6f00',
  },
  cancelButton: {
    backgroundColor: '#f0f0f0',
  },
  disabledButton: {
    backgroundColor: '#ffbe7d',
    opacity: 0.7,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  cancelButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: 'bold',
  }
});
import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  Image, 
  StyleSheet, 
  KeyboardAvoidingView, 
  Platform,
  ScrollView,
  Alert,
  Dimensions,
  StatusBar
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../api';
import { useNavigation } from '@react-navigation/native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Defs, Rect, LinearGradient as SvgGradient, Stop, Path } from 'react-native-svg';

const { width, height } = Dimensions.get('window');

// Background component that doesn't require an external image
const Background = () => {
  return (
    <View style={StyleSheet.absoluteFill}>
      <Svg height="100%" width="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
        <Defs>
          <SvgGradient id="grad" x1="0%" y1="0%" x2="0%" y2="100%">
            <Stop offset="0%" stopColor="#f0f8ff" stopOpacity="1" />
            <Stop offset="100%" stopColor="#e6f2ff" stopOpacity="1" />
          </SvgGradient>
        </Defs>
        <Rect x="0" y="0" width="100" height="100" fill="url(#grad)" />
        
        {/* Add some wave patterns */}
        <Path
          d="M0,30 Q25,50 50,30 T100,30 V100 H0 Z"
          fill="#e1f5fe"
          opacity="0.4"
        />
        <Path
          d="M0,40 Q25,60 50,40 T100,40 V100 H0 Z"
          fill="#bbdefb"
          opacity="0.3"
        />
        <Path
          d="M0,50 Q25,70 50,50 T100,50 V100 H0 Z"
          fill="#90caf9"
          opacity="0.2"
        />
      </Svg>
    </View>
  );
};

const LoginScreen = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigation = useNavigation();

  const handleLogin = async () => {
    try {
      let response = await api.post('login.php', { email, password });

      if (response.data.status === 'success') {
        const userId = response.data.user.id;
        await AsyncStorage.setItem('userId', userId.toString());
        navigation.replace("Main", { userId });
      } else {
        Alert.alert('Login Failed', response.data.message);
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Connection Error', 'Unable to connect to the server. Please try again later.');
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <Background />
      
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardAvoid}
      >
        <ScrollView 
          contentContainerStyle={styles.scrollContainer}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.logoContainer}>
            <Image 
              source={require('../image/logo.png')} 
              style={styles.logo} 
              resizeMode="contain"
            />
          </View>
          
          <View style={styles.formContainer}>
            <BlurView intensity={65} tint="light" style={styles.blurContainer}>
              <Text style={styles.title}>Welcome to TravelMate</Text>
              
              <View style={styles.inputContainer}>
                <Text style={styles.label}>Email</Text>
                <TextInput 
                  style={styles.input}
                  placeholder="Enter your email" 
                  placeholderTextColor="#8e8e93"
                  value={email} 
                  onChangeText={setEmail} 
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>
              
              <View style={styles.inputContainer}>
                <Text style={styles.label}>Password</Text>
                <TextInput 
                  style={styles.input}
                  placeholder="Enter your password" 
                  placeholderTextColor="#8e8e93"
                  value={password} 
                  onChangeText={setPassword}

                  secureTextEntry
                />
              </View>
              
              <TouchableOpacity>
                <Text style={styles.forgotPassword}></Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.button} 
                onPress={handleLogin}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={['#0077f6', '#0055d6']}
                  style={styles.gradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <Text style={styles.buttonText}>Login</Text>
                </LinearGradient>
              </TouchableOpacity>
              
              <View style={styles.divider}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>OR</Text>
                <View style={styles.dividerLine} />
              </View>
              
              <TouchableOpacity 
                style={styles.registerButton} 
                onPress={() => navigation.navigate('Register')}
                activeOpacity={0.8}
              >
                <Text style={styles.registerButtonText}>Create an Account</Text>
              </TouchableOpacity>
            </BlurView>

            
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  keyboardAvoid: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 1,
  },
  logo: {
    width: width * 0.7,
    height: height * 0.2,
  },
  formContainer: {
    width: '100%',
    maxWidth: 400,
    borderRadius: 20,
  },
  blurContainer: {
    padding: 25,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: 'rgba(255, 255, 255, 0.5)', // Fallback if BlurView doesn't work
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.8)',
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    color: '#000000',
    textAlign: 'center',
    marginBottom: 30,
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    color: '#000000',
    marginBottom: 8,
    fontWeight: '500',
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    borderRadius: 12,
    padding: 15,
    fontSize: 16,
    color: '#000000',
    borderWidth: 1,
    borderColor: '#e5e5ea',
  },
  forgotPassword: {
    color: '#007aff',
    textAlign: 'right',
    marginBottom: 25,
    marginTop: 5,
    fontSize: 14,
  },
  button: {
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  gradient: {
    padding: 16,
    alignItems: 'center',
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 25,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(199, 199, 204, 0.6)',
  },
  dividerText: {
    paddingHorizontal: 15,
    color: '#8e8e93',
    fontSize: 14,
    fontWeight: '500',
  },
  registerButton: {
    borderWidth: 1,
    borderColor: '#007aff',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
  },
  registerButtonText: {
    color: '#007aff',
    fontSize: 16,
    fontWeight: '600',
  },
  footerContainer: {
    marginTop: 20,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: '#8e8e93',
    textAlign: 'center',
  },
  footerLink: {
    color: '#007aff',
  }
});

export default LoginScreen;
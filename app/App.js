import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Home2 from './screen/home2'; 
import Profile from './screen/profile';
import Bookmark from './screen/bookmark';
import Maps from './screen/Maps';
import { ThemeProvider } from './context/ThemeContext';
import PlaceDetails from './place/PlaceDetails';
import LoginScreen from './screen/Login';
import RegisterScreen from './screen/Register';
import EditProfile from './screen/EditProfile';
import { Ionicons } from "@expo/vector-icons";

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

// Custom Bottom Tab Bar
function CustomTabBar({ state, descriptors, navigation }) {
  return (
    <View style={styles.navigationBar}>
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const label =
          options.tabBarLabel !== undefined
            ? options.tabBarLabel
            : options.title !== undefined
            ? options.title
            : route.name;

        const isFocused = state.index === index;

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });

          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        // Set icon based on route name
        let iconName;
        if (route.name === 'Home') iconName = isFocused ? 'home' : 'home-outline';
        else if (route.name === 'Maps') iconName = isFocused ? 'map' : 'map-outline';
        else if (route.name === 'Bookmark') iconName = isFocused ? 'bookmark' : 'bookmark-outline';
        else if (route.name === 'Profile') iconName = isFocused ? 'person' : 'person-outline';

        // Set Thai labels
        let thaiLabel;
        if (route.name === 'Home') thaiLabel = 'หน้าหลัก';
        else if (route.name === 'Maps') thaiLabel = 'แผนที่';
        else if (route.name === 'Bookmark') thaiLabel = 'บุ๊กมาร์ก';
        else if (route.name === 'Profile') thaiLabel = 'โปรไฟล์';

        return (
          <TouchableOpacity
            key={index}
            style={[
              styles.navItem,
              isFocused && styles.navItemFocused
            ]}
            onPress={onPress}
          >
            <Ionicons name={iconName} size={24} color="#fff" />
            <Text style={styles.navText}>{thaiLabel}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

// Bottom Tab Navigator with custom tab bar
function MainTabs() {
  return (
    <Tab.Navigator
      tabBar={props => <CustomTabBar {...props} />}
      screenOptions={{
        headerShown: false
      }}
    >
      <Tab.Screen name="Home" component={Home2} />
      <Tab.Screen name="Maps" component={Maps} />
      <Tab.Screen name="Bookmark" component={Bookmark} />
      <Tab.Screen name="Profile" component={Profile} />
    </Tab.Navigator>
  );
}

// Main App function
export default function App() {
  return (
    <ThemeProvider>
      <NavigationContainer>
        <Stack.Navigator initialRouteName="Login">
          {/* Authentication Screens */}
          <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
          <Stack.Screen name="Register" component={RegisterScreen} options={{ headerShown: false }} />

          {/* MainTabs */}
          <Stack.Screen name="Main" component={MainTabs} options={{ headerShown: false }} />

          {/* Place Details & EditProfile */}
          <Stack.Screen 
            name="PlaceDetails" 
            component={PlaceDetails} 
            options={{ 
              title: "รายละเอียดสถานที่",
              headerStyle: {
                backgroundColor: '#1976D2',
              },
              headerTintColor: '#fff',
              headerTitleStyle: {
                fontWeight: 'bold',
              },
            }} 
          />
          <Stack.Screen 
            name="EditProfile" 
            component={EditProfile} 
            options={{ 
              title: "แก้ไขโปรไฟล์",
              headerStyle: {
                backgroundColor: '#1976D2',
              },
              headerTintColor: '#fff',
              headerTitleStyle: {
                fontWeight: 'bold',
              },
            }} 
          />
        </Stack.Navigator>
      </NavigationContainer>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  navigationBar: {
    position: 'absolute',
    bottom: 0,
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-around',
    paddingVertical: 12,
    backgroundColor: '#1976D2',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: -5 },
    elevation: 10,
  },
  navItem: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
  },
  navItemFocused: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 10,
    paddingHorizontal: 15,
    paddingVertical: 5,
  },
  navText: {
    color: '#fff',
    fontSize: 12,
    marginTop: 5,
  }
});
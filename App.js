import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import AppNavigator from './src/navigation/nav';
import { AuthProvider } from './src/context/AuthContext';
import * as Font from 'expo-font';
import { Ionicons, FontAwesome5 } from '@expo/vector-icons';
import { View, ActivityIndicator } from 'react-native';

const AppContent = () => {
  return (
    <NavigationContainer>
      <AppNavigator />
    </NavigationContainer>
  );
};

const App = () => {
  const [fontsLoaded, setFontsLoaded] = useState(false);

  // This effect will run once when the app starts
  useEffect(() => {
    async function loadFonts() {
      try {
        // Pre-load the icon fonts
        await Font.loadAsync({
          ...Ionicons.font,
          ...FontAwesome5.font,
        });
      } catch (e) {
        console.warn(e);
      } finally {
        // Allow the app to render after fonts are loaded
        setFontsLoaded(true);
      }
    }

    loadFonts();
  }, []);

  // Show a loading spinner while fonts are loading
  if (!fontsLoaded) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0D1117' }}>
        <ActivityIndicator size="large" color="#8A49FF" />
      </View>
    );
  }

  // Render the main app
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};

export default App;
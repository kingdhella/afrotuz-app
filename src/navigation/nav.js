import React, { useContext } from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { View, ActivityIndicator } from 'react-native';

import { AuthContext } from '../context/AuthContext';
import AuthScreen from '../screens/auth';
import SignUpScreen from '../screens/SignUpScreen';
import ListenerScreen from '../screens/listener';
import SMMTab from '../screens/SMMTab';
import PaymentScreen from '../screens/PaymentScreen';
import SpotifyCallbackScreen from '../screens/SpotifyCallbackScreen';
import SpotifyHistoryScreen from '../screens/SpotifyHistoryScreen'; // --- IMPORT NEW SCREEN ---


const Stack = createStackNavigator();

const AppNavigator = () => {
  const { userToken, isLoading } = useContext(AuthContext);

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0D1117' }}>
        <ActivityIndicator size="large" color="#8A49FF" />
      </View>
    );
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {userToken !== null ? (
        // User is LOGGED IN
        <>
          <Stack.Screen name="ListenerDashboard" component={ListenerScreen} />
          <Stack.Screen name="SMM" component={SMMTab} />
          <Stack.Screen name="Payment" component={PaymentScreen} />
          <Stack.Screen name="SpotifyCallback" component={SpotifyCallbackScreen} />
          {/* --- ADD NEW SCREEN TO THE STACK --- */}
          <Stack.Screen name="SpotifyHistory" component={SpotifyHistoryScreen} />
        </>
      ) : (
        // User is LOGGED OUT
        <>
          <Stack.Screen name="Auth" component={AuthScreen} />
          <Stack.Screen name="SignUp" component={SignUpScreen} />
        </>
      )}
    </Stack.Navigator>
  );
};

export default AppNavigator;


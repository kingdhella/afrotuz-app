import React, { createContext, useState, useEffect } from 'react';
import { Alert } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import apiClient from '../api/client';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [userToken, setUserToken] = useState(null);
  const [userInfo, setUserInfo] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const login = async (email, password) => {
    setIsLoading(true);
    const formData = new FormData();
    formData.append('action', 'login');
    formData.append('email', email);
    formData.append('password', password);

    try {
      const response = await apiClient.post('/index.php', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      console.log('Login API Response:', response.data);

      if (response.data.token && response.data.user) {
        const token = response.data.token;
        const user = response.data.user;
        setUserToken(token);
        setUserInfo(user);
        await SecureStore.setItemAsync('userToken', token);
        await SecureStore.setItemAsync('userInfo', JSON.stringify(user));
      } else {
        Alert.alert('Login Failed', response.data.message || 'Invalid credentials');
      }
    } catch (e) {
      console.error('Login error:', e); // Keep the detailed console log

      // --- THIS IS THE KEY CHANGE ---
      // Try to get a more specific error message from the server response
      let errorMessage = 'Could not connect to the server. Please check your internet connection.';
      if (e.response && e.response.data) {
        // If the server sent back any text (even an error page), show it.
        // We'll stringify it to handle cases where it's an object or just plain text.
        errorMessage = `Server Error: ${JSON.stringify(e.response.data)}`;
      }
      Alert.alert('An Error Occurred', errorMessage);
      // --- END OF CHANGE ---

    } finally {
      setIsLoading(false);
    }
  };

  const signup = async (userData) => {
    setIsLoading(true);
    const formData = new FormData();
    formData.append('action', 'signup');
    for (const key in userData) {
      if (userData[key] !== null) {
        formData.append(key, userData[key]);
      }
    }
    try {
      const response = await apiClient.post('/index.php', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      console.log('Signup API Response:', response.data);

      if (response.data.status === 'success' || response.data.success) {
        Alert.alert('Success!', response.data.message || 'Your account has been created. Please log in.');
        return true;
      } else {
        Alert.alert('Signup Failed', response.data.message || 'Please check your details and try again.');
        return false;
      }
    } catch (error) {
       let errorMessage = 'Could not connect to the server.';
       if (error.response && error.response.data) {
         errorMessage = `Server Error: ${JSON.stringify(error.response.data)}`;
       }
      console.error('Signup Error:', error);
      Alert.alert('An Error Occurred', errorMessage);
      return false;
    } finally {
      setIsLoading(false);
    }
  };


  const logout = async () => {
    setIsLoading(true);
    setUserToken(null);
    setUserInfo(null);
    await apiClient.post('index.php', { action: 'logout' });
    await SecureStore.deleteItemAsync('userInfo');
    setIsLoading(false);
  };

  const isLoggedIn = async () => {
    try {
      setIsLoading(true);
      let token = await SecureStore.getItemAsync('userToken');
      let storedUser = await SecureStore.getItemAsync('userInfo');
      setUserToken(token);
      if (storedUser) {
        setUserInfo(JSON.parse(storedUser));
      }
    } catch (e) {
      console.log('isLoggedIn error:', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    isLoggedIn();
  }, []);

  return (
    <AuthContext.Provider value={{ login, logout, signup, userToken, userInfo, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};
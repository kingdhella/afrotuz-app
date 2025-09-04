import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { FontAwesome5 } from '@expo/vector-icons';
import apiClient from '../api/client';

const SpotifyCallbackScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const [status, setStatus] = useState('loading');
  const [message, setMessage] = useState('Connecting your Spotify account...');

  useEffect(() => {
    const handleCallback = async () => {
      const { code, error, redirectUri } = route.params || {};

      if (error) {
        setStatus('error');
        setMessage('Spotify connection was cancelled or failed.');
        return;
      }

      if (code && redirectUri) {
        try {
          const payload = new FormData();
          payload.append('action', 'spotify_exchange_token');
          payload.append('code', code);
          payload.append('redirectUri', redirectUri); 
          
          const response = await apiClient.post('index.php', payload);

          if (response.data?.status === 'success') {
            setStatus('success');
            setMessage('Your Spotify account has been successfully connected!');
          } else {
            setStatus('error');
            // --- THIS IS THE CHANGE ---
            // Display the detailed error from the server
            let detailedMessage = response.data?.message || 'Could not connect your Spotify account.';
            if(response.data?.spotify_error) {
                detailedMessage += `\n\nDetails: ${response.data.spotify_error}`;
            }
            setMessage(detailedMessage);
            console.error("Spotify Callback Server Response:", response.data);
          }
        } catch (e) {
          setStatus('error');
          // --- THIS IS THE CHANGE ---
          // Display detailed error from the server even on a catch
          let detailedMessage = 'A connection error occurred. Please try again.';
          if (e.response && e.response.data) {
              console.error("Spotify Callback Axios Error Details:", JSON.stringify(e.response.data, null, 2));
              detailedMessage = e.response.data.message || 'Connection failed.';
              if (e.response.data.spotify_error) {
                  detailedMessage += `\n\nDetails: ${e.response.data.spotify_error}`;
              }
          }
          setMessage(detailedMessage);
          // --- END OF CHANGE ---
        }
      } else {
          setStatus('error');
          setMessage('Could not get authorization details from Spotify.');
      }
    };

    handleCallback();
  }, [route.params]);

  useEffect(() => {
    if (status === 'success' || status === 'error') {
      const timer = setTimeout(() => {
        navigation.navigate('ListenerDashboard', { screen: 'Tasks', params: { refresh: true } });
      }, 4000); // Increased delay to read the message

      return () => clearTimeout(timer);
    }
  }, [status, navigation]);

  return (
    <View style={styles.container}>
      {status === 'loading' && (
        <>
          <ActivityIndicator size="large" color="#1DB954" />
          <Text style={styles.text}>{message}</Text>
        </>
      )}
      {status === 'success' && (
        <>
          <FontAwesome5 name="check-circle" size={60} color="#1DB954" />
          <Text style={styles.text}>{message}</Text>
        </>
      )}
      {status === 'error' && (
        <>
          <FontAwesome5 name="times-circle" size={60} color="#E53E3E" />
          <Text style={styles.text}>{message}</Text>
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0D1117',
    padding: 20,
  },
  text: {
    color: '#E6EDF3',
    fontSize: 18,
    textAlign: 'center',
    marginTop: 20,
  },
});


export default SpotifyCallbackScreen;


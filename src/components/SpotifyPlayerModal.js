import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, ActivityIndicator } from 'react-native';
import { WebView } from 'react-native-webview';
import { Ionicons } from '@expo/vector-icons';
import apiClient from '../api/client';

const SpotifyPlayerModal = ({ visible, onClose, playlist }) => {
    const [accessToken, setAccessToken] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const webViewRef = useRef(null);
    
    // Fetch the special playback token when the modal is about to open
    useEffect(() => {
        if (visible) {
            const fetchToken = async () => {
                setIsLoading(true);
                try {
                    const payload = new FormData();
                    payload.append('action', 'get_spotify_playback_token');
                    const response = await apiClient.post('index.php', payload);
                    if (response.data?.status === 'success') {
                        setAccessToken(response.data.access_token);
                    } else {
                        throw new Error('Could not fetch playback token.');
                    }
                } catch (error) {
                    alert('Failed to authorize player. Please try again.');
                    onClose();
                } finally {
                    setIsLoading(false);
                }
            };
            fetchToken();
        }
    }, [visible]);

    // The simple HTML page that will be loaded in the WebView
    const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <style> body { background-color: #161B22; color: #E6EDF3; font-family: sans-serif; text-align: center; padding-top: 50px; } </style>
        </head>
        <body>
            <h1>Initializing Player...</h1>
            <script src="https://sdk.scdn.co/spotify-player.js"></script>
        </body>
        </html>
    `;

    // This is the JavaScript that will be injected into the WebView to control the player
    const injectedJavaScript = `
        window.onSpotifyWebPlaybackSDKReady = () => {
            const token = '${accessToken}';
            const player = new Spotify.Player({
                name: 'Afrotunz In-App Player',
                getOAuthToken: cb => { cb(token); },
                volume: 0.5
            });

            player.addListener('ready', ({ device_id }) => {
                document.querySelector('h1').innerText = 'Player Ready';
                // Use the Player API to start playback on this new device
                fetch('https://api.spotify.com/v1/me/player/play?device_id=' + device_id, {
                    method: 'PUT',
                    body: JSON.stringify({ context_uri: '${playlist.url}' }),
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': 'Bearer ' + token
                    },
                });
            });

            player.addListener('not_ready', ({ device_id }) => {
                console.log('Device ID has gone offline', device_id);
            });
            
            player.addListener('initialization_error', ({ message }) => { console.error(message); });
            player.addListener('authentication_error', ({ message }) => { console.error(message); });
            player.addListener('account_error', ({ message }) => { console.error(message); });

            player.connect();
        };
        true; // Required value for injectedJavaScript
    `;

    return (
        <Modal
            animationType="slide"
            transparent={false}
            visible={visible}
            onRequestClose={onClose}
        >
            <View style={styles.container}>
                <View style={styles.header}>
                    <Text style={styles.headerTitle}>Playing: {playlist.name}</Text>
                    <TouchableOpacity onPress={onClose}>
                        <Ionicons name="close-circle" size={30} color="#E6EDF3" />
                    </TouchableOpacity>
                </View>

                {isLoading && <ActivityIndicator size="large" color="#8A49FF" />}
                
                {/* The WebView only renders when we have the access token */}
                {!isLoading && accessToken && (
                    <WebView
                        ref={webViewRef}
                        originWhitelist={['*']}
                        source={{ html: htmlContent }}
                        injectedJavaScript={injectedJavaScript}
                        style={{ flex: 1, backgroundColor: '#161B22' }}
                    />
                )}
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#161B22',
        paddingTop: 50,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingBottom: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#30363D',
    },
    headerTitle: {
        color: '#E6EDF3',
        fontSize: 16,
        fontWeight: 'bold',
        flex: 1,
    },
});

export default SpotifyPlayerModal;

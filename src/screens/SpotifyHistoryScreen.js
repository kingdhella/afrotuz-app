import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, TouchableOpacity, Image } from 'react-native';
import { Ionicons, FontAwesome5 } from '@expo/vector-icons';
import apiClient from '../api/client';
import { useNavigation } from '@react-navigation/native';

const SpotifyHistoryScreen = () => {
    const navigation = useNavigation();
    const [history, setHistory] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchHistory = async () => {
            setIsLoading(true);
            try {
                const payload = new FormData();
                payload.append('action', 'get_spotify_stream_history');
                const response = await apiClient.post('index.php', payload);

                if (response.data?.status === 'success') {
                    setHistory(response.data.history);
                } else {
                    setError(response.data?.message || 'Could not fetch history.');
                }
            } catch (e) {
                setError('An error occurred. Please try again.');
            } finally {
                setIsLoading(false);
            }
        };
        fetchHistory();
    }, []);

    const renderItem = ({ item }) => (
        <View style={styles.itemContainer}>
            {item.album_art_url ? 
                <Image source={{ uri: item.album_art_url }} style={styles.albumArt} /> :
                <View style={[styles.albumArt, styles.albumArtPlaceholder]}>
                    <FontAwesome5 name="music" color="#555" size={16} />
                </View>
            }
            <View style={styles.itemTextContainer}>
                <Text style={styles.trackName} numberOfLines={1}>{item.track_name}</Text>
                <Text style={styles.artistName} numberOfLines={1}>{item.artist_name}</Text>
            </View>
            <Text style={styles.timeAgo}>{new Date(item.played_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
        </View>
    );

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color="#E6EDF3" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Recent Stream History</Text>
            </View>
            
            {isLoading ? (
                <ActivityIndicator size="large" color="#1DB954" style={{ marginTop: 20 }}/>
            ) : error ? (
                <Text style={styles.errorText}>{error}</Text>
            ) : (
                <FlatList
                    data={history}
                    renderItem={renderItem}
                    keyExtractor={(item, index) => `${item.played_at}-${index}`}
                    ListEmptyComponent={<Text style={styles.emptyText}>No recent history found.</Text>}
                    contentContainerStyle={{ paddingHorizontal: 20 }}
                />
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#0D1117' },
    header: { paddingTop: 50, paddingHorizontal: 20, paddingBottom: 20, flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#30363D' },
    backButton: { marginRight: 15 },
    headerTitle: { color: '#E6EDF3', fontSize: 20, fontWeight: 'bold' },
    itemContainer: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#161B22' },
    albumArt: { width: 40, height: 40, borderRadius: 4, marginRight: 10 },
    albumArtPlaceholder: { backgroundColor: '#21262D', justifyContent: 'center', alignItems: 'center'},
    itemTextContainer: { flex: 1, marginRight: 10 },
    trackName: { color: '#E6EDF3', fontWeight: 'bold' },
    artistName: { color: '#8B949E', fontSize: 12, marginTop: 2 },
    timeAgo: { color: '#8B949E', fontSize: 12 },
    errorText: { color: '#DA3633', textAlign: 'center', marginTop: 20 },
    emptyText: { color: '#8B949E', textAlign: 'center', marginTop: 20 },
});

export default SpotifyHistoryScreen;


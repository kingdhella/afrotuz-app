import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, Modal, SectionList, ActivityIndicator, Image } from 'react-native';
import { FontAwesome5, Ionicons } from '@expo/vector-icons';
import Header from '../components/Header';
import apiClient from '../api/client';
import { useNavigation } from '@react-navigation/native';
import { useAuthRequest, makeRedirectUri } from 'expo-auth-session';
import SpotifyPlayerModal from '../components/SpotifyPlayerModal';

const discovery = {
  authorizationEndpoint: 'https://accounts.spotify.com/authorize',
  tokenEndpoint: 'https://accounts.spotify.com/api/token',
};

const TasksTab = ({ data, onRefresh }) => {
    const navigation = useNavigation();
    const user = data?.user;
    const settings = data?.settings;
    
    const [timers, setTimers] = useState({});
    const [armedBoosts, setArmedBoosts] = useState({});
    const [playerVisible, setPlayerVisible] = useState(false);
    const [activePlaylist, setActivePlaylist] = useState(null);
    const [boosterModalVisible, setBoosterModalVisible] = useState(false);
    const [selectedPlaylistForBooster, setSelectedPlaylistForBooster] = useState(null);

    const redirectUri = makeRedirectUri({ scheme: 'afrotunz', path: 'spotify-callback' });
    const [request, response, promptAsync] = useAuthRequest({
        clientId: '902aa0d08c2e46d194352f5de7360eda',
        scopes: ['user-read-recently-played', 'streaming', 'user-read-email', 'user-read-private'],
        usePKCE: false,
        redirectUri,
    }, discovery);

    useEffect(() => {
        if (response?.type === 'success') {
            navigation.navigate('SpotifyCallback', { code: response.params.code, redirectUri });
        } else if (response?.type === 'error') {
            Alert.alert('Authentication Error', 'Spotify connection failed. Please try again.');
        }
    }, [response]);

    useEffect(() => {
        const interval = setInterval(() => {
            setTimers(currentTimers => {
                const newTimers = { ...currentTimers };
                let hasChanged = false;
                Object.keys(newTimers).forEach(playlistId => {
                    if (newTimers[playlistId] > 0) {
                        newTimers[playlistId] -= 1;
                        hasChanged = true;
                    }
                });
                return hasChanged ? newTimers : currentTimers;
            });
        }, 1000);
        return () => clearInterval(interval);
    }, []);

    const handleStartTask = async (playlist) => {
        const boostAmount = armedBoosts[playlist.id] || 0;
        try {
            const payload = new FormData();
            payload.append('action', 'start_spotify_session');
            payload.append('playlist_id', playlist.id);
            payload.append('boost_amount', boostAmount);
            
            const res = await apiClient.post('index.php', payload);
            if (res.data?.status === 'success') {
                setActivePlaylist(playlist);
                setPlayerVisible(true);
                setTimers(prev => ({ ...prev, [playlist.id]: playlist.duration * 60 }));
                if (boostAmount > 0) setArmedBoosts(prev => ({...prev, [playlist.id]: undefined}));
                onRefresh(); 
            } else {
                Alert.alert("Error", res.data?.message || "Could not start session.");
            }
        } catch (e) {
            const message = e.response?.data?.message || "An unexpected error occurred.";
            Alert.alert("Error", message);
        }
    };

    const handleCompleteTask = async (playlistId) => {
        try {
           const payload = new FormData();
           payload.append('action', 'complete_playlist_session');
           payload.append('playlist_id', playlistId);
           const res = await apiClient.post('index.php', payload);
           
           if(res.data?.status === 'success') {
               Alert.alert("Success!", res.data.message);
               setTimers(prev => ({...prev, [playlistId]: undefined}));
               onRefresh(true);
           } else {
               Alert.alert("Verification Failed", res.data?.message || "Could not complete task.");
           }
       } catch (e) {
           Alert.alert("Error", "An error occurred during completion.");
       }
   };
    
    const handleDisconnectSpotify = () => {
        Alert.alert(
            "Disconnect Spotify",
            "Are you sure you want to disconnect your Spotify account?",
            [
                { text: "Cancel", style: "cancel" },
                { text: "OK", onPress: async () => {
                    try {
                        const payload = new FormData();
                        payload.append('action', 'spotify_disconnect');
                        const res = await apiClient.post('index.php', payload);
                        if(res.data?.status === 'success') {
                            Alert.alert('Success', 'Spotify has been disconnected.');
                            onRefresh(true);
                        } else {
                            Alert.alert('Error', res.data?.message || 'Could not disconnect.');
                        }
                    } catch (e) {
                        Alert.alert('Error', 'An error occurred.');
                    }
                }}
            ]
        )
    };
    
    const onPlayerClose = () => {
        setPlayerVisible(false);
        setActivePlaylist(null);
    };

    const handleOpenBoosterModal = (playlist) => {
        setSelectedPlaylistForBooster(playlist);
        setBoosterModalVisible(true);
    };

    const handleApplyBooster = (boostAmount) => {
        if (selectedPlaylistForBooster) {
            const playlistId = selectedPlaylistForBooster.id;
            setArmedBoosts(prev => ({ ...prev, [playlistId]: boostAmount }));
        }
        setBoosterModalVisible(false);
    };

    const sections = [];
    const playlists = data?.playlists;

    if (playlists?.available?.length > 0) {
        sections.push({ title: "Today's Playlists", data: playlists.available, type: 'available' });
    }
    if (playlists?.streamed?.length > 0) {
        sections.push({ title: "Streamed (In Progress)", data: playlists.streamed, type: 'streamed' });
    }
    if (playlists?.completed?.length > 0) {
        sections.push({ title: "Completed Today", data: playlists.completed, type: 'completed' });
    }
    
    const renderPlaylistItem = ({ item, section }) => {
        const isTimerActive = timers[item.id] > 0;
        const isTimerFinished = Object.keys(timers).includes(String(item.id)) && timers[item.id] <= 0;

        const buttonContent = () => {
            switch (section.type) {
                case 'completed':
                    return <View style={[styles.button, styles.completedButton]}><FontAwesome5 name="check-circle" color="#238636" /><Text style={[styles.buttonText, {color: '#238636', marginLeft: 5}]}>Completed</Text></View>;
                
                case 'streamed':
                    if (isTimerActive) {
                        return <Text style={styles.timerText}>{`${Math.floor(timers[item.id] / 60)}:${String(timers[item.id] % 60).padStart(2, '0')}`}</Text>;
                    }
                    if (isTimerFinished) {
                        return <TouchableOpacity style={[styles.button, styles.completeButton]} onPress={() => handleCompleteTask(item.id)}><Text style={styles.buttonText}>Complete</Text></TouchableOpacity>;
                    }
                    return <TouchableOpacity style={[styles.button, styles.startButton]} onPress={() => handleStartTask(item)}><Text style={styles.buttonText}>Continue</Text></TouchableOpacity>;


                case 'available':
                default:
                    return (
                        <View style={styles.actionContainer}>
                            {user?.balances?.booster_balance > 0 && (
                                <TouchableOpacity style={styles.boosterIcon} onPress={() => handleOpenBoosterModal(item)}>
                                    <Ionicons name="flame" size={24} color={armedBoosts[item.id] ? '#feca57' : '#54a0ff'} />
                                </TouchableOpacity>
                            )}
                            <TouchableOpacity style={[styles.button, styles.startButton]} onPress={() => handleStartTask(item)}>
                                <Text style={styles.buttonText}>Start</Text>
                            </TouchableOpacity>
                        </View>
                    );
            }
        };

        return (
            <View style={[styles.card, section.type === 'completed' && {opacity: 0.6}]}>
                <View style={styles.playlistRow}>
                    <View style={styles.platformIconContainer}>
                        <FontAwesome5 
                            name={item.platform === 'spotify' ? 'spotify' : 'music'} 
                            size={30} 
                            color={item.platform === 'spotify' ? '#1DB954' : '#FF8A00'}
                        />
                    </View>
                    <View style={styles.playlistInfo}>
                        <Text style={styles.playlistName} numberOfLines={1}>{item.name}</Text>
                        <Text style={styles.playlistDetails}>Duration: {item.duration} min | Reward: ₦{item?.costPerPlay?.[user.tier] || '0.00'}</Text>
                    </View>
                    <View style={styles.buttonColumn}>
                        {buttonContent()}
                        {armedBoosts[item.id] && section.type === 'available' && <Text style={styles.armedText}>+₦{armedBoosts[item.id]} armed</Text>}
                    </View>
                </View>
            </View>
        );
    };

    const ListHeader = () => (
        <>
            <View style={styles.card}>
                <Text style={styles.cardTitle}>Instructions</Text>
                <Text style={styles.instructionsText}>{settings?.generalInstructions || 'Welcome! Connect your Spotify Premium account and listen to the playlists below to earn rewards.'}</Text>
            </View>
            <View style={[styles.card, styles.spotifyHeader]}>
                <Text style={styles.cardTitle}>Spotify Account</Text>
                {user?.isSpotifyConnected ? (
                    <View style={styles.connectedContainer}>
                        <TouchableOpacity style={styles.disconnectButton} onPress={handleDisconnectSpotify}>
                           <Text style={styles.disconnectButtonText}>Disconnect</Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                     <TouchableOpacity style={[styles.button, styles.spotifyButton]} disabled={!request} onPress={() => promptAsync()}>
                        <FontAwesome5 name="spotify" size={16} color="white" />
                        <Text style={[styles.buttonText, {marginLeft: 8}]}>Connect Premium</Text>
                    </TouchableOpacity>
                )}
            </View>
        </>
    );

    const BoosterModal = () => (
        <Modal visible={boosterModalVisible} transparent={true} animationType="fade" onRequestClose={() => setBoosterModalVisible(false)}>
            <View style={styles.modalContainer}>
                <View style={styles.modalContent}>
                    <Text style={styles.modalTitle}>Apply a Booster</Text>
                    <Text style={styles.modalSubtitle}>Select a booster to add to this playlist's earnings.</Text>
                    <View style={styles.boosterOptions}>
                        {(settings?.shopItems?.boosters || [])
                            .filter(b => user?.balances?.booster_balance >= b.boost)
                            .map(booster => (
                                <TouchableOpacity key={booster.boost} style={styles.boosterButton} onPress={() => handleApplyBooster(booster.boost)}>
                                    <FontAwesome5 name="bolt" size={16} color="#54a0ff" />
                                    <Text style={styles.boosterButtonText}>+₦{booster.boost}</Text>
                                </TouchableOpacity>
                            ))
                        }
                    </View>
                    <TouchableOpacity style={styles.closeButton} onPress={() => setBoosterModalVisible(false)}>
                        <Text style={styles.closeButtonText}>Cancel</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );

    return (
        <View style={styles.container}>
            <Header title="Tasks" />
            
            {activePlaylist && (
                <SpotifyPlayerModal visible={playerVisible} onClose={onPlayerClose} playlist={activePlaylist} />
            )}

            <BoosterModal />

            <SectionList
                sections={sections}
                keyExtractor={(item) => item.id.toString()}
                renderItem={renderPlaylistItem}
                renderSectionHeader={({ section: { title } }) => (
                    <Text style={styles.sectionTitle}>{title}</Text>
                )}
                ListHeaderComponent={ListHeader}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <ActivityIndicator size="large" color="#8A49FF" />
                        <Text style={styles.emptyText}>Loading tasks...</Text>
                    </View>
                }
                contentContainerStyle={styles.listContentContainer}
                showsVerticalScrollIndicator={false}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#0D1117' },
    listContentContainer: { paddingHorizontal: 20, paddingBottom: 20 },
    card: { backgroundColor: '#161B22', borderRadius: 10, padding: 15, marginBottom: 15, borderWidth: 1, borderColor: '#30363D' },
    cardTitle: { color: '#E6EDF3', fontSize: 16, fontWeight: 'bold', marginBottom: 5 },
    instructionsText: { color: '#8B949E', fontSize: 14, lineHeight: 20, marginTop: 5 },
    sectionTitle: { color: '#E6EDF3', fontSize: 18, fontWeight: 'bold', marginVertical: 10, marginTop: 15, paddingBottom: 5, borderBottomWidth: 1, borderBottomColor: '#30363D' },
    playlistRow: { flexDirection: 'row', alignItems: 'center' },
    platformIconContainer: {
        width: 50,
        height: 50,
        borderRadius: 8,
        backgroundColor: '#0D1117',
        justifyContent: 'center',
        alignItems: 'center',
    },
    playlistInfo: { flex: 1, marginHorizontal: 12 },
    playlistName: { color: '#E6EDF3', fontWeight: 'bold' },
    playlistDetails: { color: '#8B949E', fontSize: 12, marginTop: 2 },
    buttonColumn: { alignItems: 'center', minWidth: 90 },
    actionContainer: { flexDirection: 'row', alignItems: 'center' },
    button: { paddingVertical: 10, paddingHorizontal: 15, borderRadius: 8, justifyContent: 'center', alignItems: 'center', flexDirection: 'row', minHeight: 40 },
    buttonText: { color: 'white', fontWeight: 'bold', fontSize: 12 },
    startButton: { backgroundColor: '#8A49FF' },
    completeButton: { backgroundColor: '#238636' },
    completedButton: { backgroundColor: 'transparent', borderWidth: 1, borderColor: '#238636'},
    spotifyButton: { backgroundColor: '#1DB954' },
    timerText: { color: '#feca57', fontWeight: 'bold', fontSize: 18, fontFamily: 'monospace' },
    historyButton: { backgroundColor: '#21262D', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8},
    historyButtonText: { color: '#E6EDF3', fontSize: 12 },
    disconnectButton: { marginLeft: 10, padding: 8 },
    disconnectButtonText: { color: '#c9d1d9', fontSize: 12, textDecorationLine: 'underline' },
    boosterIcon: { marginRight: 8, padding: 4 },
    armedText: { color: '#feca57', fontSize: 10, marginTop: 4, fontWeight: '600' },
    spotifyHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'},
    connectedContainer: { flexDirection: 'row', alignItems: 'center' },
    modalContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.8)' },
    modalContent: { width: '85%', backgroundColor: '#161B22', padding: 20, borderRadius: 15, alignItems: 'center', borderWidth: 1, borderColor: '#30363D' },
    modalTitle: { fontSize: 18, fontWeight: 'bold', color: '#E6EDF3', marginBottom: 8 },
    modalSubtitle: { fontSize: 12, color: '#8B949E', textAlign: 'center', marginBottom: 20 },
    boosterOptions: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' },
    boosterButton: { backgroundColor: '#21262D', paddingVertical: 12, paddingHorizontal: 18, borderRadius: 8, margin: 5, alignItems: 'center', flexDirection: 'row' },
    boosterButtonText: { color: '#54a0ff', fontWeight: 'bold', marginLeft: 8 },
    closeButton: { marginTop: 15, padding: 10 },
    closeButtonText: { color: '#8B949E' },
    emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: 50 },
    emptyText: { color: '#8B949E', textAlign: 'center', marginTop: 20, fontSize: 16 },
});

export default TasksTab;


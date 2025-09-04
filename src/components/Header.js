import React, { useContext } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native'; 
import { Ionicons } from '@expo/vector-icons';
import { AuthContext } from '../context/AuthContext';

const Header = ({ title }) => {
    const { userInfo, logout } = useContext(AuthContext); // Corrected to use userInfo from context

     const handleLogout = () => {
        Alert.alert(
            "Log Out",
            "Are you sure you want to log out?",
            [
                { text: "Cancel", style: "cancel" },
                { text: "OK", onPress: () => logout() }
            ]
        );
    };

     return (
        <View style={styles.header}>
            <View>
                <Text style={styles.headerTitle}>{title}</Text>
                {/* Use userInfo which is more stable than the 'user' prop */}
                <Text style={styles.headerSubtitle}>Welcome, {userInfo?.username}!</Text>
            </View>
            <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
                <Ionicons name="log-out-outline" size={28} color="#8B949E" />
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    header: {
        paddingTop: 50,
        paddingHorizontal: 20,
        paddingBottom: 20,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#0D1117',
        borderBottomWidth: 1,
        borderBottomColor: '#30363D',
    },
    headerTitle: {
        color: '#E6EDF3',
        fontSize: 24,
        fontWeight: 'bold',
    },
    headerSubtitle: {
        color: '#8B949E',
        fontSize: 14,
    },
    logoutButton: {
        padding: 5,
    },
});

export default Header;

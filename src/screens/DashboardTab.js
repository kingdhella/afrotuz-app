import React, { useContext, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, StatusBar, Alert, RefreshControl } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { AuthContext } from '../context/AuthContext';
import { Ionicons, FontAwesome5 } from '@expo/vector-icons';
import FlippingCard from '../components/FlippingCard';
import Header from '../components/Header'; 

const DashboardTab = ({ data, onRefresh }) => {
  const { user: authUser } = useContext(AuthContext);
  const navigation = useNavigation();

  const user = data?.user || authUser;
  const settings = data?.settings;
  
  // State to manage the visual refreshing indicator
  const [refreshing, setRefreshing] = useState(false);

  // Callback function to handle the refresh logic
  const onRefreshCallback = useCallback(async () => {
    setRefreshing(true); // Show the indicator
    try {
      // The `onRefresh` prop is the `fetchDashboardData` function from the parent
      await onRefresh(); 
    } catch (error) {
      console.error("Failed to refresh dashboard:", error);
      Alert.alert("Refresh Failed", "Could not update dashboard data.");
    } finally {
      setRefreshing(false); // Hide the indicator
    }
  }, [onRefresh]);


  const handleQuickAction = (action) => {
    if (action.target) {
      navigation.navigate(action.target, { 
        dashboardData: data, 
      });
    } else if (action.action) {
      action.action();
    }
  };

  const handleUpgradeToPro = () => {
    if (user?.isSubscribed && user?.tier === 'Pro') {
      Alert.alert("Already Pro", "You are already a Pro user.");
      return;
    }
    
    const paymentDetails = {
      payment_for: 'subscription',
      description: `Upgrade to Pro Tier (${settings?.tiers?.Pro?.name || ''})`,
      amount: settings?.tiers?.Pro?.price || 10000, 
      currency: 'NGN',
      currency_symbol: '₦',
      user_id: user?.id,
      email: user?.email,
      username: user?.username,
      callback_url: 'https://afrotunz.com.ng/payment_success.html',
    };
    navigation.navigate('Payment', { paymentDetails });
  };


  const quickActions = [
    { name: 'Buy Coins', icon: 'coins', color: '#feca57', target: 'Shop' },
    { name: 'Boosters', icon: 'bolt', color: '#54a0ff', target: 'Shop' },
    { name: 'Airtime', icon: 'money-bill-wave', color: '#1dd1a1', target: 'Shop' },
    { name: 'SMM Panel', icon: 'share-alt', color: '#ff9ff3', target: 'SMM' },
    { name: 'Spotify Stats', icon: 'spotify', color: '#1DB954', target: "SpotifyHistory" },
  ];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <Header title="Dashboard" />
      
      <ScrollView 
        showsVerticalScrollIndicator={false} 
        contentContainerStyle={styles.scrollView}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefreshCallback}
            tintColor="#8A49FF" // Spinner color on iOS
            colors={['#8A49FF']} // Spinner color on Android
          />
        }
      >
        
        <FlippingCard user={user} />
        <Text style={styles.flipHint}>Tap card to flip</Text>
        
        {user?.tier === 'Starter' && (
          <TouchableOpacity style={[styles.card, styles.upgradeCard]} onPress={handleUpgradeToPro}>
            <FontAwesome5 name="crown" size={20} color="#feca57" />
            <View style={{ flex: 1, marginLeft: 15 }}>
              <Text style={styles.upgradeTitle}>Upgrade to Pro</Text>
              <Text style={styles.upgradeText}>Unlock higher earnings per task!</Text>
            </View>
            <Ionicons name="chevron-forward" size={24} color="#feca57" />
          </TouchableOpacity>
        )}

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Quick Actions</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.actionsGrid}>
              {quickActions.map((action) => (
                <TouchableOpacity 
                  key={action.name} 
                  style={styles.actionButton} 
                  onPress={() => handleQuickAction(action)}
                >
                  <FontAwesome5 name={action.icon} size={24} color={action.color} />
                  <Text style={styles.actionText}>{action.name}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>

      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D1117' },
  scrollView: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  card: {
    backgroundColor: '#161B22',
    borderRadius: 10,
    padding: 15,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#30363D',
  },
  cardTitle: {
    color: '#E6EDF3',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  flipHint: {
      color: '#8B949E',
      fontSize: 12,
      textAlign: 'center',
      marginTop: -5,
      marginBottom: 15,
  },
  upgradeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#3c321c',
  },
  upgradeTitle: {
    color: '#feca57',
    fontWeight: 'bold',
    fontSize: 16,
  },
  upgradeText: {
    color: '#f9d88a',
    fontSize: 12,
  },
  actionsGrid: {
    flexDirection: 'row',
  },
  actionButton: {
    width: 100, 
    alignItems: 'center',
    paddingVertical: 15,
    backgroundColor: '#21262D',
    borderRadius: 8,
    marginRight: 10,
  },
  actionText: {
    color: '#8B949E',
    fontSize: 10,
    marginTop: 8,
    textAlign: 'center',
  },
});

export default DashboardTab;

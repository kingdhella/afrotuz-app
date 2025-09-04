import React, { useContext, useState, useCallback } from 'react';
import { View, Text, ActivityIndicator, Alert } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons, FontAwesome5 } from '@expo/vector-icons';
import { AuthContext } from '../context/AuthContext';
import apiClient from '../api/client';
import { useFocusEffect } from '@react-navigation/native';

// Import all the tab screens
import DashboardTab from './DashboardTab';
import TasksTab from './TasksTab';
import ReferralsTab from './ReferralsTab';
import PayoutsTab from './PayoutsTab';
import ShopTab from './ShopTab';

const Tab = createBottomTabNavigator();

const ListenerScreen = () => {
  const { user } = useContext(AuthContext);
  const [dashboardData, setDashboardData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchDashboardData = async (showLoader = false) => {
    if (showLoader) setIsLoading(true);
    try {
      const payload = new FormData();
      payload.append('action', 'get_listener_dashboard_data');
      
      const response = await apiClient.post('index.php', payload);
      
      if (response.data && response.data.status === 'success') {
        setDashboardData(response.data);
      } else {
        Alert.alert('Error', response.data?.message || 'Could not fetch dashboard data.');
      }
    } catch (error) {
      console.error("Dashboard fetch error:", error);
      if (error.response) {
        console.error("Dashboard fetch error DETAILS:", JSON.stringify(error.response.data, null, 2));
      }
      Alert.alert('Connection Error', 'Unable to connect to the server.');
    } finally {
      setIsLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      // --- THIS IS THE FIX ---
      // This will now run EVERY time the user focuses on any screen in this tab navigator.
      // This means when they come back from the SMM screen, the data will be fresh.
      fetchDashboardData(); 
    }, [])
  );

  if (isLoading && !dashboardData) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0D1117' }}>
        <ActivityIndicator size="large" color="#8A49FF" />
        <Text style={{ color: '#fff', marginTop: 10 }}>Loading Dashboard...</Text>
      </View>
    );
  }

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          const iconSize = focused ? 28 : 24;

          if (route.name === 'Dashboard') {
            return <FontAwesome5 name="tachometer-alt" size={iconSize} color={color} />;
          } 
          
          if (route.name === 'Tasks') {
            iconName = focused ? 'list-circle' : 'list-circle-outline';
          } else if (route.name === 'Referrals') {
            iconName = focused ? 'people' : 'people-outline';
          } else if (route.name === 'Payouts') {
            iconName = focused ? 'wallet' : 'wallet-outline';
          } else if (route.name === 'Shop') {
            iconName = focused ? 'cart' : 'cart-outline';
          }

          return <Ionicons name={iconName} size={iconSize} color={color} />;
        },
        tabBarStyle: {
          backgroundColor: '#161B22',
          borderTopColor: '#30363D',
          height: 60,
          paddingBottom: 5,
        },
        tabBarActiveTintColor: '#8A49FF',
        tabBarInactiveTintColor: '#8B949E',
        tabBarLabelStyle: {
            fontSize: 10,
            fontWeight: '600'
        }
      })}
    >
      <Tab.Screen name="Dashboard">
        {props => <DashboardTab {...props} data={dashboardData} onRefresh={fetchDashboardData} />}
      </Tab.Screen>
      <Tab.Screen name="Tasks">
        {props => <TasksTab {...props} data={dashboardData} onRefresh={fetchDashboardData} />}
      </Tab.Screen>
      <Tab.Screen name="Referrals">
        {props => <ReferralsTab {...props} data={dashboardData} onRefresh={fetchDashboardData} />}
      </Tab.Screen>
      <Tab.Screen name="Payouts">
        {props => <PayoutsTab {...props} data={dashboardData} onRefresh={fetchDashboardData} />}
      </Tab.Screen>
      <Tab.Screen name="Shop">
        {props => <ShopTab {...props} data={dashboardData} onRefresh={fetchDashboardData} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
};

export default ListenerScreen;
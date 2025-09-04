import React, { useState, useEffect, useMemo } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput,
  TouchableOpacity, Alert, ActivityIndicator
} from 'react-native';
import Header from '../components/Header';
import { Picker } from '@react-native-picker/picker';
import apiClient from '../api/client';


// --- THIS IS THE FIX ---
// Change the function to accept `route` prop to get the passed data
const SMMTab = ({ route }) => {
    // Get the data and refresh function from the navigation parameters
    const data = route.params?.dashboardData;
    
    const smmServices = data?.settings?.socialPromoServices || [];
    const user = data?.user;
    
    // Determine the initial payment method based on user tier
    const initialPaymentMethod = (user?.tier === 'Starter' && user?.isSubscribed) ? 'coins' : 'earnings';

    // State for the form
    const [activePlatform, setActivePlatform] = useState('All');
    const [selectedCategory, setSelectedCategory] = useState('');
    const [selectedServiceId, setSelectedServiceId] = useState('');
    const [link, setLink] = useState('');
    const [quantity, setQuantity] = useState('');
    const [paymentMethod, setPaymentMethod] = useState(initialPaymentMethod);
    const [totalCharge, setTotalCharge] = useState({ naira: 0, coins: 0 });
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Memoize filtered lists for performance
    const platforms = useMemo(() => ['All', ...new Set(smmServices.map(s => s.platform.split(' ')[0]))], [smmServices]);
    const categories = useMemo(() => {
        const filtered = activePlatform === 'All' ? smmServices : smmServices.filter(s => s.platform.startsWith(activePlatform));
        return [...new Set(filtered.map(s => s.platform))];
    }, [smmServices, activePlatform]);
    
    const services = useMemo(() => {
        if (!selectedCategory) return [];
        return smmServices.filter(s => s.platform === selectedCategory);
    }, [smmServices, selectedCategory]);

    const selectedService = useMemo(() => {
        return smmServices.find(s => s.service_id_api == selectedServiceId);
    }, [smmServices, selectedServiceId]);

    // Effect to calculate the total charge whenever quantity or service changes
    useEffect(() => {
        if (selectedService && quantity) {
            const numQuantity = parseInt(quantity, 10);
            const totalNaira = (parseFloat(selectedService.price_per_1000_ngn) / 1000) * numQuantity;
            const totalCoins = Math.ceil(totalNaira / 10); // Assuming 10 Naira = 1 coin
            setTotalCharge({ naira: totalNaira, coins: totalCoins });
        } else {
            setTotalCharge({ naira: 0, coins: 0 });
        }
    }, [quantity, selectedService]);
    
    const handleSubmitOrder = async () => {
        if (!selectedService || !link || !quantity) {
            Alert.alert("Missing Fields", "Please select a service and enter a link and quantity.");
            return;
        }
        
        const numQuantity = parseInt(quantity, 10);
        if (numQuantity < selectedService.min_quantity || numQuantity > selectedService.max_quantity) {
            Alert.alert("Invalid Quantity", `Quantity must be between ${selectedService.min_quantity} and ${selectedService.max_quantity}.`);
            return;
        }
        
        // Final check on user's subscription and payment method
        if (!user?.isSubscribed) {
             Alert.alert("Subscription Required", "You must have an active subscription to place an SMM order.");
             return;
        }
        if (paymentMethod === 'earnings' && user.tier !== 'Pro') {
             Alert.alert("Upgrade Required", "Only Pro users can pay with earnings. Please switch to coins or upgrade your account.");
             return;
        }

        setIsSubmitting(true);
        try {
            const payload = new FormData();
            const action = paymentMethod === 'coins' ? 'order_smm_with_coins_listener' : 'order_social_promotion_listener';
            payload.append('action', action);
            payload.append('service_id_api', selectedServiceId);
            payload.append('link', link);
            payload.append('quantity', quantity);

            const response = await apiClient.post('index.php', payload);
            if (response.data?.status === 'success') {
                Alert.alert("Order Submitted", response.data.message || "Your SMM order has been placed successfully.");
            } else {
                Alert.alert("Order Failed", response.data?.message || "An error occurred.");
            }
        } catch (error) {
            Alert.alert("Connection Error", "Could not submit your order.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <View style={styles.container}>
            <Header title="SMM Panel" />
            <ScrollView contentContainerStyle={styles.scrollView}>
                <View style={styles.card}>
                    <Text style={styles.label}>Filter by Platform</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                        {platforms.map(p => (
                            <TouchableOpacity key={p} style={[styles.platformButton, activePlatform === p && styles.platformButtonActive]} onPress={() => { setActivePlatform(p); setSelectedCategory(''); setSelectedServiceId(''); }}>
                                <Text style={[styles.platformButtonText, activePlatform === p && styles.platformButtonTextActive]}>{p}</Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>

                <View style={styles.card}>
                    <Text style={styles.label}>Category</Text>
                    <Picker selectedValue={selectedCategory} onValueChange={(itemValue) => { setSelectedCategory(itemValue); setSelectedServiceId(''); }} style={styles.picker} itemStyle={styles.pickerItem}>
                        <Picker.Item label="-- Select a Category --" value="" />
                        {categories.map(c => <Picker.Item key={c} label={c} value={c} />)}
                    </Picker>

                    <Text style={styles.label}>Service</Text>
                    <Picker selectedValue={selectedServiceId} onValueChange={(itemValue) => setSelectedServiceId(itemValue)} style={styles.picker} itemStyle={styles.pickerItem} enabled={!!selectedCategory}>
                        <Picker.Item label={selectedCategory ? "-- Select a Service --" : "-- Select category first --"} value="" />
                        {services.map(s => <Picker.Item key={s.service_id_api} label={`${s.name} - ₦${s.price_per_1000_ngn}/1k`} value={s.service_id_api} />)}
                    </Picker>
                    
                    <Text style={styles.label}>Link</Text>
                    <TextInput style={styles.input} placeholder="https://www.instagram.com/p/..." placeholderTextColor="#555" onChangeText={setLink} />
                    
                    <Text style={styles.label}>Quantity</Text>
                    <TextInput style={styles.input} placeholder="Enter quantity" keyboardType="numeric" placeholderTextColor="#555" onChangeText={setQuantity} />
                    <Text style={styles.minMaxText}>Min: {selectedService?.min_quantity || '---'} / Max: {selectedService?.max_quantity || '---'}</Text>

                    <View style={styles.chargeContainer}>
                        <Text style={styles.chargeLabel}>Total Charge:</Text>
                        <Text style={styles.chargeAmount}>
                            {paymentMethod === 'coins' ? `${totalCharge.coins} Coins` : `₦${totalCharge.naira.toFixed(2)}`}
                        </Text>
                    </View>

                    <Text style={styles.label}>Pay with</Text>
                    <View style={styles.paymentToggle}>
                        {/* Earnings button: Only for Pro users */}
                        <TouchableOpacity
                            style={[
                                styles.toggleButton,
                                paymentMethod === 'earnings' && styles.toggleButtonActive,
                                (user?.tier !== 'Pro' || !user?.isSubscribed) && styles.disabledToggleButton
                            ]}
                            onPress={() => setPaymentMethod('earnings')}
                            disabled={user?.tier !== 'Pro' || !user?.isSubscribed}
                        >
                            <Text style={[styles.toggleButtonText, paymentMethod === 'earnings' && styles.toggleButtonTextActive]}>Earnings</Text>
                        </TouchableOpacity>

                        {/* Coins button: Available to all subscribed users */}
                        <TouchableOpacity
                            style={[
                                styles.toggleButton,
                                paymentMethod === 'coins' && styles.toggleButtonActive,
                                !user?.isSubscribed && styles.disabledToggleButton
                            ]}
                            onPress={() => setPaymentMethod('coins')}
                            disabled={!user?.isSubscribed}
                        >
                             <Text style={[styles.toggleButtonText, paymentMethod === 'coins' && styles.toggleButtonTextActive]}>Coins</Text>
                        </TouchableOpacity>
                    </View>
                    
                    {/* Add a warning message if the user is not subscribed */}
                    {!user?.isSubscribed && (
                        <Text style={styles.warningText}>You must be a subscribed user to place an SMM order.</Text>
                    )}
                    {/* Add a warning message for starter users */}
                    {user?.isSubscribed && user?.tier === 'Starter' && (
                        <Text style={styles.warningText}>Starter users can only pay with coins. Upgrade to Pro to use earnings.</Text>
                    )}

                    <TouchableOpacity style={[styles.button, styles.submitButton]} onPress={handleSubmitOrder} disabled={isSubmitting || !user?.isSubscribed}>
                        {isSubmitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Submit Order</Text>}
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#0D1117' },
    scrollView: { padding: 20 },
    card: { backgroundColor: '#161B22', borderRadius: 10, padding: 15, marginBottom: 20, borderWidth: 1, borderColor: '#30363D' },
    label: { color: '#8B949E', fontSize: 12, marginBottom: 5, marginTop: 10 },
    platformButton: { paddingVertical: 8, paddingHorizontal: 15, backgroundColor: '#21262D', borderRadius: 20, marginRight: 10 },
    platformButtonActive: { backgroundColor: '#8A49FF' },
    platformButtonText: { color: '#E6EDF3', fontSize: 14 },
    platformButtonTextActive: { color: '#FFFFFF', fontWeight: 'bold' },
    picker: { color: '#E6EDF3', backgroundColor: '#0D1117', borderWidth: 1, borderColor: '#30363D', borderRadius: 8, height: 50, marginBottom: 10 },
    pickerItem: { color: '#E6EDF3', backgroundColor: '#161B22' },
    input: { backgroundColor: '#0D1117', color: '#E6EDF3', borderRadius: 8, padding: 12, fontSize: 14, borderWidth: 1, borderColor: '#30363D' },
    minMaxText: { color: '#8B949E', fontSize: 12, marginTop: 5 },
    chargeContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 20, paddingTop: 15, borderTopWidth: 1, borderTopColor: '#30363D' },
    chargeLabel: { color: '#E6EDF3', fontSize: 16, fontWeight: 'bold' },
    chargeAmount: { color: '#238636', fontSize: 18, fontWeight: 'bold' },
    paymentToggle: { flexDirection: 'row', borderWidth: 1, borderColor: '#30363D', borderRadius: 8, marginTop: 5 },
    toggleButton: { flex: 1, padding: 10, alignItems: 'center' },
    toggleButtonActive: { backgroundColor: '#8A49FF', borderRadius: 7 },
    toggleButtonText: { color: '#8B949E' },
    toggleButtonTextActive: { color: '#FFFFFF', fontWeight: 'bold' },
    disabledToggleButton: { backgroundColor: '#374151', opacity: 0.7, borderRadius: 7 },
    button: { backgroundColor: '#8A49FF', paddingVertical: 12, borderRadius: 8, alignItems: 'center', minHeight: 45 },
    buttonText: { color: 'white', fontWeight: 'bold' },
    submitButton: { marginTop: 20 },
    warningText: { color: '#D29922', fontSize: 12, marginTop: 10, textAlign: 'center' },
});

export default SMMTab;
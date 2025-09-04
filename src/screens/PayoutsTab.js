import React, { useState, useContext } from 'react';
import { 
  View, Text, StyleSheet, ScrollView, 
  TextInput, TouchableOpacity, Alert, ActivityIndicator 
} from 'react-native';
import Header from '../components/Header';
import apiClient from '../api/client';


const PayoutsTab = ({ data, onRefresh }) => {
    const user = data?.user;
    const settings = data?.settings;
    
    // State for the form inputs, pre-filled with user data if available
    const [bankName, setBankName] = useState(user?.payoutInfo?.bank_name || '');
    const [accountNumber, setAccountNumber] = useState(user?.payoutInfo?.account_number || '');
    const [accountName, setAccountName] = useState(user?.payoutInfo?.account_name || '');
    
    // Loading states for buttons
    const [isSaving, setIsSaving] = useState(false);
    const [isRequesting, setIsRequesting] = useState(false);

    // Function to handle saving the user's bank account details
    const handleSaveInfo = async () => {
        if (!bankName || !accountNumber || !accountName) {
            Alert.alert('Missing Fields', 'Please fill all payout information fields.');
            return;
        }
        setIsSaving(true);
        try {
            const payload = new FormData();
            payload.append('action', 'save_payout_info');
            payload.append('bank_name', bankName);
            payload.append('account_number', accountNumber);
            payload.append('account_name', accountName);

            const response = await apiClient.post('index.php', payload, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });

            if(response.data?.status === 'success') {
                Alert.alert('Success', 'Payout details saved!');
                onRefresh(); // Refresh dashboard data to reflect changes
            } else {
                Alert.alert('Error', response.data?.message || 'Could not save details.');
            }
        } catch (error) {
             Alert.alert('Error', 'An error occurred while saving.');
        } finally {
            setIsSaving(false);
        }
    };

    // Function to handle payout requests (for both earnings and referrals)
    const handlePayoutRequest = async (type) => {
        setIsRequesting(type); // Set loading state for the specific button
        const action = type === 'earnings' ? 'request_payout' : 'request_referral_payout';

        try {
            const payload = new FormData();
            payload.append('action', action);
            
            const response = await apiClient.post('index.php', payload, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            
            if (response.data?.status === 'success') {
                 Alert.alert('Success', response.data.message || 'Your payout request has been submitted.');
                 onRefresh(); // Refresh dashboard to show updated balance
            } else {
                Alert.alert('Request Failed', response.data?.message || 'Could not process your request.');
            }
        } catch (error) {
            Alert.alert('Connection Error', 'An error occurred while making the request.');
        } finally {
            setIsRequesting(false);
        }
    };

    const canRequestEarnings = user?.balances?.earnings >= settings?.minPayout;
    const canRequestReferrals = user?.balances?.referrals >= settings?.minRefPayout;

    return (
        <View style={styles.container}>
            <Header title="Payouts" />
            <ScrollView contentContainerStyle={styles.scrollView}>
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Request Payout</Text>
                    
                    <View style={styles.payoutSection}>
                        <View style={styles.balanceHeader}>
                           <Text style={styles.balanceInfo}>Earnings Balance: ₦{user?.balances?.earnings.toFixed(2)}</Text>
                           <Text style={styles.minPayout}>Min: ₦{settings?.minPayout || '0'}</Text>
                        </View>
                        <TouchableOpacity 
                            style={[styles.button, !canRequestEarnings && styles.disabledButton]} 
                            disabled={!canRequestEarnings || isRequesting}
                            onPress={() => handlePayoutRequest('earnings')}
                        >
                            {isRequesting === 'earnings' ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Request Earning Payout</Text>}
                        </TouchableOpacity>
                    </View>

                    <View style={styles.payoutSection}>
                        <View style={styles.balanceHeader}>
                            <Text style={styles.balanceInfo}>Referral Balance: ₦{user?.balances?.referrals.toFixed(2)}</Text>
                            <Text style={styles.minPayout}>Min: ₦{settings?.minRefPayout || '0'}</Text>
                        </View>
                        <TouchableOpacity 
                            style={[styles.button, styles.buttonSecondary, !canRequestReferrals && styles.disabledButton]} 
                            disabled={!canRequestReferrals || isRequesting}
                            onPress={() => handlePayoutRequest('referrals')}
                        >
                             {isRequesting === 'referrals' ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Request Referral Payout</Text>}
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Payout Information</Text>
                    <Text style={styles.label}>Bank Name</Text>
                    <TextInput style={styles.input} value={bankName} onChangeText={setBankName} placeholder="e.g., Kuda Bank" placeholderTextColor="#555" />
                    <Text style={styles.label}>Account Number</Text>
                    <TextInput style={styles.input} value={accountNumber} onChangeText={setAccountNumber} keyboardType="number-pad" placeholder="1234567890" placeholderTextColor="#555" />
                    <Text style={styles.label}>Account Name</Text>
                    <TextInput style={styles.input} value={accountName} onChangeText={setAccountName} placeholder="John Doe" placeholderTextColor="#555" />
                    
                    <TouchableOpacity style={[styles.button, styles.saveButton]} onPress={handleSaveInfo} disabled={isSaving}>
                        {isSaving ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Save Info</Text>}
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
    cardTitle: { color: '#E6EDF3', fontSize: 16, fontWeight: 'bold', marginBottom: 15 },
    payoutSection: { marginBottom: 20 },
    balanceHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 10,
    },
    balanceInfo: { color: '#8B949E', fontSize: 14 },
    minPayout: { color: '#555', fontSize: 12 },
    button: { backgroundColor: '#8A49FF', paddingVertical: 12, borderRadius: 8, alignItems: 'center', minHeight: 45 },
    buttonSecondary: { backgroundColor: '#21262D'},
    buttonText: { color: 'white', fontWeight: 'bold' },
    disabledButton: { backgroundColor: '#374151', opacity: 0.7 },
    saveButton: { marginTop: 15 },
    label: { color: '#8B949E', fontSize: 12, marginBottom: 5, marginTop: 10 },
    input: { backgroundColor: '#0D1117', color: '#E6EDF3', borderRadius: 8, padding: 12, fontSize: 14, borderWidth: 1, borderColor: '#30363D' },
});

export default PayoutsTab;


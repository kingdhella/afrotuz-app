import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Modal, StatusBar } from 'react-native';
import { FontAwesome5, Ionicons } from '@expo/vector-icons';
// WebView is a native component and will cause errors in the web preview,
// so it's commented out here but should be used in the actual Expo app.
// import { WebView } from 'react-native-webview';

// NOTE: Navigation hooks are removed for web preview compatibility.
// In your app, you should use them as before:
// import { useNavigation, useRoute } from '@react-navigation/native';

const PaymentScreen = ({ navigation: navProp, route: routeProp }) => {
    // A mock navigation object for preview purposes
    const navigation = navProp || { goBack: () => console.log("Go Back") };
    
    // Mock route params for preview. In the app, this will be passed correctly.
    const route = routeProp || { 
        params: { 
            paymentDetails: {
                description: "Pro Subscription",
                amount: 10000,
                currency_symbol: '₦',
                payment_for: 'subscription',
                manual_payment_details: 'Bank: Kuda Bank\nAccount: 1234567890\nName: AfroTunz Ent.',
                callback_url: 'https://afrotunz.com.ng/payment_success.html',
            } 
        } 
    };

    const { paymentDetails } = route.params;

    const [showManualDetails, setShowManualDetails] = useState(false);
    const [gatewayUrl, setGatewayUrl] = useState(null);

    const handlePaystackPayment = () => {
        Alert.alert("Notice", "This would open the secure Paystack checkout page in the application.");
    };
    
    const handleFlutterwavePayment = () => {
         Alert.alert("Notice", "This would open the secure Flutterwave checkout page in the application.");
    };

    const handleMimaPayPayment = () => {
        Alert.alert("Notice", "This would open the secure MimaPay checkout page in the application.");
    };
    
    // This function would be used with a real WebView component in the app
    const onNavigationStateChange = (state) => {
        const { url } = state;
        if (url.includes(paymentDetails.callback_url)) {
            setGatewayUrl(null); 
            Alert.alert(
                "Payment Successful",
                "Your payment is being processed.",
                [{ text: "OK", onPress: () => navigation.goBack() }]
            );
        }
    };

    // The WebView component would be rendered here in the actual app
    // if (gatewayUrl) { ... }

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />
            <View style={styles.header}>
                 <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color="#E6EDF3" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Complete Your Payment</Text>
            </View>
            
            <ScrollView contentContainerStyle={styles.scrollView}>
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Order Summary</Text>
                    <View style={styles.summaryRow}>
                        <Text style={styles.summaryLabel}>Payment For:</Text>
                        <Text style={styles.summaryValue}>{paymentDetails.description}</Text>
                    </View>
                     <View style={styles.divider} />
                    <View style={styles.summaryRow}>
                        <Text style={styles.summaryLabelTotal}>Total Amount</Text>
                        <Text style={styles.summaryValueTotal}>
                            {paymentDetails.currency_symbol}{parseFloat(paymentDetails.amount).toFixed(2)}
                        </Text>
                    </View>
                </View>

                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Choose Payment Method</Text>
                    <TouchableOpacity style={[styles.btn, styles.btnPaystack]} onPress={handlePaystackPayment}>
                        <FontAwesome5 name="credit-card" size={16} color="white" style={styles.btnIcon} />
                        <Text style={styles.btnText}>Pay with Paystack</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.btn, styles.btnFlutterwave]} onPress={handleFlutterwavePayment}>
                         <FontAwesome5 name="wave-square" size={16} color="white" style={styles.btnIcon} />
                        <Text style={styles.btnText}>Pay with Flutterwave</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.btn, styles.btnMimaPay]} onPress={handleMimaPayPayment}>
                        <FontAwesome5 name="credit-card" size={16} color="white" style={styles.btnIcon} />
                        <Text style={styles.btnText}>Pay with MimaPay</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.btn, styles.btnManual]} onPress={() => setShowManualDetails(true)}>
                        <FontAwesome5 name="university" size={16} color="white" style={styles.btnIcon} />
                        <Text style={styles.btnText}>Manual / Bank Transfer</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>

            <Modal
                visible={showManualDetails}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setShowManualDetails(false)}
            >
                <View style={styles.modalContainer}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Bank Transfer Details</Text>
                        <Text style={styles.manualDetailsText}>
                            {paymentDetails.manual_payment_details || 'Bank: Kuda Bank\nAccount: 1234567890\nName: AfroTunz Ent.'}
                        </Text>
                        <Text style={styles.importantNotice}>
                           IMPORTANT: After payment, please contact support via WhatsApp to confirm your transaction.
                        </Text>
                        <TouchableOpacity style={[styles.btn, {backgroundColor: '#30363D'}]} onPress={() => setShowManualDetails(false)}>
                            <Text style={styles.btnText}>Close</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#0D1117' },
    header: { paddingTop: 50, paddingHorizontal: 20, paddingBottom: 20, flexDirection: 'row', alignItems: 'center' },
    backButton: { marginRight: 15 },
    headerTitle: { color: '#E6EDF3', fontSize: 20, fontWeight: 'bold' },
    scrollView: { padding: 20 },
    card: { backgroundColor: '#161B22', borderRadius: 10, padding: 20, marginBottom: 20, borderWidth: 1, borderColor: '#30363D' },
    cardTitle: { color: '#E6EDF3', fontSize: 18, fontWeight: 'bold', marginBottom: 15 },
    summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: 8 },
    summaryLabel: { color: '#8B949E', fontSize: 14 },
    summaryValue: { color: '#E6EDF3', fontSize: 14, fontWeight: '600' },
    summaryLabelTotal: { color: '#8B949E', fontSize: 18 },
    summaryValueTotal: { color: '#8A49FF', fontSize: 28, fontWeight: 'bold' },
    divider: { height: 1, backgroundColor: '#30363D', marginVertical: 10 },
    btn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 15, borderRadius: 8, marginBottom: 10 },
    btnIcon: { marginRight: 10 },
    btnText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
    btnPaystack: { backgroundColor: '#00A8F1' },
    btnFlutterwave: { backgroundColor: '#F5A623' },
    btnMimaPay: { backgroundColor: '#5d3fd3' },
    btnManual: { backgroundColor: '#374151' },
    modalContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.7)' },
    modalContent: { backgroundColor: '#161B22', borderRadius: 10, padding: 20, width: '90%', borderWidth: 1, borderColor: '#30363D' },
    modalTitle: { color: '#E6EDF3', fontSize: 18, fontWeight: 'bold', marginBottom: 15 },
    manualDetailsText: { color: '#d1d5db', fontSize: 14, lineHeight: 22, backgroundColor: '#0D1117', padding: 10, borderRadius: 5, marginBottom: 10 },
    importantNotice: { color: '#facc15', fontSize: 12, marginVertical: 15, lineHeight: 18, textAlign: 'center' },
});

export default PaymentScreen;


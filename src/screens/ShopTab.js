import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Animated, Easing, Alert, ActivityIndicator, ImageBackground, Modal, TextInput
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Header from '../components/Header';
import { FontAwesome5 } from '@expo/vector-icons';
import apiClient from '../api/client';
import { Picker } from '@react-native-picker/picker';

// --- VTU FORM COMPONENT (CORRECTED) ---
const VtuForm = ({ type, onRefresh }) => {
    const [network, setNetwork] = useState('');
    const [phone, setPhone] = useState('');
    const [amount, setAmount] = useState('');
    const [planId, setPlanId] = useState('');
    const [smartCard, setSmartCard] = useState('');
    const [meterType, setMeterType] = useState('prepaid');
    const [meterNumber, setMeterNumber] = useState('');
    const [plans, setPlans] = useState([]);
    const [isLoadingPlans, setIsLoadingPlans] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        const fetchPlans = async () => {
            // Only fetch plans for Data and Cable types when a network is selected
            if (!network || (type !== 'Data' && type !== 'Cable')) {
                setPlans([]);
                setPlanId('');
                return;
            };
            
            setIsLoadingPlans(true);
            try {
                const payload = new FormData();
                payload.append('action', 'vtu_get_service_options');
                payload.append('service', type);
                payload.append('network', network);
                const response = await apiClient.post('index.php', payload);

                if (response.data?.status === 'success') {
                    setPlans(response.data.services);
                } else {
                    Alert.alert("Error", "Could not fetch plans for this provider.");
                }
            } catch (e) {
                Alert.alert("Error", "An error occurred while fetching plans.");
            } finally {
                setIsLoadingPlans(false);
            }
        };
        fetchPlans();
    }, [network, type]);
    
    const handleSubmit = async () => {
        Alert.alert("In Progress", "Submitting VTU purchases is coming soon!");
    };

    const getNetworkPickerItems = () => {
        if (type === 'Airtime' || type === 'Data') {
             return [{label: 'MTN', value: 'MTN'}, {label: 'Glo', value: 'GLO'}, {label: 'Airtel', value: 'AIRTEL'}, {label: '9mobile', value: '9MOBILE'}];
        }
        if (type === 'Cable') {
            return [{label: 'DStv', value: 'DSTV'}, {label: 'GOtv', value: 'GOTV'}, {label: 'STARTIMES', value: 'STARTIMES'}];
        }
        if (type === 'Bills') {
            return [
                {label: 'Ikeja Electric', value: 'ikeja-electric'}, {label: 'Eko Electric', value: 'eko-electric'},
                {label: 'Abuja Electric', value: 'abuja-electric'}, {label: 'Kano Electric', value: 'kano-electric'},
                {label: 'Port Harcourt Electric', value: 'portharcourt-electric'}, {label: 'Ibadan Electric', value: 'ibadan-electric'},
                {label: 'Kaduna Electric', value: 'kaduna-electric'}, {label: 'Jos Electric', value: 'jos-electric'}
            ];
        }
        return [];
    };

    const getPickerLabel = () => {
        switch(type) {
            case 'Airtime': return '-- Select Network --';
            case 'Data': return '-- Select Network --';
            case 'Cable': return '-- Select Provider --';
            case 'Bills': return '-- Select Disco --';
            default: return '-- Select Option --';
        }
    };

    return (
        <View style={styles.vtuFormContainer}>
            <Text style={styles.vtuFormTitle}>{type === 'Bills' ? 'Pay Electricity Bill' : `Buy ${type}`}</Text>
            
            <View style={styles.pickerContainer}>
                 <Picker selectedValue={network} onValueChange={setNetwork} style={styles.picker} dropdownIconColor="#8B949E">
                     <Picker.Item label={getPickerLabel()} value="" />
                     {getNetworkPickerItems().map(net => <Picker.Item key={net.value} label={net.label} value={net.value} />)}
                 </Picker>
            </View>

            {(type === 'Data' || type === 'Cable') && (
                <View style={styles.pickerContainer}>
                     <Picker selectedValue={planId} onValueChange={setPlanId} enabled={!isLoadingPlans && plans.length > 0} style={styles.picker} dropdownIconColor="#8B949E">
                         <Picker.Item label={isLoadingPlans ? "Loading Plans..." : (plans.length > 0 ? "-- Select Plan --" : "-- Select provider first --")} value="" />
                         {plans.map(p => <Picker.Item key={p.service_id} label={`${p.name} - ${p.afrotunz_coin_price} Coins`} value={p.service_id} />)}
                     </Picker>
                </View>
            )}
            
            {type === 'Bills' && (
                <>
                    <View style={styles.pickerContainer}>
                        <Picker selectedValue={meterType} onValueChange={setMeterType} style={styles.picker} dropdownIconColor="#8B949E">
                            <Picker.Item label="Prepaid" value="prepaid" />
                            <Picker.Item label="Postpaid" value="postpaid" />
                        </Picker>
                    </View>
                    <TextInput style={styles.input} placeholder="Meter Number" keyboardType="numeric" onChangeText={setMeterNumber} placeholderTextColor="#555" />
                    <TextInput style={styles.input} placeholder="Amount (in Naira)" keyboardType="numeric" onChangeText={setAmount} placeholderTextColor="#555" />
                </>
            )}

            {type === 'Airtime' && <TextInput style={styles.input} placeholder="Amount (in Naira)" keyboardType="numeric" onChangeText={setAmount} placeholderTextColor="#555" />}
            {type === 'Cable' && <TextInput style={styles.input} placeholder="Smartcard / IUC Number" keyboardType="numeric" onChangeText={setSmartCard} placeholderTextColor="#555" />}
            
            {(type === 'Data' || type === 'Airtime' || type === 'Bills') && <TextInput style={styles.input} placeholder="Phone Number" keyboardType="phone-pad" onChangeText={setPhone} placeholderTextColor="#555" />}
            
            <TouchableOpacity style={[styles.button, { marginTop: 10 }]} onPress={handleSubmit} disabled={isSubmitting}>
                <Text style={styles.buttonText}>{isSubmitting ? 'Processing...' : 'Pay with Coins'}</Text>
            </TouchableOpacity>
        </View>
    );
};


// --- AIRTIME PRIZE MODAL COMPONENT ---
const AirtimePrizeModal = ({ visible, amount, onClose }) => {
    const [network, setNetwork] = useState('');
    const [phone, setPhone] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleClaim = async () => {
        if (!network || !phone) {
            Alert.alert("Missing Fields", "Please select a network and enter your phone number.");
            return;
        }
        setIsSubmitting(true);
        try {
            const payload = new FormData();
            payload.append('action', 'claim_airtime_prize');
            payload.append('amount', amount);
            payload.append('network', network);
            payload.append('phone', phone);

            const response = await apiClient.post('index.php', payload);
            if(response.data?.status === 'success') {
                Alert.alert("Claim Submitted!", response.data.message);
                onClose();
            } else {
                Alert.alert("Error", response.data?.message || "Could not submit claim.");
            }
        } catch(e) {
            Alert.alert("Connection Error", "An error occurred.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Modal visible={visible} transparent={true} animationType="fade" onRequestClose={onClose}>
            <View style={styles.modalContainer}>
                <View style={styles.modalContent}>
                    <Text style={styles.modalTitle}>You Won ₦{amount} Airtime!</Text>
                    <Text style={styles.modalSubtitle}>Enter your details to claim your prize.</Text>
                    <View style={styles.pickerContainer}>
                        <Picker selectedValue={network} onValueChange={(itemValue) => setNetwork(itemValue)} style={styles.picker} dropdownIconColor="#8B949E">
                            <Picker.Item label="-- Select Network --" value="" />
                            <Picker.Item label="MTN" value="1" /><Picker.Item label="Glo" value="2" />
                            <Picker.Item label="Airtel" value="3" /><Picker.Item label="9mobile" value="4" />
                        </Picker>
                    </View>
                    <TextInput style={styles.input} placeholder="Phone Number (e.g., 080...)" keyboardType="phone-pad" onChangeText={setPhone} placeholderTextColor="#555"/>
                    <TouchableOpacity style={styles.button} onPress={handleClaim} disabled={isSubmitting}>
                        <Text style={styles.buttonText}>{isSubmitting ? "Submitting..." : "Claim Prize"}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.closeButton} onPress={onClose}><Text style={styles.closeButtonText}>Close</Text></TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
};


// --- MAIN SHOP TAB COMPONENT ---
const ShopTab = ({ data, onRefresh }) => {
    const navigation = useNavigation();
    const user = data?.user;
    const settings = data?.settings;

    const [isSpinning, setIsSpinning] = useState(false);
    const spinAnim = useRef(new Animated.Value(0)).current;
    const [airtimeModalVisible, setAirtimeModalVisible] = useState(false);
    const [airtimePrizeAmount, setAirtimePrizeAmount] = useState(0);
    const [activeVtu, setActiveVtu] = useState(null);

    if (!user || !settings) {
        return (
            <View style={styles.container}>
                <Header title="Shop & Utilities" />
                <ActivityIndicator size="large" color="#8A49FF" style={{ flex: 1 }}/>
            </View>
        );
    }
    
    const coins = settings.shopItems?.coins || [];
    const boosters = settings.shopItems?.boosters || [];
    const rafflePrizes = settings.rafflePrizes || Array(8).fill('Try Again');
    
    const handleSpin = async () => {
        if (isSpinning) return;
        setIsSpinning(true);
        spinAnim.setValue(0);

        try {
            const payload = new FormData();
            payload.append('action', 'spinRaffle');
            const response = await apiClient.post('index.php', payload);
            
            if (response.data?.status === 'success') {
                const prize = response.data.data.prize;
                const prizeIndex = rafflePrizes.findIndex(p => p === prize);
                const finalIndex = prizeIndex !== -1 ? prizeIndex : Math.floor(Math.random() * rafflePrizes.length);
                const targetAngle = (360 * 5) + (360 - (finalIndex * (360 / rafflePrizes.length)));

                Animated.timing(spinAnim, {
                    toValue: targetAngle,
                    duration: 5000,
                    easing: Easing.out(Easing.cubic),
                    useNativeDriver: true,
                }).start(() => {
                    if (prize.includes('Airtime')) {
                        const amount = parseInt(prize.replace(/\D/g, ''), 10);
                        setAirtimePrizeAmount(amount);
                        setAirtimeModalVisible(true);
                    } else {
                        Alert.alert("Raffle Result!", `You won: ${prize}`);
                    }
                    setIsSpinning(false);
                    onRefresh(true);
                });
            } else {
                Alert.alert("Raffle Error", response.data?.message || "Could not spin the wheel.");
                setIsSpinning(false);
            }
        } catch (error) {
            Alert.alert("Connection Error", "Could not connect to the server.");
            setIsSpinning(false);
        }
    };
    
    const handlePurchase = (item, type) => {
        const paymentDetails = {
            payment_for: type,
            description: type === 'coins' ? `Purchase ${item.coins} Coins` : `Purchase ₦${item.boost} Booster`,
            amount: item.price,
            currency: 'NGN',
            currency_symbol: '₦',
            user_id: user.id,
            email: user.email,
        };
        navigation.getParent()?.navigate('Payment', { paymentDetails });
    };
    
    const handleBoosterPurchaseWithCoins = async (booster) => {
         Alert.alert(
            "Confirm Purchase",
            `Buy ₦${booster.boost} booster for ${booster.cost} coins?`,
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Confirm",
                    onPress: async () => {
                        // API call logic here
                        onRefresh(true);
                    }
                }
            ]
        );
    };


    const wheelRotate = spinAnim.interpolate({ inputRange: [0, 360], outputRange: ['0deg', '360deg'] });

    return (
        <View style={styles.container}>
            <Header title="Shop & Utilities" />
            <AirtimePrizeModal visible={airtimeModalVisible} amount={airtimePrizeAmount} onClose={() => setAirtimeModalVisible(false)} />
            <ScrollView contentContainerStyle={styles.scrollView}>
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Weekly Raffle</Text>
                    <View style={styles.wheelContainer}>
                        <FontAwesome5 name="caret-down" size={40} color="#feca57" style={styles.pointer} />
                        <Animated.View style={{ transform: [{ rotate: wheelRotate }] }}>
                             <ImageBackground source={require('../../assets/wheel.png')} style={styles.wheel} resizeMode="contain" />
                        </Animated.View>
                    </View>
                    <TouchableOpacity style={[styles.button, styles.spinButton]} onPress={handleSpin} disabled={isSpinning}>
                        <Text style={styles.buttonText}>{isSpinning ? 'Spinning...' : 'Spin the Wheel (10 Coins)'}</Text>
                    </TouchableOpacity>
                </View>

                {/* Store Content */}
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Store</Text>
                    <Text style={styles.subTitle}>Buy Coins (with Cash)</Text>
                    <View style={styles.grid}>
                        {coins.map((item, index) => (
                            <View key={`coin-${index}`} style={styles.gridItem}>
                                <Text style={styles.itemTitle}>{item.coins} <FontAwesome5 name="coins" color="#feca57" /></Text>
                                <TouchableOpacity style={styles.buyButton} onPress={() => handlePurchase(item, 'coins')}>
                                    <Text style={styles.buyButtonText}>Buy ₦{item.price}</Text>
                                </TouchableOpacity>
                            </View>
                        ))}
                    </View>
                    <Text style={[styles.subTitle, { marginTop: 20 }]}>Buy Boosters (with Coins)</Text>
                    <View style={styles.grid}>
                         {boosters.map((item, index) => (
                            <View key={`booster-${index}`} style={styles.boosterGridItem}>
                                <Text style={styles.itemTitle}>₦{item.boost} <FontAwesome5 name="bolt" color="#54a0ff" /></Text>
                                <TouchableOpacity style={[styles.buyButton, styles.buyBoosterButton]} onPress={() => handleBoosterPurchaseWithCoins(item)}>
                                    <Text style={styles.buyButtonText}>{item.cost} Coins</Text>
                                </TouchableOpacity>
                            </View>
                        ))}
                    </View>
                </View>


                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Utilities</Text>
                     <View style={styles.vtuToggleContainer}>
                        <TouchableOpacity style={styles.vtuToggleButton} onPress={() => setActiveVtu(activeVtu === 'Airtime' ? null : 'Airtime')}>
                            <FontAwesome5 name="money-bill-wave" size={20} color="#1dd1a1" /><Text style={styles.vtuToggleText}>Airtime</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.vtuToggleButton} onPress={() => setActiveVtu(activeVtu === 'Data' ? null : 'Data')}>
                            <FontAwesome5 name="wifi" size={20} color="#54a0ff" /><Text style={styles.vtuToggleText}>Data</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.vtuToggleButton} onPress={() => setActiveVtu(activeVtu === 'Bills' ? null : 'Bills')}>
                            <FontAwesome5 name="lightbulb" size={20} color="#f59e0b" /><Text style={styles.vtuToggleText}>Bills</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.vtuToggleButton} onPress={() => setActiveVtu(activeVtu === 'Cable' ? null : 'Cable')}>
                            <FontAwesome5 name="tv" size={20} color="#feca57" /><Text style={styles.vtuToggleText}>Cable</Text>
                        </TouchableOpacity>
                    </View>
                    {activeVtu && <VtuForm type={activeVtu} onRefresh={onRefresh} />}
                </View>
            </ScrollView>
        </View>
    );
};


const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#0D1117' },
    scrollView: { padding: 20 },
    card: { backgroundColor: '#161B22', borderRadius: 10, padding: 15, marginBottom: 20, borderWidth: 1, borderColor: '#30363D' },
    cardTitle: { color: '#E6EDF3', fontSize: 18, fontWeight: 'bold', marginBottom: 15, textAlign: 'center' },
    subTitle: { color: '#8A49FF', fontSize: 16, fontWeight: '600', marginBottom: 10 },
    grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
    gridItem: { width: '31%', backgroundColor: '#21262D', borderRadius: 8, padding: 10, alignItems: 'center', marginBottom: 10, minHeight: 80, justifyContent: 'space-between' },
    boosterGridItem: { width: '22%', backgroundColor: '#21262D', borderRadius: 8, paddingVertical: 10, paddingHorizontal: 5, alignItems: 'center', marginBottom: 10, minHeight: 80, justifyContent: 'space-between' },
    itemTitle: { color: '#E6EDF3', fontWeight: 'bold', marginBottom: 10, fontSize: 14, textAlign: 'center' },
    buyButton: { backgroundColor: '#8A49FF', paddingVertical: 6, paddingHorizontal: 10, borderRadius: 6 },
    buyBoosterButton: { backgroundColor: '#30363D' },
    buyButtonText: { color: 'white', fontSize: 12, fontWeight: 'bold' },
    button: { backgroundColor: '#8A49FF', paddingVertical: 12, borderRadius: 8, alignItems: 'center' },
    buttonText: { color: 'white', fontWeight: 'bold' },
    spinButton: { marginTop: 20, backgroundColor: '#feca57'},
    wheelContainer: { alignItems: 'center', justifyContent: 'center', marginVertical: 20, height: 250 },
    wheel: { width: 290, height: 290 },
    pointer: { position: 'absolute', top: -5, zIndex: 10 },
    modalContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.8)' },
    modalContent: { width: '85%', backgroundColor: '#161B22', padding: 20, borderRadius: 15, borderWidth: 1, borderColor: '#30363D' },
    modalTitle: { fontSize: 18, fontWeight: 'bold', color: '#E6EDF3', marginBottom: 8, textAlign: 'center' },
    modalSubtitle: { fontSize: 12, color: '#8B949E', textAlign: 'center', marginBottom: 20 },
    pickerContainer: { backgroundColor: '#0D1117', borderWidth: 1, borderColor: '#30363D', borderRadius: 8, marginBottom: 10, justifyContent: 'center' },
    picker: { color: '#E6EDF3', height: 50 },
    input: { backgroundColor: '#0D1117', color: '#E6EDF3', borderRadius: 8, padding: 12, marginBottom: 10, fontSize: 14, borderWidth: 1, borderColor: '#30363D' },
    closeButton: { marginTop: 10, padding: 10 },
    closeButtonText: { color: '#8B949E', textAlign: 'center' },
    vtuToggleContainer: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 10, flexWrap: 'wrap' },
    vtuToggleButton: { alignItems: 'center', padding: 10, minWidth: 70 },
    vtuToggleText: { color: '#8B949E', fontSize: 12, marginTop: 5 },
    vtuFormContainer: { borderTopWidth: 1, borderColor: '#30363D', paddingTop: 15, marginTop: 10 },
    vtuFormTitle: { color: '#E6EDF3', fontSize: 16, fontWeight: 'bold', marginBottom: 10, textAlign: 'center' },
});

export default ShopTab;


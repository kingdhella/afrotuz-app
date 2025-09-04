import React from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Alert, FlatList } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import Header from '../components/Header';

const ReferralsTab = ({ data }) => {
    // Extract user data passed from the main listener screen
    const user = data?.user;

    // Function to copy the referral link to the clipboard
    const copyToClipboard = async () => {
        if (user?.referralLink) {
            await Clipboard.setStringAsync(user.referralLink);
            Alert.alert("Copied!", "Your referral link has been copied to the clipboard.");
        }
    };
    
    // A component to render each item in the history list for better performance
    const renderHistoryItem = ({ item }) => (
        <View style={styles.historyItem}>
            <View>
                <Text style={styles.historyUsername}>{item.username}</Text>
                <Text style={styles.historyDate}>{new Date(item.date).toLocaleDateString()}</Text>
            </View>
            <Text style={styles.historyAmount}>+₦{parseFloat(item.amount).toFixed(2)}</Text>
        </View>
    );

    return (
        <View style={styles.container}>
            <Header title="Referrals" />
            <ScrollView contentContainerStyle={styles.scrollView}>
                <View style={[styles.card, styles.balanceCard]}>
                    <Text style={styles.balanceLabel}>Referral Balance</Text>
                    <Text style={styles.balanceAmount}>₦{user?.balances?.referrals.toFixed(2) || '0.00'}</Text>
                </View>

                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Your Referral Link</Text>
                    <View style={styles.inputContainer}>
                        <TextInput
                            style={styles.input}
                            value={user?.referralLink}
                            editable={false}
                            // for web selection
                            selectable={true}
                        />
                        <TouchableOpacity style={styles.copyButton} onPress={copyToClipboard}>
                            <Text style={styles.copyButtonText}>Copy</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Referral History</Text>
                    <FlatList
                        data={user?.referralHistory || []}
                        renderItem={renderHistoryItem}
                        keyExtractor={(item, index) => `${item.username}-${index}`}
                        ListEmptyComponent={<Text style={styles.noHistoryText}>No referral history yet.</Text>}
                        scrollEnabled={false} // Disable FlatList scrolling inside ScrollView
                    />
                </View>
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#0D1117' },
    scrollView: { padding: 20 },
    card: { 
        backgroundColor: '#161B22', 
        borderRadius: 10, 
        padding: 15, 
        marginBottom: 20, 
        borderWidth: 1, 
        borderColor: '#30363D' 
    },
    balanceCard: { 
        alignItems: 'center',
        paddingVertical: 20,
    },
    balanceLabel: { 
        color: '#8B949E', 
        fontSize: 16 
    },
    balanceAmount: { 
        color: '#E6EDF3', 
        fontSize: 36, 
        fontWeight: 'bold',
        marginTop: 5,
    },
    cardTitle: { 
        color: '#E6EDF3', 
        fontSize: 16, 
        fontWeight: 'bold', 
        marginBottom: 10 
    },
    inputContainer: { 
        flexDirection: 'row', 
        alignItems: 'center', 
        backgroundColor: '#0D1117', 
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#30363D',
    },
    input: { 
        flex: 1, 
        color: '#E6EDF3', 
        padding: 10, 
        fontSize: 12 
    },
    copyButton: { 
        backgroundColor: '#8A49FF', 
        paddingVertical: 10, 
        paddingHorizontal: 15, 
        borderTopRightRadius: 7,
        borderBottomRightRadius: 7
    },
    copyButtonText: { 
        color: 'white', 
        fontWeight: 'bold' 
    },
    historyItem: { 
        flexDirection: 'row', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        backgroundColor: '#21262D', 
        padding: 12, 
        borderRadius: 8, 
        marginBottom: 10 
    },
    historyUsername: { 
        color: '#E6EDF3', 
        fontWeight: 'bold' 
    },
    historyDate: { 
        color: '#8B949E', 
        fontSize: 12 
    },
    historyAmount: { 
        color: '#238636', 
        fontWeight: 'bold', 
        fontSize: 16 
    },
    noHistoryText: { 
        color: '#8B949E', 
        textAlign: 'center', 
        paddingVertical: 20 
    },
});

export default ReferralsTab;


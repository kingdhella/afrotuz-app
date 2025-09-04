import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { FontAwesome5, Ionicons } from '@expo/vector-icons';

const FlippingCard = ({ user }) => {
  const [isFlipped, setIsFlipped] = useState(false);
  const animatedValue = useRef(new Animated.Value(0)).current;

  animatedValue.addListener(({ value }) => {
    // This is a common pattern for complex rotations in React Native
  });

  const frontInterpolate = animatedValue.interpolate({
    inputRange: [0, 180],
    outputRange: ['0deg', '180deg'],
  });
  const backInterpolate = animatedValue.interpolate({
    inputRange: [0, 180],
    outputRange: ['180deg', '360deg'],
  });

  const flipCard = () => {
    setIsFlipped(!isFlipped);
    Animated.timing(animatedValue, {
      toValue: isFlipped ? 0 : 180,
      duration: 800,
      useNativeDriver: true,
    }).start();
  };
  
  const frontAnimatedStyle = { transform: [{ rotateY: frontInterpolate }] };
  const backAnimatedStyle = { transform: [{ rotateY: backInterpolate }] };

  return (
    <TouchableOpacity onPress={flipCard} activeOpacity={0.9} style={styles.container}>
      {/* Front of Card */}
      <Animated.View style={[styles.card, styles.cardFront, frontAnimatedStyle]}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardType}>Earnings</Text>
          <View style={styles.chip} />
        </View>
        <View style={styles.cardBody}>
          <Text style={styles.balanceLabel}>Available Balance</Text>
          <Text style={styles.balanceAmount}>₦{user?.balances?.earnings.toFixed(2) || '0.00'}</Text>
        </View>
        <View style={styles.cardFooter}>
          <Text style={styles.cardHolder}>{user?.username}</Text>
          <Ionicons name="wifi" size={20} color="rgba(255,255,255,0.8)" />
        </View>
      </Animated.View>

      {/* Back of Card */}
      <Animated.View style={[styles.card, styles.cardBack, backAnimatedStyle]}>
         <View style={styles.cardHeader}>
          <Text style={styles.cardType}>Bonus Balances</Text>
           <FontAwesome5 name="gift" size={24} color="#feca57" />
        </View>
        <View style={styles.cardBody}>
          <View style={styles.bonusBalanceGroup}>
              <Text style={styles.balanceLabel}>Coin Balance</Text>
              <Text style={styles.balanceAmountSmall}>{user?.balances?.afrotunzCoins || 0} <FontAwesome5 name="coins" color="#feca57" /></Text>
          </View>
          <View style={styles.bonusBalanceGroup}>
              <Text style={styles.balanceLabel}>Booster Balance</Text>
              <Text style={styles.balanceAmountSmall}>₦{user?.balances?.booster_balance.toFixed(2) || '0.00'} <FontAwesome5 name="bolt" color="#54a0ff" /></Text>
          </View>
        </View>
        <View style={styles.cardFooter}>
          <Text style={styles.cardHolder}>{user?.username}</Text>
          <Ionicons name="sync-circle-outline" size={24} color="rgba(255,255,255,0.8)" />
        </View>
      </Animated.View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    aspectRatio: 1.586,
    marginBottom: 10,
  },
  card: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    backfaceVisibility: 'hidden',
    borderRadius: 15,
    padding: 20,
    justifyContent: 'space-between',
  },
  cardFront: {
    backgroundColor: '#1E2A3B',
  },
  cardBack: {
    backgroundColor: '#064e3b',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  cardType: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  chip: {
    width: 45,
    height: 35,
    backgroundColor: '#d4af37',
    borderRadius: 5,
  },
  cardBody: {
    alignItems: 'flex-end',
  },
  balanceLabel: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 14,
  },
  balanceAmount: {
    color: 'white',
    fontSize: 32,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  balanceAmountSmall: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },
  bonusBalanceGroup: {
      alignItems: 'flex-end',
      marginBottom: 10,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  cardHolder: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
});

export default FlippingCard;


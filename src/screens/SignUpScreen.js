import React, { useState, useContext } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ImageBackground,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  ScrollView,
  Alert,
} from 'react-native';
import { AuthContext } from '../context/AuthContext';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { Picker } from '@react-native-picker/picker';

const backgroundImage = require('../../assets/img1.png');

const SignUpScreen = ({ navigation }) => {
  const { signup } = useContext(AuthContext);

  // --- STATE VARIABLES ---
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [countryCode, setCountryCode] = useState('+234');
  const [referralCode, setReferralCode] = useState('');
  const [country, setCountry] = useState('Nigeria');
  const [userType, setUserType] = useState('listener'); // 'listener' or 'artist'
  const [tier, setTier] = useState('1'); // '1' for Starter, '2' for Pro

  const handleSignUp = async () => {
    // Basic validation
    if (!username || !email || !password || !mobileNumber) {
      Alert.alert('Missing Fields', 'Please fill out all required fields.');
      return;
    }

    // --- UPDATED USER DATA OBJECT ---
    const userData = {
        username,
        email,
        password,
        mobile_number: mobileNumber,
        country_code: countryCode,
        country,
        referral_code: referralCode,
        user_type: userType,
        // Only include the tier if the user is a listener
        tier: userType === 'listener' ? tier : null,
    };

    console.log("Submitting:", userData); // For debugging
    const success = await signup(userData);
    if (success) {
        navigation.navigate('Auth');
    }
  };

  return (
    <ImageBackground source={backgroundImage} style={styles.background}>
      <View style={styles.overlay} />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <StatusBar barStyle="light-content" />
        <ScrollView contentContainerStyle={styles.scrollContainer}>
          <BlurView intensity={20} tint="dark" style={styles.formContainer}>
            <Text style={styles.formTitle}>Create an Account</Text>

            {/* --- EXISTING & NEW FORM FIELDS --- */}
            <Text style={styles.inputLabel}>Username</Text>
            <TextInput style={styles.input} value={username} onChangeText={setUsername} placeholder="e.g., musiclover123" placeholderTextColor="rgba(255, 255, 255, 0.4)" />

            <Text style={styles.inputLabel}>Email</Text>
            <TextInput style={styles.input} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" placeholder="you@example.com" placeholderTextColor="rgba(255, 255, 255, 0.4)" />

            <Text style={styles.inputLabel}>Password</Text>
            <TextInput style={styles.input} value={password} onChangeText={setPassword} secureTextEntry placeholder="********" placeholderTextColor="rgba(255, 255, 255, 0.4)" />
            
            <Text style={styles.inputLabel}>Mobile Number</Text>
            <View style={styles.phoneInputContainer}>
              <TextInput style={[styles.input, styles.countryCodeInput]} value={countryCode} onChangeText={setCountryCode} />
              <TextInput style={[styles.input, styles.phoneNumberInput]} value={mobileNumber} onChangeText={setMobileNumber} keyboardType="phone-pad" placeholder="8012345678" placeholderTextColor="rgba(255, 255, 255, 0.4)" />
            </View>

            <Text style={styles.inputLabel}>Referral Code (Optional)</Text>
            <TextInput style={styles.input} value={referralCode} onChangeText={setReferralCode} placeholder="Enter referral code" placeholderTextColor="rgba(255, 255, 255, 0.4)" />

            <Text style={styles.inputLabel}>Country</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={country}
                onValueChange={(itemValue) => setCountry(itemValue)}
                style={styles.picker}
                dropdownIconColor="#FFFFFF"
              >
                <Picker.Item label="Nigeria" value="Nigeria" />
                <Picker.Item label="United States" value="United States" />
                <Picker.Item label="United Kingdom" value="United Kingdom" />
                <Picker.Item label="Ghana" value="Ghana" />
                <Picker.Item label="South Africa" value="South Africa" />
              </Picker>
            </View>

            <Text style={styles.inputLabel}>I am a...</Text>
            <View style={styles.toggleContainer}>
              <TouchableOpacity style={[styles.toggleButton, userType === 'listener' && styles.toggleButtonActive]} onPress={() => setUserType('listener')}>
                <Text style={[styles.toggleButtonText, userType === 'listener' && styles.toggleButtonTextActive]}>Listener</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.toggleButton, userType === 'artist' && styles.toggleButtonActive]} onPress={() => setUserType('artist')}>
                <Text style={[styles.toggleButtonText, userType === 'artist' && styles.toggleButtonTextActive]}>Artist</Text>
              </TouchableOpacity>
            </View>
            
            {/* --- CONDITIONAL TIER SELECTION --- */}
            {userType === 'listener' && (
              <>
                <Text style={styles.inputLabel}>Subscription Tier</Text>
                <View style={styles.pickerContainer}>
                  <Picker
                    selectedValue={tier}
                    onValueChange={(itemValue) => setTier(itemValue)}
                    style={styles.picker}
                    dropdownIconColor="#FFFFFF"
                  >
                    <Picker.Item label="Starter (₦5,000)" value="1" />
                    <Picker.Item label="Pro (₦10,000)" value="2" />
                  </Picker>
                </View>
              </>
            )}

            <TouchableOpacity style={styles.button} onPress={handleSignUp}>
              <LinearGradient colors={['#3b82f6', '#6366f1']} style={styles.gradient}>
                <Text style={styles.buttonText}>Create Account</Text>
              </LinearGradient>
            </TouchableOpacity>

            <View style={styles.loginContainer}>
              <Text style={styles.loginText}>Already have an account? </Text>
              <TouchableOpacity onPress={() => navigation.navigate('Auth')}>
                <Text style={styles.loginLink}>Login</Text>
              </TouchableOpacity>
            </View>
          </BlurView>
        </ScrollView>
      </KeyboardAvoidingView>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  // --- EXISTING STYLES (some minor tweaks) ---
  background: { flex: 1 },
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(10, 20, 47, 0.7)' },
  container: { flex: 1 },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 20,
  },
  formContainer: {
    width: '100%',
    padding: 24,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    overflow: 'hidden',
    alignItems: 'center',
  },
  formTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 24,
  },
  inputLabel: {
    color: '#d1d5db',
    fontSize: 14,
    marginBottom: 8,
    alignSelf: 'flex-start',
    width: '100%',
  },
  input: {
    width: '100%',
    height: 50,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 10,
    paddingHorizontal: 16,
    color: '#FFFFFF',
    fontSize: 16,
    marginBottom: 16,
  },
  phoneInputContainer: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-between',
  },
  countryCodeInput: { width: '25%', textAlign: 'center' },
  phoneNumberInput: { width: '72%' },
  button: {
    width: '100%',
    height: 50,
    borderRadius: 10,
    marginTop: 20,
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 8,
  },
  gradient: { flex: 1, justifyContent: 'center', alignItems: 'center', borderRadius: 10 },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
  loginContainer: { flexDirection: 'row', marginTop: 20 },
  loginText: { color: '#d1d5db' },
  loginLink: { color: '#3b82f6', fontWeight: 'bold' },

  // --- NEW STYLES FOR PICKER & TOGGLE ---
  pickerContainer: {
    width: '100%',
    height: 50,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 10,
    justifyContent: 'center',
    marginBottom: 16,
  },
  picker: {
    color: '#FFFFFF',
  },
  toggleContainer: {
    flexDirection: 'row',
    width: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    marginBottom: 16,
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 8,
  },
  toggleButtonActive: {
    backgroundColor: '#3b82f6',
  },
  toggleButtonText: {
    color: '#9ca3af',
    fontWeight: '600',
  },
  toggleButtonTextActive: {
    color: '#FFFFFF',
  },
});

export default SignUpScreen;


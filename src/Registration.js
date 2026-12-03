import React, { useState, useEffect, useContext } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  Image,
  Alert,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import config from '../config';
import logo from '../assets/SGI-logo.png';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { AppContextScreen } from './useContextScr/AppContextScreen';
import { COLORS, RADIUS, SHADOWS } from './theme/appTheme';

export default function Registration({ navigation }) {
  const { seUsertLive, setMobileStore } = useContext(AppContextScreen);

  const [formData, setFormData] = useState({
    fullname: '',
    email: '',
    username: '',
    password: '',
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const getMobileNumber = async () => {
      try {
        const mobileNumber = await AsyncStorage.getItem('NewMobileNo');
        if (mobileNumber) {
          const parsedNumber = JSON.parse(mobileNumber);
          setFormData(prev => ({
            ...prev,
            username: parsedNumber,
            password: parsedNumber,
          }));
        } else {
          Alert.alert(
            'Error',
            'Could not find your mobile number. Please go back and try again.',
            [{ text: 'OK', onPress: () => navigation.goBack() }]
          );
        }
      } catch (error) {
        console.error('Failed to get mobile number from AsyncStorage', error);
      }
    };
    getMobileNumber();
  }, [navigation]);

  const validateForm = () => {
    const newErrors = {};
    if (!formData.fullname || !/^[A-Za-z\s]+$/.test(formData.fullname)) {
      newErrors.fullname = 'Please enter a valid full name.';
    }
    if (!formData.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address.';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const sendUserRegistration = async (name, email) => {
    try {
      const response = await fetch('https://neardials.in/api/app-user-inform/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email }),
      });
      await response.json();
    } catch (error) {
      console.error('Registration email API error:', error);
    }
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    try {
      const response = await axios.post(
        `${config.BASE_URL}/api/auth/local/register`,
        formData,
        { headers: { Authorization: `Bearer ${config.SearchToken}` } }
      );

      if (response.data?.user?.id) {
        const newUserId = response.data.user.id;
        await AsyncStorage.setItem('UserID', JSON.stringify(newUserId));
        await AsyncStorage.removeItem('NewMobileNo');
        setMobileStore(false);
        seUsertLive(true);

        sendUserRegistration(
          response.data?.user?.fullname,
          response.data?.user?.email
        );
        navigation.navigate('Business Dashboard');
        Alert.alert('Registration Successful!');
      } else {
        throw new Error('Registration succeeded but no user data was returned.');
      }
    } catch (error) {
      const errorMessage = error.response?.data?.error?.message;
      if (errorMessage && errorMessage.includes('already taken')) {
        Alert.alert(
          'Registration Failed',
          'This email or mobile number is already registered.'
        );
      } else {
        Alert.alert(
          'Registration Failed',
          'An unexpected error occurred. Please try again.'
        );
      }
      console.error('Registration error:', error.response?.data || error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.topActionBar}>
        <TouchableOpacity
          style={styles.resetButton}
          activeOpacity={0.8}
          onPress={() => navigation.navigate('Logout')}
        >
          <Ionicons name="refresh-outline" size={16} color={COLORS.navy} />
          <Text style={styles.resetButtonText}>Reset Form</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.card, SHADOWS.card]}>
          <Image source={logo} style={styles.logo} />
          <Text style={styles.headerText}>Create Business Account</Text>
          <Text style={styles.subHeaderText}>
            Complete your details to activate your NearDial profile
          </Text>

          <Text style={styles.inputLabel}>Verified Mobile Number</Text>
          <View style={styles.inputDisabled}>
            <Ionicons
              name="call-outline"
              size={18}
              color={COLORS.secondary}
              style={styles.inputIcon}
            />
            <Text style={styles.disabledText}>
              {formData.username || 'Loading...'}
            </Text>
          </View>

          <Text style={styles.inputLabel}>Full Name</Text>
          <TextInput
            style={[styles.input, errors.fullname && styles.inputError]}
            placeholder="Enter your full name"
            placeholderTextColor={COLORS.textMuted}
            value={formData.fullname}
            onChangeText={text => setFormData(prev => ({ ...prev, fullname: text }))}
            onBlur={validateForm}
          />
          {errors.fullname && (
            <Text style={styles.errorText}>{errors.fullname}</Text>
          )}

          <Text style={styles.inputLabel}>Email Address</Text>
          <TextInput
            style={[styles.input, errors.email && styles.inputError]}
            placeholder="Enter your email address"
            placeholderTextColor={COLORS.textMuted}
            value={formData.email}
            onChangeText={text => setFormData(prev => ({ ...prev, email: text }))}
            keyboardType="email-address"
            autoCapitalize="none"
            onBlur={validateForm}
          />
          {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}

          <TouchableOpacity
            style={[styles.submitButton, isLoading && styles.buttonDisabled]}
            onPress={handleSubmit}
            disabled={isLoading}
            activeOpacity={0.85}
          >
            {isLoading ? (
              <ActivityIndicator color={COLORS.white} />
            ) : (
              <Text style={styles.submitButtonText}>Create Account</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  topActionBar: {
    paddingHorizontal: 16,
    paddingTop: 10,
    alignItems: 'flex-end',
  },
  resetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primaryLight,
    borderWidth: 1,
    borderColor: '#FED7AA',
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: RADIUS.pill,
  },
  resetButtonText: {
    color: COLORS.navy,
    fontWeight: '700',
    fontSize: 12.5,
    marginLeft: 5,
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 16,
  },
  card: {
    width: '100%',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 22,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  logo: {
    width: 130,
    height: 70,
    resizeMode: 'contain',
    marginBottom: 8,
  },
  headerText: {
    fontSize: 21,
    fontWeight: '800',
    color: COLORS.navy,
    textAlign: 'center',
  },
  subHeaderText: {
    fontSize: 13,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 20,
  },
  inputLabel: {
    alignSelf: 'flex-start',
    color: COLORS.textSecondary,
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
    marginTop: 6,
  },
  input: {
    width: '100%',
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 15,
    color: COLORS.text,
  },
  inputError: {
    borderColor: COLORS.danger,
  },
  inputDisabled: {
    width: '100%',
    backgroundColor: COLORS.disabled,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  inputIcon: {
    marginRight: 8,
  },
  disabledText: {
    fontSize: 15,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  errorText: {
    color: COLORS.danger,
    alignSelf: 'flex-start',
    fontSize: 12,
    marginTop: 4,
    marginBottom: 4,
  },
  submitButton: {
    width: '100%',
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
  },
  buttonDisabled: {
    backgroundColor: COLORS.textMuted,
  },
  submitButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '700',
  },
});

import React, { useState, useContext } from 'react';
import {
  View,
  Text,
  Alert,
  ActivityIndicator,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { WebView } from 'react-native-webview';
import { Buffer } from 'buffer';
import config from '../config';
import { AppContextScreen } from './useContextScr/AppContextScreen';
import axios from 'axios';
import LottieView from 'lottie-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, RADIUS } from './theme/appTheme';

const URILink =
  'https://auth.phone.email/sign-in?countrycode=+91&phone_no=7066343644&redirect_url=&auth_type=4';

export default function Login({ navigation }) {
  const insets = useSafeAreaInsets();
  const { setUserProfile, seUsertLive, setMobileStore } =
    useContext(AppContextScreen);

  const [isWebViewLoading, setIsWebViewLoading] = useState(true);
  const [isVerifying, setIsVerifying] = useState(false);

  const handleGoBack = () => {
    setUserProfile(null);
    navigation.navigate('NearDial');
  };

  const base64UrlDecode = base64Url => {
    try {
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const decodedDataString = Buffer.from(base64, 'base64').toString('utf-8');
      return JSON.parse(decodedDataString);
    } catch (error) {
      console.error('JWT Decode Error:', error);
      return null;
    }
  };

  const userCheck = async phoneNumber => {
    try {
      const response = await axios.get(
        `${config?.BASE_URL}/api/users?filters[username][$eq]=${phoneNumber}`,
        { headers: { Authorization: `Bearer ${config?.SearchToken}` } }
      );

      const user = response.data?.[0];
      if (user) {
        if (user.confirmed === true) {
          await AsyncStorage.setItem('UserID', JSON.stringify(user.id));
          seUsertLive(true);
          navigation.navigate('Business Dashboard', { tab: 'Profile' });
        } else {
          Alert.alert(
            'Login Failed',
            'Your account is not active. Please contact support.'
          );
        }
      } else {
        await AsyncStorage.setItem('NewMobileNo', JSON.stringify(phoneNumber));
        setMobileStore(true);
        navigation.navigate('Registration');
      }
    } catch (error) {
      console.error('Error checking user:', error);
      Alert.alert(
        'Error',
        'An error occurred while trying to log you in. Please try again.'
      );
    } finally {
      setIsVerifying(false);
    }
  };

  const handleWebViewMessage = event => {
    setIsVerifying(true);
    const encodedJWT = event.nativeEvent.data;
    const payloadBase64Url = encodedJWT.split('.')[1];

    const decodedData = base64UrlDecode(payloadBase64Url);
    if (decodedData?.phone_no) {
      userCheck(decodedData.phone_no);
    } else {
      setIsVerifying(false);
      Alert.alert('Login Error', 'An invalid response was received from the server.');
    }
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top || StatusBar.currentHeight || 0 }]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={handleGoBack} activeOpacity={0.8}>
          <Ionicons name="arrow-back" size={18} color={COLORS.navy} />
          <Text style={styles.backButtonText}>Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Business Login</Text>
        <View style={styles.headerSpacer} />
      </View>

      <View style={styles.webviewWrapper}>
        <WebView
          source={{ uri: URILink }}
          onLoadStart={() => setIsWebViewLoading(true)}
          onLoadEnd={() => setIsWebViewLoading(false)}
          onMessage={handleWebViewMessage}
          style={{ opacity: isWebViewLoading ? 0 : 1 }}
        />

        {isWebViewLoading && (
          <View style={styles.loadingContainer}>
            <LottieView
              source={require('../assets/searchgetindia-animation.json')}
              autoPlay
              loop
              style={styles.lottie}
            />
            <Text style={styles.loadingText}>Connecting to Secure Login...</Text>
          </View>
        )}

        {isVerifying && (
          <View style={styles.verifyingContainer}>
            <ActivityIndicator size="large" color={COLORS.white} />
            <Text style={styles.verifyingText}>Verifying Your Details...</Text>
          </View>
        )}
      </View>

      <View style={[styles.tipContainer, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <Ionicons name="information-circle-outline" size={18} color={COLORS.primary} />
        <Text style={styles.tipText}>
          For business owners: sign in with your mobile number to manage your listing.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },
  header: {
    backgroundColor: COLORS.surface,
    paddingVertical: 10,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  backButtonText: {
    color: COLORS.navy,
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 5,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.navy,
  },
  headerSpacer: {
    width: 66,
  },
  webviewWrapper: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },
  loadingContainer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  lottie: {
    width: 180,
    height: 180,
  },
  loadingText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 8,
    fontWeight: '500',
  },
  verifyingContainer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(15, 23, 42, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 20,
  },
  verifyingText: {
    color: COLORS.white,
    fontSize: 15,
    marginTop: 14,
    fontWeight: '700',
  },
  tipContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 10,
    backgroundColor: COLORS.primaryLight,
    borderTopWidth: 1,
    borderTopColor: '#FED7AA',
  },
  tipText: {
    flex: 1,
    color: COLORS.textSecondary,
    fontSize: 12.5,
    marginLeft: 8,
    lineHeight: 18,
  },
});

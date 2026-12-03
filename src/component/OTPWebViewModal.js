import React, { useEffect, useState, useContext } from 'react';
import {
  View,
  Modal,
  Text,
  ScrollView,
  TextInput,
  Alert,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { WebView } from 'react-native-webview';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Buffer } from 'buffer';
import config from '../config';
import { AppContextScreen } from './useContextScr/AppContextScreen';



const OTPWebViewModal = ({ visible, onClose }) => {
  const { setCallUser } = useContext(AppContextScreen);

  const [otpURL, setOtpURL] = useState(null);
  const [showWebView, setShowWebView] = useState(true);
  const [isVerifying, setIsVerifying] = useState(false);

  const [verifiedPhone, setVerifiedPhone] = useState('');
  const [formAvailable, setFormAvailable] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '' });
  const [submitting, setSubmitting] = useState(false);

  /* ---------------- INIT OTP URL ---------------- */
  useEffect(() => {
    if (visible) {
      setShowWebView(true);
      setFormAvailable(false);
      setVerifiedPhone('');

      setOtpURL(
        'https://auth.phone.email/sign-in?countrycode=+91&phone_no=7066343644&auth_type=4'
      );
    }
  }, [visible]);

  /* ---------------- SAVE USER ---------------- */
  const saveUser = async (userData) => {
    await AsyncStorage.setItem('CALL_USER', JSON.stringify(userData));
    setCallUser(userData);
  };

  /* ---------------- JWT DECODE ---------------- */
  const base64UrlDecode = (base64Url) => {
    try {
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      return JSON.parse(Buffer.from(base64, 'base64').toString('utf-8'));
    } catch {
      return null;
    }
  };

  /* ---------------- OTP RESPONSE ---------------- */
  const handleMessage = (event) => {
    setIsVerifying(true);

    try {
      const token = event.nativeEvent.data;
      const payload = token.split('.')[1];
      const decoded = base64UrlDecode(payload);

      if (decoded?.phone_no) {
        const phone = String(decoded.phone_no);
        setVerifiedPhone(phone);
        setShowWebView(false);
        checkMobileNumberExists(phone);
      } else {
        Alert.alert('OTP Error', 'Invalid OTP');
      }
    } catch {
      Alert.alert('OTP Error', 'Something went wrong');
    } finally {
      setIsVerifying(false);
    }
  };

  /* ---------------- CHECK MOBILE ---------------- */
  const checkMobileNumberExists = async (mobile) => {
    try {
      const response = await fetch(
        `${config.BASE_URL}/api/user-call-infos?filters[call_user_number][$eq]=${mobile}`,
        {
          headers: {
            Authorization: `Bearer ${config.SearchToken}`,
          },
        }
      );

      const result = await response.json();

      if (result?.data?.length > 0) {
        const user = result.data[0];

        const userData = {
          id: user.id,
          name: user.attributes.call_user_name,
          phone: user.attributes.call_user_number,
          email: user.attributes.call_user_email,
        };

        await saveUser(userData);
        onClose();
      } else {
        setFormAvailable(true);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to verify number');
    }
  };

  /* ---------------- SUBMIT NEW USER ---------------- */
  const handleSubmit = async () => {
    if (!formData.name || !formData.email) {
      Alert.alert('Validation', 'Please fill all fields');
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        data: {
          call_user_name: formData.name,
          call_user_number: verifiedPhone,
          call_user_email: formData.email,
        },
      };

      const response = await fetch(
        `${config.BASE_URL}/api/user-call-infos`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${config.SearchToken}`,
          },
          body: JSON.stringify(payload),
        }
      );

      const result = await response.json();

      const createdUser = {
        id: result.data.id,
        name: result.data.attributes.call_user_name,
        phone: result.data.attributes.call_user_number,
        email: result.data.attributes.call_user_email,
      };

      await saveUser(createdUser);
      onClose();
    } catch {
      Alert.alert('Error', 'Failed to create user');
    } finally {
      setSubmitting(false);
    }
  };

  /* ---------------- WEBVIEW JS ---------------- */
  const injectedJS = `
    (function() {
      document.querySelectorAll('h6, p').forEach(el => el.style.display = 'none');
      const btn = document.getElementById('btn_ph_login');
      if (btn) btn.textContent = 'Send';
    })();
    true;
  `;

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.modalBox}>
          <ScrollView>

            <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
              <Text style={styles.closeText}>✕</Text>
            </TouchableOpacity>

            {showWebView && otpURL && (
              <WebView
                source={{ uri: otpURL }}
                onMessage={handleMessage}
                injectedJavaScript={injectedJS}
                style={{ height: 400 }}
              />
            )}

            {isVerifying && <ActivityIndicator />}

            {formAvailable && (
              <View>
                <Text style={styles.label}>Mobile</Text>
                <TextInput style={styles.input} value={verifiedPhone} editable={false} />

                <Text style={styles.label}>Name</Text>
                <TextInput
                  style={styles.input}
                  value={formData.name}
                  onChangeText={(t) => setFormData({ ...formData, name: t })}
                />

                <Text style={styles.label}>Email</Text>
                <TextInput
                  style={styles.input}
                  value={formData.email}
                  onChangeText={(t) => setFormData({ ...formData, email: t })}
                />

                <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit}>
                  {submitting ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={styles.submitText}>Submit</Text>
                  )}
                </TouchableOpacity>
              </View>
            )}

          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

export default OTPWebViewModal;

/* ---------------- STYLES ---------------- */
const styles = StyleSheet.create({
  
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
  },
  modalBox: {
    backgroundColor: '#fff',
    margin: 20,
    borderRadius: 12,
    padding: 20,
    maxHeight: '90%',
  },
  closeBtn: {
    alignSelf: 'flex-end',
  },
  closeText: {
    fontSize: 18,
    fontWeight: '700',
  },
  label: {
    marginTop: 12,
    fontWeight: '600',
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    marginTop: 6,
  },
  submitBtn: {
    marginTop: 24,
    height: 50,
    backgroundColor: '#F59E0B',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  submitText: {
    color: '#fff',
    fontWeight: '700',
  },
});

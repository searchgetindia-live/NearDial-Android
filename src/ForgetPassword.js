import {
  View,
  Text,
  TextInput,
  Button,
  ScrollView,
  Image,
  Alert,
  StyleSheet,
} from 'react-native';
import React, { useState } from 'react';
import { useRoute } from '@react-navigation/native';
import config from '../config';
import logo from '../assets/SGI-logo.png';
import LottieView from 'lottie-react-native';



export default function ForgetPassword({ navigation }) {
  const [email, setEmail] = useState('');
  const [useTextMsg, setTextMsg] = useState();
  const [isLoading, setIsLoading] = useState(false);

  const handleResetPassword = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`${config.BASE_URL}/api/auth/forgot-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${config.SearchToken}`,
        },
        body: JSON.stringify({ email }),
      });
      setIsLoading(false);

      if (response.ok) {
        setTextMsg(true);
      } else {
        Alert.alert('STATUS', 'Data Not Valid');
      }
    } catch (error) {
      setIsLoading(false);
      Alert.alert('Error', 'Something went wrong.');
    }
  };

  const handlLogin = () => {
    navigation.navigate('Login');
  };

  return (
    <>
      <View style={styles.topBack}>
        <Text onPress={handlLogin} style={styles.loginText}>
          <Text style={styles.loginInnerText}> LOGIN </Text>
        </Text>
      </View>

      <View style={styles.container}>
        {/* Top Decorative Circle */}
        <View style={styles.topCircle} />

        {/* Form Container */}
        <View style={styles.formWrapper}>
          <View style={styles.logoContainer}>
            <Image source={logo} style={styles.logo} />
          </View>

          <Text style={styles.heading}>Forget Password</Text>

          <TextInput
            style={styles.input}
            placeholderTextColor="#000"
            placeholder="Enter gmail id"
            value={email}
            onChangeText={(text) => setEmail(text)}
          />

          <Button title="Submit" onPress={handleResetPassword} color="#f38c45" />
        </View>

        {/* Messages */}
        {useTextMsg && (
          <>
            <Text style={styles.successMessage}>
              Your Password Link Send On Your Email Id
            </Text>
            <Text style={styles.successMessage}>
              आपका पासवर्ड लिंक आपकी इमेल आयडी पर भेज दिया हैं .
            </Text>
          </>
        )}

        {/* Loading Animation */}
        {isLoading && (
          <View style={styles.loader}>
              <LottieView
                      source={require('../assets/searchgetindia-animation.json')}
                      autoPlay
                      loop
                      style={{ width: 200, height: 200 }}
                    />
          </View>
        )}
      </View>

      {/* Bottom Decorative Circle */}
      <View style={styles.bottomCircle} />
    </>
  );
}



const styles = StyleSheet.create({
  topBack: {
    backgroundColor: '#fff',
    paddingTop: 16,
    paddingLeft: 20,
  },
  loginText: {
    color: '#000',
  },
  loginInnerText: {
    fontSize: 14,
  },
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  formWrapper: {
    width: '100%',
    maxWidth: 400,
    padding: 16,
  },
  logoContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  logo: {
    height: 70,
    width: 120,
    resizeMode: 'contain',
  },
  heading: {
    color: '#000',
    fontSize: 16,
    marginBottom: 12,
  },
  input: {
    width: '100%',
    backgroundColor: '#fff',
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 6,
    height: 40,
    paddingHorizontal: 12,
    marginBottom: 16,
    color: '#000',
  },
  successMessage: {
    fontSize: 14,
    color: '#000',
    marginTop: 8,
    textAlign: 'center',
  },
  loader: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
  },
  topCircle: {
    backgroundColor: '#eeb859',
    borderRadius: 100,
    height: 100,
    width: 100,
    position: 'absolute',
    top: -50,
    right: -40,
  },
  bottomCircle: {
    backgroundColor: '#1e8742',
    borderRadius: 100,
    height: 100,
    width: 100,
    position: 'absolute',
    bottom: -50,
    left: -40,
  },
});

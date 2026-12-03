import React, { useEffect } from 'react';
import { View, Text, Image, Alert, StyleSheet, StatusBar } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import RNRestart from 'react-native-restart';
import LottieView from 'lottie-react-native';

import logo from '../assets/SGI-logo.png';
import { COLORS } from './theme/appTheme';

export default function Splash() {
  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      if (state.isConnected === false) {
        Alert.alert('NO Internet!', 'Please reconnect', [
          {
            text: 'Reload App',
            onPress: () => RNRestart.restart(),
          },
        ]);
      }
    });

    return () => unsubscribe();
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />
      <View style={styles.centerContent}>
        <Image source={logo} style={styles.logo} resizeMode="contain" />
        {/* <Text style={styles.brandName}>NearDial</Text> */}
        <Text style={styles.tagline}>Your nearby services, just a dial away</Text>
      </View>

      <View style={styles.animationContainer}>
        <LottieView
          source={require('../assets/searchgetindia-animation.json')}
          autoPlay
          loop
          style={styles.lottie}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
    justifyContent: 'space-between',
    paddingVertical: 48,
    paddingHorizontal: 24,
  },
  centerContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    height: 140,
    width: 190,
  },
  brandName: {
    marginTop: 14,
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.navy,
    letterSpacing: 0.4,
  },
  tagline: {
    marginTop: 6,
    fontSize: 14,
    color: COLORS.textMuted,
    textAlign: 'center',
  },
  animationContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  lottie: {
    height: 150,
    width: 150,
  },
});

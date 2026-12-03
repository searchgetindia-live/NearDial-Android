import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  Alert,
} from 'react-native';
import RNRestart from 'react-native-restart';
import NetInfo from '@react-native-community/netinfo';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { COLORS, RADIUS, SHADOWS } from './theme/appTheme';

export default function Maintenance() {
  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      if (state.isConnected === false) {
        Alert.alert('NO Internet!', 'Please reconnect', [
          { text: 'Reload App', onPress: () => RNRestart.restart() },
        ]);
      }
    });

    return () => unsubscribe();
  }, []);

  const handleRestart = () => {
    if (Platform.OS === 'android') {
      RNRestart.restart();
    } else {
      global.location?.reload?.();
    }
  };

  return (
    <View style={styles.container}>
      <View style={[styles.card, SHADOWS.card]}>
        <View style={styles.iconCircle}>
          <Ionicons name="construct-outline" size={44} color={COLORS.primary} />
        </View>
        <Text style={styles.title}>Scheduled Maintenance</Text>
        <Text style={styles.message}>
          We are improving your NearDial experience. The app is currently under
          maintenance—please check back shortly.
        </Text>
        <TouchableOpacity
          style={styles.button}
          onPress={handleRestart}
          activeOpacity={0.85}
        >
          <Ionicons name="refresh" size={18} color={COLORS.white} />
          <Text style={styles.buttonText}>Restart App</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    padding: 20,
  },
  card: {
    width: '100%',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  iconCircle: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: COLORS.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 18,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 10,
    textAlign: 'center',
  },
  message: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 28,
    paddingVertical: 12,
    borderRadius: RADIUS.pill,
  },
  buttonText: {
    color: COLORS.white,
    fontWeight: '700',
    fontSize: 15,
    marginLeft: 8,
  },
});

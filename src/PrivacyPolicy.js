import React, { useState, useEffect, useCallback } from 'react';
import {
  Text,
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import LottieView from 'lottie-react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import config from '../config';
import { COLORS, RADIUS, SHADOWS } from './theme/appTheme';

export default function PrivacyPolicy() {
  const [policyData, setPolicyData] = useState([]);
  const [isLoaded, setIsLoaded] = useState(true);
  const [hasError, setHasError] = useState(false);

  const getData = useCallback(async () => {
    setIsLoaded(true);
    setHasError(false);
    try {
      const response = await fetch(`${config.LOCATION_URL}/api/privacy-policy-lists`, {
        headers: { Authorization: `Bearer ${config.Universal}` },
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const json = await response.json();
      setPolicyData(Array.isArray(json?.data) ? json.data : []);
    } catch (error) {
      console.error('Privacy policy fetch error:', error);
      setHasError(true);
    } finally {
      setIsLoaded(false);
    }
  }, []);

  useEffect(() => {
    getData();
  }, [getData]);

  if (isLoaded) {
    return (
      <View style={styles.centerContainer}>
        <LottieView
          source={require('../assets/searchgetindia-animation.json')}
          autoPlay
          loop
          style={styles.lottie}
        />
        <Text style={styles.statusText}>Loading Privacy Policy...</Text>
      </View>
    );
  }

  if (hasError || policyData.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <Ionicons name="shield-checkmark-outline" size={52} color={COLORS.textMuted} />
        <Text style={styles.emptyText}>
          {hasError ? 'Unable to load Privacy Policy.' : 'No policy details available.'}
        </Text>
        <TouchableOpacity style={styles.retryButton} onPress={getData} activeOpacity={0.85}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.heroBanner}>
        <Ionicons name="shield-checkmark-outline" size={26} color={COLORS.primary} />
        <View style={styles.heroTextWrap}>
          <Text style={styles.heroTitle}>Privacy Policy</Text>
          <Text style={styles.heroSubtitle}>Your privacy and data protection matter to us</Text>
        </View>
      </View>

      {policyData.map((item, index) => (
        <View key={item?.id || index} style={[styles.card, SHADOWS.card]}>
          {item?.attributes?.titles ? (
            <Text style={styles.titleText}>{item.attributes.titles}</Text>
          ) : null}
          {item?.attributes?.description ? (
            <Text style={styles.descriptionText}>{item.attributes.description}</Text>
          ) : null}
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  centerContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  lottie: {
    width: 180,
    height: 180,
  },
  statusText: {
    marginTop: 8,
    fontSize: 14,
    color: COLORS.textMuted,
  },
  emptyText: {
    marginTop: 12,
    fontSize: 15,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 16,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: RADIUS.pill,
  },
  retryText: {
    color: COLORS.white,
    fontWeight: '700',
    fontSize: 14,
  },
  heroBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.navy,
    borderRadius: RADIUS.lg,
    padding: 16,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.primary,
  },
  heroTextWrap: {
    marginLeft: 12,
    flex: 1,
  },
  heroTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.white,
  },
  heroSubtitle: {
    fontSize: 12,
    color: '#CBD5E1',
    marginTop: 2,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  titleText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.navy,
    marginBottom: 8,
  },
  descriptionText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 22,
  },
});

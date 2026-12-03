import React, { useState, useEffect, useCallback } from 'react';
import {
  Text,
  View,
  Image,
  TouchableOpacity,
  Linking,
  ScrollView,
  StyleSheet,
  Alert,
} from 'react-native';
import LottieView from 'lottie-react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import config from '../config';
import VideoIcon from '../assets/video-icon.png';
import { COLORS, RADIUS, SHADOWS } from './theme/appTheme';

export default function HowToWork() {
  const [videos, setVideos] = useState([]);
  const [isLoaded, setIsLoaded] = useState(true);
  const [hasError, setHasError] = useState(false);

  const getData = useCallback(async () => {
    setIsLoaded(true);
    setHasError(false);
    try {
      const response = await fetch(`${config.LOCATION_URL}/api/video-links`, {
        headers: { Authorization: `Bearer ${config.Universal}` },
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const json = await response.json();
      setVideos(Array.isArray(json?.data) ? json.data : []);
    } catch (error) {
      console.error('Video links fetch error:', error);
      setHasError(true);
    } finally {
      setIsLoaded(false);
    }
  }, []);

  useEffect(() => {
    getData();
  }, [getData]);

  const handleOpenVideo = async url => {
    if (!url) {
      Alert.alert('Unavailable', 'Video link is not available.');
      return;
    }
    try {
      await Linking.openURL(url);
    } catch (error) {
      Alert.alert('Error', 'Unable to open video link.');
    }
  };

  if (isLoaded) {
    return (
      <View style={styles.centerContainer}>
        <LottieView
          source={require('../assets/searchgetindia-animation.json')}
          autoPlay
          loop
          style={styles.lottie}
        />
        <Text style={styles.statusText}>Loading tutorials...</Text>
      </View>
    );
  }

  if (hasError || videos.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <Ionicons name="videocam-outline" size={52} color={COLORS.textMuted} />
        <Text style={styles.emptyText}>
          {hasError ? 'Unable to load video guides.' : 'No tutorials available right now.'}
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
      <View style={styles.headerCard}>
        <Ionicons name="play-circle-outline" size={26} color={COLORS.primary} />
        <View style={styles.headerTextWrap}>
          <Text style={styles.headerTitle}>Video Tutorials</Text>
          <Text style={styles.headerSubtitle}>
            Step-by-step guides in English & Hindi
          </Text>
        </View>
      </View>

      {videos.map((item, index) => (
        <TouchableOpacity
          key={item?.id || index}
          style={[styles.card, SHADOWS.card]}
          activeOpacity={0.85}
          onPress={() => handleOpenVideo(item?.attributes?.VideoLink)}
        >
          <View style={styles.indexBadge}>
            <Text style={styles.indexText}>{index + 1}</Text>
          </View>

          <View style={styles.textContainer}>
            {item?.attributes?.EnglishTitle ? (
              <Text style={styles.englishTitle}>{item.attributes.EnglishTitle}</Text>
            ) : null}
            {item?.attributes?.HindiTitle ? (
              <Text style={styles.hindiTitle}>{item.attributes.HindiTitle}</Text>
            ) : null}
          </View>

          <View style={styles.iconContainer}>
            <Image source={VideoIcon} style={styles.icon} />
          </View>
        </TouchableOpacity>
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
  headerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.navy,
    borderRadius: RADIUS.lg,
    padding: 16,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.primary,
  },
  headerTextWrap: {
    marginLeft: 12,
    flex: 1,
  },
  headerTitle: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: '800',
  },
  headerSubtitle: {
    color: '#CBD5E1',
    fontSize: 12,
    marginTop: 2,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    marginBottom: 12,
    borderRadius: RADIUS.lg,
    padding: 14,
  },
  indexBadge: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  indexText: {
    color: COLORS.primaryDark,
    fontWeight: '800',
    fontSize: 13,
  },
  textContainer: {
    flex: 1,
    marginRight: 10,
  },
  englishTitle: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 20,
  },
  hindiTitle: {
    color: COLORS.textSecondary,
    fontSize: 13,
    marginTop: 4,
    lineHeight: 19,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    height: 26,
    width: 26,
    resizeMode: 'contain',
  },
});

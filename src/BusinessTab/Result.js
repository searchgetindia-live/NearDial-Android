import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  Image,
  Alert,
  Dimensions,
  TouchableOpacity,
  Linking,
} from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { BannerAd, BannerAdSize } from 'react-native-google-mobile-ads';

import config from '../../config';
import { COLORS, RADIUS, SHADOWS } from '../theme/appTheme';

const { width } = Dimensions.get('window');

function InfoRow({ icon, text, half }) {
  if (!text) {
    return null;
  }
  return (
    <View style={[styles.infoRow, half && styles.infoRowHalf]}>
      <Ionicons name={icon} size={18} color={COLORS.secondary} />
      <Text style={styles.infoText}>{text}</Text>
    </View>
  );
}

function GalleryImage({ url }) {
  if (!url) {
    return null;
  }
  return (
    <Image
      source={{ uri: `${config.BASE_URL}${url}` }}
      style={styles.galleryImage}
    />
  );
}

const ResultTab = () => {
  const [userId, setUserId] = useState(null);
  const [result, setResult] = useState(null);

  const adUnitId = 'ca-app-pub-1131325838607904/5410127746';

  useEffect(() => {
    const loadUserId = async () => {
      try {
        const storedId = await AsyncStorage.getItem('UserID');
        if (storedId) {
          setUserId(JSON.parse(storedId));
        }
      } catch (e) {
        Alert.alert('Error', 'User not found');
      }
    };
    loadUserId();
  }, []);

  useEffect(() => {
    if (!userId) {
      return;
    }

    const fetchResult = async () => {
      try {
        const response = await axios.get(
          `${config.BASE_URL}/api/users/${userId}?populate=deep`,
          {
            headers: {
              Authorization: `Bearer ${config.SearchToken}`,
            },
          }
        );
        setResult(response.data);
      } catch (error) {
        Alert.alert('Error', 'Failed to load data');
      }
    };

    fetchResult();
  }, [userId]);

  const handleCallPress = () => {
    if (result?.username) {
      Linking.openURL(`tel:${result.username}`);
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* HEADER */}
      <View style={styles.headerContainer}>
        {result?.profileimgURL ? (
          <Image
            style={styles.profileImage}
            source={{ uri: `${config.BASE_URL}${result.profileimgURL}` }}
          />
        ) : (
          <View style={[styles.profileImage, styles.placeholderProfile]}>
            <Text style={styles.placeholderText}>
              {result?.fullname?.charAt(0)?.toUpperCase() || 'U'}
            </Text>
          </View>
        )}
        <Text style={styles.userName}>{result?.fullname || 'Business User'}</Text>

        <View style={styles.callButtonContainer}>
          <TouchableOpacity
            style={styles.callButton}
            activeOpacity={0.85}
            onPress={handleCallPress}
          >
            <Ionicons name="call" size={18} color={COLORS.white} />
            <Text style={styles.callButtonText}>Call Now</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* CONTACT & LOCATION */}
      <View style={[styles.card, SHADOWS.card]}>
        <Text style={styles.cardTitle}>Contact & Location</Text>

        <InfoRow
          icon="briefcase-outline"
          text={result?.area_business?.clientServiceName}
        />

        <View style={styles.infoRowContainer}>
          <InfoRow icon="map-outline" text={result?.area_business?.STATE_NAME} half />
          <InfoRow icon="map-outline" text={result?.area_business?.DISTRICT_NAME} half />
          <InfoRow
            icon="business-outline"
            text={result?.area_business?.SUB_DISTRICT_NAME}
            half
          />
          <InfoRow icon="location-outline" text={result?.area_business?.Area_Name} half />
        </View>
      </View>

      {/* ABOUT */}
      {result?.Description ? (
        <View style={[styles.card, SHADOWS.card]}>
          <Text style={styles.cardTitle}>About</Text>
          <Text style={styles.descriptionText}>{result.Description}</Text>
        </View>
      ) : null}

      {/* GALLERY */}
      {(result?.area_business?.BusinessImgoneURL ||
        result?.area_business?.BusinessImgtwoURL) && (
        <View style={[styles.card, SHADOWS.card]}>
          <Text style={styles.cardTitle}>Business Gallery</Text>
          <View style={styles.galleryContainer}>
            <GalleryImage url={result?.area_business?.BusinessImgoneURL} />
            <GalleryImage url={result?.area_business?.BusinessImgtwoURL} />
          </View>
        </View>
      )}

      {/* BANNER AD */}
      <View style={styles.bannerContainer}>
        <BannerAd
          unitId={adUnitId}
          size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
        />
      </View>
    </ScrollView>
  );
};

export default ResultTab;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  headerContainer: {
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    paddingVertical: 22,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    marginBottom: 12,
  },
  profileImage: {
    width: 112,
    height: 112,
    borderRadius: 56,
    borderWidth: 3,
    borderColor: COLORS.primary,
    marginBottom: 10,
  },
  placeholderProfile: {
    backgroundColor: COLORS.navy,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    color: COLORS.white,
    fontSize: 38,
    fontWeight: 'bold',
  },
  userName: {
    fontSize: 21,
    fontWeight: '800',
    color: COLORS.navy,
  },
  callButtonContainer: {
    width: '100%',
    paddingHorizontal: 20,
    marginTop: 14,
  },
  callButton: {
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: RADIUS.pill,
  },
  callButtonText: {
    color: COLORS.white,
    fontWeight: '700',
    fontSize: 15,
    marginLeft: 8,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    marginHorizontal: 14,
    marginBottom: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.navy,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingBottom: 8,
    marginBottom: 10,
  },
  descriptionText: {
    color: COLORS.textSecondary,
    fontSize: 14,
    lineHeight: 22,
  },
  infoRowContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 7,
  },
  infoRowHalf: {
    width: '50%',
    paddingRight: 6,
  },
  infoText: {
    color: COLORS.text,
    fontSize: 14,
    marginLeft: 8,
    flexShrink: 1,
    fontWeight: '500',
  },
  galleryContainer: {
    flexDirection: 'row',
    gap: 10,
  },
  galleryImage: {
    width: width / 2 - 36,
    height: width / 2 - 36,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.disabled,
  },
  bannerContainer: {
    alignSelf: 'center',
    backgroundColor: COLORS.surface,
    width: '100%',
    minHeight: 65,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 4,
    marginBottom: 12,
  },
});

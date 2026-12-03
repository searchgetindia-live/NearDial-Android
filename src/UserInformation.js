import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  Image,
  Linking,
  ScrollView,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Dimensions,
  Alert,
} from 'react-native';

import config from '../config';
import userProfilePlaceholder from '../assets/userProfile.png';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {
  BannerAd,
  BannerAdSize,
  InterstitialAd,
  AdEventType,
} from 'react-native-google-mobile-ads';
import { COLORS, RADIUS, SHADOWS } from './theme/appTheme';

const { width } = Dimensions.get('window');

const bannerAdUnitId = 'ca-app-pub-1131325838607904/5410127746';
const interstitialAdUnitId = 'ca-app-pub-1131325838607904/7614931675';

const interstitial = InterstitialAd.createForAdRequest(interstitialAdUnitId, {
  requestNonPersonalizedAdsOnly: true,
});

function InfoRow({ icon, text, isHalfWidth = false }) {
  if (!text) {
    return null;
  }
  return (
    <View style={[styles.infoRow, isHalfWidth && styles.infoRowHalf]}>
      <Ionicons name={icon} size={18} color={COLORS.secondary} />
      <Text style={styles.infoText}>{text}</Text>
    </View>
  );
}

export default function UserInformation({ route }) {
  const adShownRef = useRef(false);

  const { item } = route.params;
  const user = item?.attributes?.user?.data?.attributes;
  const business = item?.attributes;

  const [modalVisible, setModalVisible] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);

  /* ---------- INTERSTITIAL AD LOGIC (LIMITED TO 1 TIME) ---------- */
  useEffect(() => {
    let timer;

    const unsubscribeLoaded = interstitial.addAdEventListener(
      AdEventType.LOADED,
      () => {
        if (!adShownRef.current) {
          timer = setTimeout(() => {
            try {
              interstitial.show();
              adShownRef.current = true;
            } catch (e) {
              console.log('Interstitial show error:', e);
            }
          }, 2000);
        }
      }
    );

    const unsubscribeClosed = interstitial.addAdEventListener(
      AdEventType.CLOSED,
      () => {
        interstitial.load();
      }
    );

    interstitial.load();

    return () => {
      unsubscribeLoaded();
      unsubscribeClosed();
      if (timer) {
        clearTimeout(timer);
      }
    };
  }, []);

  const handleCallPress = async () => {
    const phone = String(user?.username || '').trim();
    if (!phone) {
      Alert.alert('Unavailable', 'Phone number is not available.');
      return;
    }
    try {
      await Linking.openURL(`tel:${phone}`);
    } catch (error) {
      Alert.alert('Call Error', 'Unable to open phone dialer.');
    }
  };

  return (
    <>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* HEADER */}
        <View style={styles.headerContainer}>
          <View style={styles.headerAccentStrip} />
          <Image
            style={styles.profileImage}
            source={
              user?.profileimgURL
                ? { uri: `${config.BASE_URL}${user.profileimgURL}` }
                : userProfilePlaceholder
            }
          />
          <Text style={styles.userName}>{user?.fullname || 'Business User'}</Text>
          <Text style={styles.rating}>⭐⭐⭐☆☆</Text>
          {user?.Status === true && (
            <View style={styles.verifiedBadge}>
              <Ionicons name="shield-checkmark" size={14} color={COLORS.white} />
              <Text style={styles.verifiedText}>Verified</Text>
            </View>
          )}

          {/* DIRECT CALL BUTTON */}
          <View style={styles.callButtonContainer}>
            <TouchableOpacity
              style={[styles.actionBtn, styles.callBtn]}
              activeOpacity={0.85}
              onPress={handleCallPress}
            >
              <Ionicons name="call" size={18} color={COLORS.white} />
              <Text style={styles.actionBtnText}>Call Now</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* CONTACT & LOCATION */}
        <View style={[styles.card, SHADOWS.card]}>
          <Text style={styles.cardTitle}>Contact & Location</Text>
          <InfoRow icon="briefcase-outline" text={business?.clientServiceName} />
          <View style={styles.infoRowContainer}>
            <InfoRow icon="map-outline" text={business?.STATE_NAME} isHalfWidth />
            <InfoRow icon="map-outline" text={business?.DISTRICT_NAME} isHalfWidth />
            <InfoRow
              icon="business-outline"
              text={business?.SUB_DISTRICT_NAME}
              isHalfWidth
            />
            <InfoRow icon="location-outline" text={business?.Area_Name} isHalfWidth />
          </View>
        </View>

        {user?.Description ? (
          <View style={[styles.card, SHADOWS.card]}>
            <Text style={styles.cardTitle}>About</Text>
            <Text style={styles.descriptionText}>{user.Description}</Text>
          </View>
        ) : null}

        {(business?.BusinessImgoneURL || business?.BusinessImgtwoURL) && (
          <View style={[styles.card, SHADOWS.card]}>
            <Text style={styles.cardTitle}>Business Gallery</Text>
            <View style={styles.galleryContainer}>
              {business.BusinessImgoneURL && (
                <TouchableOpacity
                  onPress={() => {
                    setSelectedImage(`${config.BASE_URL}${business.BusinessImgoneURL}`);
                    setModalVisible(true);
                  }}
                >
                  <Image
                    style={styles.galleryImage}
                    source={{ uri: `${config.BASE_URL}${business.BusinessImgoneURL}` }}
                  />
                </TouchableOpacity>
              )}
              {business.BusinessImgtwoURL && (
                <TouchableOpacity
                  onPress={() => {
                    setSelectedImage(`${config.BASE_URL}${business.BusinessImgtwoURL}`);
                    setModalVisible(true);
                  }}
                >
                  <Image
                    style={styles.galleryImage}
                    source={{ uri: `${config.BASE_URL}${business.BusinessImgtwoURL}` }}
                  />
                </TouchableOpacity>
              )}
            </View>
          </View>
        )}

        {/* BANNER AD */}
        <View style={styles.bannerAdWrap}>
          <BannerAd
            unitId={bannerAdUnitId}
            size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
            requestOptions={{ requestNonPersonalizedAdsOnly: true }}
          />
        </View>
      </ScrollView>

      {/* IMAGE PREVIEW MODAL */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalBackground}>
          <Image style={styles.fullscreenImage} source={{ uri: selectedImage }} />
          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => setModalVisible(false)}
          >
            <Ionicons name="close" size={30} color={COLORS.white} />
          </TouchableOpacity>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  headerContainer: {
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    paddingBottom: 18,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    marginBottom: 12,
  },
  headerAccentStrip: {
    width: '100%',
    height: 4,
    backgroundColor: COLORS.primary,
    marginBottom: 20,
  },
  profileImage: {
    width: 114,
    height: 114,
    borderRadius: 57,
    borderWidth: 3,
    borderColor: COLORS.primary,
    marginBottom: 10,
    backgroundColor: COLORS.disabled,
  },
  userName: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.navy,
    textAlign: 'center',
    paddingHorizontal: 16,
  },
  rating: {
    marginTop: 4,
    fontSize: 13,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.secondary,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
    marginTop: 6,
  },
  verifiedText: {
    color: COLORS.white,
    fontSize: 12,
    marginLeft: 6,
    fontWeight: '700',
  },
  callButtonContainer: {
    width: '100%',
    paddingHorizontal: 24,
    marginTop: 16,
  },
  actionBtn: {
    width: '100%',
    height: 48,
    borderRadius: RADIUS.pill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
  },
  callBtn: {
    backgroundColor: COLORS.primary,
  },
  actionBtnText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '700',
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
    marginBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingBottom: 8,
  },
  descriptionText: {
    fontSize: 14,
    color: COLORS.textSecondary,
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
    fontSize: 14,
    color: COLORS.text,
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
  bannerAdWrap: {
    alignSelf: 'center',
    marginVertical: 12,
  },
  modalBackground: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.92)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullscreenImage: {
    width: '100%',
    height: '80%',
    resizeMode: 'contain',
  },
  closeButton: {
    position: 'absolute',
    top: 40,
    right: 20,
  },
});

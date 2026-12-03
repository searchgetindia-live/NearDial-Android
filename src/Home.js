import React, { useState, useEffect, useRef } from 'react';
import {
  Image,
  Text,
  TouchableOpacity,
  ScrollView,
  View,
  Alert,
  StyleSheet,
  TextInput,
} from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import RNRestart from 'react-native-restart';
import config from '../config';
import LottieView from 'lottie-react-native';
import VectorIcon from 'react-native-vector-icons/Ionicons';
import { useIsFocused } from '@react-navigation/native';
import {
  BannerAd,
  BannerAdSize,
  InterstitialAd,
  AdEventType,
} from 'react-native-google-mobile-ads';
import { fetchActiveAds } from './services/adsService';
import PromoFooterAd from './component/PromoFooterAd';
import { COLORS, RADIUS, SHADOWS } from './theme/appTheme';

/* ================= AD CONFIGURATION ================= */
const bannerAdUnitId = 'ca-app-pub-1131325838607904/5410127746';
const interstitialAdUnitId = 'ca-app-pub-1131325838607904/7614931675';

const interstitial = InterstitialAd.createForAdRequest(interstitialAdUnitId, {
  requestNonPersonalizedAdsOnly: true,
});

export default function Home({ navigation }) {
  const [useData, setData] = useState([]);
  const [isLoaded, setIsLoaded] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Ad States
  const [adKey, setAdKey] = useState(0);
  const [footerAds, setFooterAds] = useState([]);
  const [footerAdIndex, setFooterAdIndex] = useState(0);
  const isFocused = useIsFocused();
  const adShownRef = useRef(false);

  /* ---------- 1. INTERSTITIAL AD LOGIC (ONCE PER APP OPEN) ---------- */
  useEffect(() => {
    let timer;

    const unsubscribeLoaded = interstitial.addAdEventListener(
      AdEventType.LOADED,
      () => {
        if (!adShownRef.current) {
          timer = setTimeout(() => {
            try {
              if (interstitial.loaded && !adShownRef.current) {
                interstitial.show();
                adShownRef.current = true;
              }
            } catch (e) {
              console.log('Ad Show Error:', e);
            }
          }, 3000);
        }
      }
    );

    const unsubscribeClosed = interstitial.addAdEventListener(
      AdEventType.CLOSED,
      () => {
        interstitial.load();
      }
    );

    const unsubscribeError = interstitial.addAdEventListener(
      AdEventType.ERROR,
      error => console.log('Ad Error:', error)
    );

    if (!interstitial.loaded && !adShownRef.current) {
      interstitial.load();
    }

    return () => {
      unsubscribeLoaded();
      unsubscribeClosed();
      unsubscribeError();
      if (timer) {
        clearTimeout(timer);
      }
    };
  }, []);

  /* ---------- 2. BANNER AD RELOAD & FOOTER ADS ON FOCUS ---------- */
  useEffect(() => {
    let isMounted = true;
    if (isFocused) {
      setAdKey(prev => prev + 1);
      fetchActiveAds()
        .then(activeAds => {
          if (isMounted) {
            setFooterAds(activeAds);
          }
        })
        .catch(err => console.log('Footer ads fetch error:', err));
    }
    return () => {
      isMounted = false;
    };
  }, [isFocused]);

  useEffect(() => {
    if (!isFocused || footerAds.length <= 1) {
      return;
    }
    const interval = setInterval(() => {
      setFooterAdIndex(prev => (prev + 1) % footerAds.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [isFocused, footerAds.length]);

  /* ---------- 3. INTERNET CHECK ---------- */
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

  /* ---------- 4. DATA FETCHING ---------- */
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async (page = 1) => {
    try {
      const response = await fetch(`${config?.BASE_URL}/graphql`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${config?.SearchToken}`,
        },
        body: JSON.stringify({
          query: `
            query GetServices($page: Int!, $pageSize: Int!) {
              services(pagination: { page: $page, pageSize: $pageSize }) {
                data {
                  id
                  attributes {
                    Service_Name
                    serviceimage {
                      data {
                        attributes {
                          url
                        }
                      }
                    }
                  }
                }
              }
            }
          `,
          variables: { page, pageSize: 30 },
        }),
      });

      const result = await response.json();
      setData(result?.data?.services?.data || []);
    } catch (error) {
      console.error('Error fetching GraphQL data:', error);
    } finally {
      setIsLoaded(false);
    }
  };

  const filteredData = useData.filter(
    obj =>
      typeof obj?.attributes?.Service_Name === 'string' &&
      obj.attributes.Service_Name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const currentFooterAd =
    footerAds.length > 0 ? footerAds[footerAdIndex % footerAds.length] : null;

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {isLoaded ? (
          <View style={styles.loaderContainer}>
            <LottieView
              source={require('../assets/searchgetindia-animation.json')}
              autoPlay
              loop
              style={styles.lottie}
            />
            <Text style={styles.loadingText}>Loading local services...</Text>
          </View>
        ) : (
          <>
            {/* Welcome Header */}
            <View style={styles.heroHeader}>
              <Text style={styles.titleEn}>Find What You Need for Your Area</Text>
              <Text style={styles.titleHi}>अपने क्षेत्र के लिए जो चाहिए वह ढूंढें</Text>
            </View>

            {/* Search Input */}
            <View style={[styles.searchBox, SHADOWS.card]}>
              <VectorIcon name="search-outline" size={20} color={COLORS.textMuted} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search services (e.g. Plumber, Electrician)..."
                placeholderTextColor={COLORS.textMuted}
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity onPress={() => setSearchQuery('')}>
                  <VectorIcon name="close-circle" size={19} color={COLORS.textMuted} />
                </TouchableOpacity>
              )}
            </View>

            {/* Service Grid */}
            <View style={styles.gridContainer}>
              {filteredData.length > 0 ? (
                filteredData.map((obj, index) => (
                  <View key={obj.id || index} style={styles.gridItem}>
                    <TouchableOpacity
                      onPress={() =>
                        navigation.navigate('Searches', {
                          ServiceName: obj.attributes.Service_Name,
                        })
                      }
                      style={[styles.card, SHADOWS.card]}
                      activeOpacity={0.85}
                    >
                      <Image
                        style={styles.image}
                        source={{
                          uri: `${config.BASE_URL}${
                            obj?.attributes?.serviceimage?.data?.attributes?.url || ''
                          }`,
                        }}
                      />
                      <View style={styles.cardBody}>
                        <Text style={styles.cardTitle} numberOfLines={2}>
                          {obj.attributes.Service_Name}
                        </Text>
                        <View style={styles.findPeople}>
                          <Text style={styles.findPeopleText}>Find People</Text>
                          <VectorIcon
                            name="arrow-forward-circle"
                            size={16}
                            color={COLORS.primary}
                          />
                        </View>
                      </View>
                    </TouchableOpacity>
                  </View>
                ))
              ) : (
                <View style={styles.noResultsContainer}>
                  <VectorIcon name="search-outline" size={44} color={COLORS.border} />
                  <Text style={styles.noResultsText}>
                    No services found matching your search.
                  </Text>
                </View>
              )}
            </View>
          </>
        )}

        {/* Banner Ad Container */}
        <View style={styles.bannerContainer}>
          <BannerAd
            key={adKey}
            unitId={bannerAdUnitId}
            size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
            requestOptions={{ requestNonPersonalizedAdsOnly: true }}
          />
        </View>
      </ScrollView>

      {/* Promotional Footer Ad (No Image: Name + Compact Colorful WhatsApp Icon) */}
      <PromoFooterAd
        ad={currentFooterAd}
        onPress={() =>
          navigation.navigate('Offers & Deals', {
            initialAdId: currentFooterAd.documentId || currentFooterAd.id,
            fromHome: true,
          })
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  loaderContainer: {
    height: 420,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lottie: {
    width: 190,
    height: 190,
  },
  loadingText: {
    marginTop: 8,
    fontSize: 14,
    color: COLORS.textMuted,
    fontWeight: '500',
  },
  heroHeader: {
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 6,
  },
  titleEn: {
    color: COLORS.navy,
    fontSize: 17,
    fontWeight: '800',
    textAlign: 'center',
  },
  titleHi: {
    color: COLORS.textSecondary,
    fontSize: 13,
    textAlign: 'center',
    marginTop: 2,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: RADIUS.md,
    marginHorizontal: 12,
    marginTop: 10,
    marginBottom: 8,
    paddingHorizontal: 12,
    height: 46,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: COLORS.text,
    marginHorizontal: 8,
    paddingVertical: 0,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 6,
  },
  gridItem: {
    width: '50%',
    padding: 6,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: 132,
    resizeMode: 'cover',
    backgroundColor: COLORS.disabled,
  },
  cardBody: {
    paddingHorizontal: 8,
    paddingTop: 6,
    paddingBottom: 8,
  },
  cardTitle: {
    color: COLORS.text,
    fontSize: 13.5,
    textAlign: 'center',
    fontWeight: '700',
  },
  findPeople: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADIUS.pill,
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  findPeopleText: {
    color: COLORS.navy,
    fontSize: 12,
    fontWeight: '700',
    marginRight: 5,
  },
  noResultsContainer: {
    width: '100%',
    padding: 32,
    alignItems: 'center',
  },
  noResultsText: {
    color: COLORS.textMuted,
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
  bannerContainer: {
    alignSelf: 'center',
    width: '100%',
    minHeight: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 14,
    backgroundColor: COLORS.background,
  },
});

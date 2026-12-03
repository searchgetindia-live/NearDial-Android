import React, { useState, useEffect, useCallback, useRef, useLayoutEffect, useMemo } from 'react';
import {
  View,
  Text,
  Image,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  ActivityIndicator,
  StatusBar,
  BackHandler,
} from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Dropdown } from 'react-native-element-dropdown';
import Ionicons from 'react-native-vector-icons/Ionicons';
import LottieView from 'lottie-react-native';
import config from '../config';
import { fetchActiveAds, openWhatsAppChat, openPhoneCall } from './services/adsService';
import brandAvatar from '../assets/appiconnoname.png';

const { width: WINDOW_WIDTH, height: WINDOW_HEIGHT } = Dimensions.get('window');

// Static user name displayed at top of each post (can be replaced dynamically later)
const STATIC_USER_NAME = 'NearDial User';

const STATE_TO_ENDPOINT = {
  MAHARASHTRA: 'maharashtras',
  ANDHRAPRADESH: 'andhrapradesh-apis',
  GUJARAT: 'gujarat-apis',
  DELHI: 'delhi-apis',
  'ANDAMAN AND NICOBAR ISLANDS': 'andaman-and-nicobar-islands',
  'ARUNACHAL PRADESH': 'arunachalpradesh-apis',
  ASSAM: 'assam-apis',
  CHHATTISGARH: 'chhattisgarh-apis',
  'DADRA AND NAGAR HAVELI': 'dadra-and-nagar-havelis',
  'DAMAN AND DIU': 'daman-and-diu-apis',
  HARYANA: 'haryana-apis',
  'HIMACHAL PRADESH': 'himachalpradesh-apis',
  JHARKHAND: 'jharkhand-apis',
  KARNATAKA: 'karnataka-apis',
  KERALA: 'kerala-apis',
  LAKSHADWEEP: 'lakshadweep-apis',
  MANIPUR: 'manipur-apis',
  MEGHALAYA: 'meghalaya-apis',
  MIZORAM: 'mizoram-apis',
  ODISHA: 'odisha-apis',
  PUDUCHERRY: 'puducherry-apis',
  PUNJAB: 'punjab-apis',
  RAJASTHAN: 'rajasthan-apis',
  'TAMIL NADU': 'tamil-nadu-apis',
  TRIPURA: 'tripura-apis',
  UTTARAKHAND: 'uttarakhand-apis',
  'WEST BENGAL': 'west-bengal-apis',
  'MADHYA PRADESH': 'madhya-pradesh-apis',
  TELANGANA: 'telangana-apis',
  'UTTAR PRADESH': 'uttarpradesh-apis',
};

function PromoBannerImage({ uri }) {
  const [loading, setLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  if (!uri || hasError) {
    return (
      <View style={styles.fallbackBanner}>
        <Ionicons name="image-outline" size={56} color="#64748B" />
        <Text style={styles.fallbackText}>Banner unavailable</Text>
      </View>
    );
  }

  return (
    <View style={styles.imageWrapper}>
      <Image
        source={{ uri }}
        style={styles.bannerImage}
        resizeMode="contain"
        onLoadStart={() => setLoading(true)}
        onLoadEnd={() => setLoading(false)}
        onError={() => {
          setLoading(false);
          setHasError(true);
        }}
      />
      {loading && (
        <View style={styles.imageLoaderOverlay}>
          <ActivityIndicator size="large" color="#f27b21" />
        </View>
      )}
    </View>
  );
}

function HeaderBackButton({ onPress }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={styles.headerIconBtn}
      accessibilityLabel="Back"
    >
      <Ionicons name="arrow-back" size={24} color="#fff" />
    </TouchableOpacity>
  );
}

function HeaderRefreshButton({ onPress }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={styles.headerIconBtn}
      accessibilityLabel="Refresh offers and deals"
    >
      <Ionicons name="refresh" size={22} color="#fff" />
    </TouchableOpacity>
  );
}

function ExpandableDescription({ text }) {
  const [expanded, setExpanded] = useState(false);
  const [isTruncatable, setIsTruncatable] = useState(false);

  if (!text || typeof text !== 'string') {
    return null;
  }

  const trimmed = text.trim();
  if (!trimmed) {
    return null;
  }

  const mayOverflow =
    isTruncatable || trimmed.length > 75 || trimmed.split('\n').length > 2;

  return (
    <View style={styles.descriptionWrap}>
      <Text
        style={styles.descriptionText}
        numberOfLines={expanded ? undefined : 2}
        onTextLayout={e => {
          if (!expanded && e?.nativeEvent?.lines?.length > 2) {
            setIsTruncatable(true);
          }
        }}
      >
        {trimmed}
      </Text>
      {(mayOverflow || expanded) && (
        <TouchableOpacity
          onPress={() => setExpanded(prev => !prev)}
          activeOpacity={0.75}
          style={styles.showMoreBtn}
        >
          <Text style={styles.showMoreText}>
            {expanded ? 'Show less' : 'Show more'}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

export default function PromotionsScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const isFocused = useIsFocused();
  const flatListRef = useRef(null);

  const [ads, setAds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [containerSize, setContainerSize] = useState({
    width: WINDOW_WIDTH,
    height: WINDOW_HEIGHT - 80,
  });

  // Location Filter States (State, District, SubDistrict)
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [selectedState, setSelectedState] = useState(null);
  const [selectedDistrict, setSelectedDistrict] = useState(null);
  const [selectedSubDistrict, setSelectedSubDistrict] = useState(null);
  const [draftState, setDraftState] = useState(null);
  const [draftDistrict, setDraftDistrict] = useState(null);
  const [draftSubDistrict, setDraftSubDistrict] = useState(null);
  const [apiStates, setApiStates] = useState([]);
  const [apiDistricts, setApiDistricts] = useState([]);
  const [apiSubDistricts, setApiSubDistricts] = useState([]);
  const [districtsLoading, setDistrictsLoading] = useState(false);
  const [subDistrictsLoading, setSubDistrictsLoading] = useState(false);

  const initialAdId = route?.params?.initialAdId;
  const fromHome = Boolean(route?.params?.fromHome);

  const loadAds = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchActiveAds();
      const validAds = data.filter(ad => ad.postBanner || ad.footerBanner);
      setAds(validAds);
    } catch (err) {
      console.error('Error loading offers & deals:', err);
      setError('Unable to load offers & deals right now.');
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch master States list
  useEffect(() => {
    let mounted = true;
    const loadStates = async () => {
      try {
        const res = await fetch(`${config.BASE_URL}/api/all-state-lists`, {
          headers: { Authorization: `Bearer ${config.SearchToken}` },
        });
        const json = await res.json();
        const rawList = Array.isArray(json?.data) ? json.data : [];
        const unique = [...new Set(rawList.map(i => i?.attributes?.STATE_NAME).filter(Boolean))];
        if (mounted) {
          setApiStates(unique);
        }
      } catch (err) {
        console.log('States fetch fallback to ad states:', err?.message);
      }
    };
    loadStates();
    return () => {
      mounted = false;
    };
  }, []);

  // Fetch master Districts list when draftState changes
  const loadDistrictsForState = useCallback(async stateName => {
    if (!stateName) {
      setApiDistricts([]);
      return;
    }
    setDistrictsLoading(true);
    try {
      const res = await fetch(
        `${config.BASE_URL}/api/all-state-districts?filters[STATE_NAME][$eq]=${encodeURIComponent(stateName)}`,
        { headers: { Authorization: `Bearer ${config.SearchToken}` } }
      );
      const json = await res.json();
      const rawList = Array.isArray(json?.data) ? json.data : [];
      const unique = [...new Set(rawList.map(i => i?.attributes?.DISTRICT_NAME).filter(Boolean))];
      setApiDistricts(unique);
    } catch (err) {
      console.log('Districts fetch fallback to ad districts:', err?.message);
      setApiDistricts([]);
    } finally {
      setDistrictsLoading(false);
    }
  }, []);

  // Fetch master SubDistricts list when draftState + draftDistrict change
  const loadSubDistrictsForLocation = useCallback(async (stateName, districtName) => {
    if (!stateName || !districtName) {
      setApiSubDistricts([]);
      return;
    }
    const endpoint = STATE_TO_ENDPOINT[stateName.trim().toUpperCase()];
    if (!endpoint) {
      setApiSubDistricts([]);
      return;
    }
    setSubDistrictsLoading(true);
    try {
      const res = await fetch(
        `${config.LOCATION_URL}/api/${endpoint}?filters[STATE_NAME][$eq]=${encodeURIComponent(stateName)}&filters[DISTRICT_NAME][$eq]=${encodeURIComponent(districtName)}`,
        { headers: { Authorization: `Bearer ${config.Universal}` } }
      );
      const json = await res.json();
      const rawList = Array.isArray(json?.data) ? json.data : [];
      const unique = [
        ...new Set(rawList.map(i => i?.attributes?.SUB_DISTRICT_NAME).filter(Boolean)),
      ];
      setApiSubDistricts(unique);
    } catch (err) {
      console.log('SubDistricts fetch fallback to ad subDistricts:', err?.message);
      setApiSubDistricts([]);
    } finally {
      setSubDistrictsLoading(false);
    }
  }, []);

  const stateOptions = useMemo(() => {
    const map = new Map();
    apiStates.forEach(s => map.set(s.trim().toUpperCase(), s.trim()));
    ads.forEach(ad => {
      if (ad.state) {
        const key = ad.state.trim().toUpperCase();
        if (!map.has(key)) {
          map.set(key, ad.state.trim());
        }
      }
    });
    return Array.from(map.values())
      .sort((a, b) => a.localeCompare(b))
      .map(name => ({ label: name, value: name }));
  }, [apiStates, ads]);

  const districtOptions = useMemo(() => {
    if (!draftState) {
      return [];
    }
    const targetState = draftState.trim().toUpperCase();
    const map = new Map();
    apiDistricts.forEach(d => map.set(d.trim().toUpperCase(), d.trim()));
    ads.forEach(ad => {
      if (ad.state && ad.state.trim().toUpperCase() === targetState && ad.district) {
        const key = ad.district.trim().toUpperCase();
        if (!map.has(key)) {
          map.set(key, ad.district.trim());
        }
      }
    });
    return Array.from(map.values())
      .sort((a, b) => a.localeCompare(b))
      .map(name => ({ label: name, value: name }));
  }, [apiDistricts, ads, draftState]);

  const subDistrictOptions = useMemo(() => {
    if (!draftState || !draftDistrict) {
      return [];
    }
    const targetState = draftState.trim().toUpperCase();
    const targetDistrict = draftDistrict.trim().toUpperCase();
    const map = new Map();
    apiSubDistricts.forEach(sd => map.set(sd.trim().toUpperCase(), sd.trim()));
    ads.forEach(ad => {
      if (
        ad.state &&
        ad.district &&
        ad.state.trim().toUpperCase() === targetState &&
        ad.district.trim().toUpperCase() === targetDistrict &&
        ad.subDistrict
      ) {
        const key = ad.subDistrict.trim().toUpperCase();
        if (!map.has(key)) {
          map.set(key, ad.subDistrict.trim());
        }
      }
    });
    return Array.from(map.values())
      .sort((a, b) => a.localeCompare(b))
      .map(name => ({ label: name, value: name }));
  }, [apiSubDistricts, ads, draftState, draftDistrict]);

  const filteredAds = useMemo(() => {
    return ads.filter(ad => {
      if (selectedState) {
        const adState = (ad.state || '').trim().toUpperCase();
        if (adState !== selectedState.trim().toUpperCase()) {
          return false;
        }
      }
      if (selectedDistrict) {
        const adDistrict = (ad.district || '').trim().toUpperCase();
        if (adDistrict !== selectedDistrict.trim().toUpperCase()) {
          return false;
        }
      }
      if (selectedSubDistrict) {
        const adSubDistrict = (ad.subDistrict || '').trim().toUpperCase();
        if (adSubDistrict !== selectedSubDistrict.trim().toUpperCase()) {
          return false;
        }
      }
      return true;
    });
  }, [ads, selectedState, selectedDistrict, selectedSubDistrict]);

  const renderHeaderLeft = useCallback(
    () => <HeaderBackButton onPress={() => navigation.goBack()} />,
    [navigation]
  );

  const renderHeaderRight = useCallback(
    () => <HeaderRefreshButton onPress={loadAds} />,
    [loadAds]
  );

  useLayoutEffect(() => {
    if (!navigation) {
      return;
    }

    navigation.setOptions({
      title: 'Offer & Deals & Ads',
      headerLeft: fromHome ? renderHeaderLeft : undefined,
      headerRight: renderHeaderRight,
    });
  }, [navigation, fromHome, renderHeaderLeft, renderHeaderRight]);

  useEffect(() => {
    if (isFocused) {
      loadAds();
    }
  }, [isFocused, loadAds]);

  useEffect(() => {
    if (!filterModalVisible) {
      return;
    }
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setFilterModalVisible(false);
      return true;
    });
    return () => sub.remove();
  }, [filterModalVisible]);

  useEffect(() => {
    if (!initialAdId || filteredAds.length === 0 || containerSize.height <= 0) {
      return;
    }
    const targetIndex = filteredAds.findIndex(
      ad => ad.documentId === initialAdId || String(ad.id) === String(initialAdId)
    );
    if (targetIndex >= 0) {
      setActiveIndex(targetIndex);
      setTimeout(() => {
        flatListRef.current?.scrollToIndex({
          index: targetIndex,
          animated: false,
        });
      }, 60);
    }
  }, [initialAdId, filteredAds, containerSize.height]);

  const openLocationFilterModal = () => {
    setDraftState(selectedState);
    setDraftDistrict(selectedDistrict);
    setDraftSubDistrict(selectedSubDistrict);
    if (selectedState) {
      loadDistrictsForState(selectedState);
    } else {
      setApiDistricts([]);
    }
    if (selectedState && selectedDistrict) {
      loadSubDistrictsForLocation(selectedState, selectedDistrict);
    } else {
      setApiSubDistricts([]);
    }
    setFilterModalVisible(true);
  };

  const handleStateChange = item => {
    const newState = item?.value || null;
    setDraftState(newState);
    setDraftDistrict(null);
    setDraftSubDistrict(null);
    setApiSubDistricts([]);
    loadDistrictsForState(newState);
  };

  const handleDistrictChange = item => {
    const newDistrict = item?.value || null;
    setDraftDistrict(newDistrict);
    setDraftSubDistrict(null);
    loadSubDistrictsForLocation(draftState, newDistrict);
  };

  const handleApplyFilter = () => {
    setSelectedState(draftState);
    setSelectedDistrict(draftDistrict);
    setSelectedSubDistrict(draftSubDistrict);
    setActiveIndex(0);
    setFilterModalVisible(false);
    setTimeout(() => {
      flatListRef.current?.scrollToOffset({ offset: 0, animated: false });
    }, 50);
  };

  const handleClearFilter = () => {
    setDraftState(null);
    setDraftDistrict(null);
    setDraftSubDistrict(null);
    setSelectedState(null);
    setSelectedDistrict(null);
    setSelectedSubDistrict(null);
    setApiDistricts([]);
    setApiSubDistricts([]);
    setActiveIndex(0);
    setFilterModalVisible(false);
    setTimeout(() => {
      flatListRef.current?.scrollToOffset({ offset: 0, animated: false });
    }, 50);
  };

  const scrollToAdIndex = index => {
    if (index < 0 || index >= filteredAds.length) {
      return;
    }
    setActiveIndex(index);
    flatListRef.current?.scrollToIndex({ index, animated: true });
  };

  const onViewableItemsChanged = useRef(({ viewableItems }) => {
    if (viewableItems && viewableItems.length > 0 && viewableItems[0].index != null) {
      setActiveIndex(viewableItems[0].index);
    }
  }).current;

  const viewabilityConfig = useRef({ itemVisiblePercentThreshold: 60 }).current;

  const handleLayout = event => {
    const { width, height } = event.nativeEvent.layout;
    if (width > 0 && height > 0) {
      setContainerSize({ width, height });
    }
  };

  const hasActiveFilter = Boolean(
    selectedState || selectedDistrict || selectedSubDistrict
  );
  const activeFilterText = [selectedSubDistrict, selectedDistrict, selectedState]
    .filter(Boolean)
    .join(', ');

  const renderAdSlide = ({ item }) => {
    const imageUrl = item.postBanner || item.footerBanner;
    const ownerDisplayName = item?.adsownname ? item.adsownname : STATIC_USER_NAME;
    const postLocationLabel = [item.subDistrict, item.district, item.state]
      .filter(Boolean)
      .slice(0, 2)
      .join(', ');
    const topLocationText = hasActiveFilter
      ? activeFilterText
      : postLocationLabel || 'All Locations';

    return (
      <View
        style={[
          styles.slide,
          { width: containerSize.width, height: containerSize.height },
        ]}
      >
        {/* Full-screen Vertical Post Banner */}
        <View style={styles.bannerArea}>
          <PromoBannerImage uri={imageUrl} />
        </View>

        {/* Top Instagram-Style Header Overlay: Static User Name + Business Name + Clickable Location */}
        <View style={styles.topOverlay}>
          <View style={styles.instaHeaderRow}>
            <View style={styles.userBadgeGroup}>
              <View style={styles.avatarRing}>
                <Image source={brandAvatar} style={styles.avatarImage} resizeMode="cover" />
              </View>
              <View style={styles.userTextBlock}>
                <View style={styles.usernameRow}>
                  <Text style={styles.staticUsername} numberOfLines={1}>
                    {ownerDisplayName}
                  </Text>
                  <Ionicons
                    name="checkmark-circle"
                    size={13}
                    color="#38BDF8"
                    style={styles.verifiedIcon}
                  />
                </View>
                <Text style={styles.sponsoredText}>Sponsored</Text>
              </View>
            </View>

            <TouchableOpacity
              style={[
                styles.locationPill,
                hasActiveFilter && styles.locationPillActive,
              ]}
              activeOpacity={0.8}
              onPress={openLocationFilterModal}
            >
              <Ionicons name="location-outline" size={12} color="#fff" />
              <Text style={styles.locationText} numberOfLines={1}>
                {topLocationText}
              </Text>
              <Ionicons name="chevron-down" size={12} color="#fff" style={styles.locationChevron} />
            </TouchableOpacity>
          </View>

          <View style={styles.topPostNamePill}>
            <Text style={styles.topPostNameText} numberOfLines={1}>
              {item.businessName}
            </Text>
          </View>
        </View>

        {/* Bottom Copy & Compact WhatsApp CTA Overlay */}
        <View
          style={[
            styles.bottomOverlay,
            { paddingBottom: Math.max(insets.bottom, 16) },
          ]}
        >
          <View style={styles.bottomCopyBlock}>
            <Text style={styles.kickerText}>OFFERS & DEALS</Text>
            <Text style={styles.bottomBusinessTitle} numberOfLines={2}>
              {item.businessName}
            </Text>

            {Boolean(item?.description) && (
              <ExpandableDescription text={item.description} />
            )}

            <View style={styles.ctaRow}>
              <TouchableOpacity
                style={[
                  styles.whatsappCtaBtn,
                  !item.whatsappNumber && styles.ctaDisabled,
                ]}
                activeOpacity={0.85}
                onPress={() => openWhatsAppChat(item.whatsappNumber, item.businessName)}
              >
                <Ionicons name="logo-whatsapp" size={16} color="#fff" />
                <Text style={styles.ctaText}>WhatsApp</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.callCtaBtn,
                  !item.whatsappNumber && styles.ctaDisabled,
                ]}
                activeOpacity={0.85}
                onPress={() => openPhoneCall(item.whatsappNumber)}
              >
                <Ionicons name="call" size={15} color="#fff" />
                <Text style={styles.ctaText}>Call Now</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.screen} onLayout={handleLayout}>
      <StatusBar barStyle="light-content" backgroundColor="#201a16ff" />

      {loading ? (
        <View style={styles.centerContainer}>
          <LottieView
            source={require('../assets/searchgetindia-animation.json')}
            autoPlay
            loop
            style={styles.lottie}
          />
          <Text style={styles.statusText}>Loading Offers & Deals...</Text>
        </View>
      ) : error ? (
        <View style={styles.centerContainer}>
          <Ionicons name="cloud-offline-outline" size={56} color="#9CA3AF" />
          <Text style={styles.emptyTitle}>{error}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={loadAds} activeOpacity={0.85}>
            <Text style={styles.retryBtnText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : filteredAds.length === 0 ? (
        <View style={styles.centerContainer}>
          <Ionicons name="location-outline" size={54} color="#f27b21" />
          <Text style={styles.emptyTitle}>
            {hasActiveFilter
              ? `No ads found in ${activeFilterText}`
              : 'No active offers or deals right now'}
          </Text>
          <View style={styles.emptyActionsRow}>
            {hasActiveFilter && (
              <TouchableOpacity
                style={styles.secondaryBtn}
                onPress={openLocationFilterModal}
                activeOpacity={0.85}
              >
                <Text style={styles.secondaryBtnText}>Change Location</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={[styles.retryBtn, styles.inlineRetryBtn]}
              onPress={hasActiveFilter ? handleClearFilter : loadAds}
              activeOpacity={0.85}
            >
              <Text style={styles.retryBtnText}>
                {hasActiveFilter ? 'Show All Ads' : 'Refresh'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <View style={styles.listContainer}>
          <FlatList
            ref={flatListRef}
            data={filteredAds}
            keyExtractor={item => item.documentId || String(item.id)}
            renderItem={renderAdSlide}
            pagingEnabled
            decelerationRate="fast"
            snapToAlignment="start"
            showsVerticalScrollIndicator={false}
            bounces={false}
            onViewableItemsChanged={onViewableItemsChanged}
            viewabilityConfig={viewabilityConfig}
            getItemLayout={(_, index) => ({
              length: containerSize.height,
              offset: containerSize.height * index,
              index,
            })}
          />

          {/* Right-side Vertical Snap Controls (No Post Count) */}
          {filteredAds.length > 1 && (
            <View style={styles.verticalControls}>
              <TouchableOpacity
                style={[
                  styles.controlBtn,
                  activeIndex === 0 && styles.controlBtnDisabled,
                ]}
                onPress={() => scrollToAdIndex(activeIndex - 1)}
                disabled={activeIndex === 0}
                activeOpacity={0.8}
              >
                <Ionicons name="chevron-up" size={18} color="#fff" />
              </TouchableOpacity>

              <View style={styles.verticalDots}>
                {filteredAds.map((ad, idx) => (
                  <View
                    key={ad.documentId || ad.id || idx}
                    style={[
                      styles.verticalDot,
                      idx === activeIndex && styles.verticalDotActive,
                    ]}
                  />
                ))}
              </View>

              <TouchableOpacity
                style={[
                  styles.controlBtn,
                  activeIndex === filteredAds.length - 1 && styles.controlBtnDisabled,
                ]}
                onPress={() => scrollToAdIndex(activeIndex + 1)}
                disabled={activeIndex === filteredAds.length - 1}
                activeOpacity={0.8}
              >
                <Ionicons name="chevron-down" size={18} color="#fff" />
              </TouchableOpacity>
            </View>
          )}
        </View>
      )}

      {/* Location Filter Sheet (In-tree overlay so Dropdown modal search keyboard works properly) */}
      {filterModalVisible && (
        <View style={styles.modalBackdrop}>
          <TouchableOpacity
            style={styles.backdropDismissArea}
            activeOpacity={1}
            onPress={() => setFilterModalVisible(false)}
          />
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View style={styles.modalTitleGroup}>
                <Ionicons name="location" size={20} color="#f27b21" />
                <Text style={styles.modalTitle}>Filter by Location</Text>
              </View>
              <TouchableOpacity
                onPress={() => setFilterModalVisible(false)}
                style={styles.modalCloseBtn}
              >
                <Ionicons name="close" size={22} color="#475569" />
              </TouchableOpacity>
            </View>

            <Text style={styles.filterLabel}>State</Text>
            <Dropdown
              style={styles.dropdown}
              placeholderStyle={styles.dropdownPlaceholder}
              selectedTextStyle={styles.dropdownSelectedText}
              inputSearchStyle={styles.dropdownSearchInput}
              itemTextStyle={styles.dropdownItemText}
              searchPlaceholderTextColor="#64748B"
              mode="modal"
              keyboardAvoiding
              data={stateOptions}
              search
              maxHeight={320}
              labelField="label"
              valueField="value"
              placeholder="Select State"
              searchPlaceholder="Search state..."
              value={draftState}
              onChange={handleStateChange}
            />

            <View style={styles.districtLabelRow}>
              <Text style={styles.filterLabel}>District</Text>
              {districtsLoading && <ActivityIndicator size="small" color="#f27b21" />}
            </View>
            <Dropdown
              style={[styles.dropdown, !draftState && styles.dropdownDisabled]}
              placeholderStyle={styles.dropdownPlaceholder}
              selectedTextStyle={styles.dropdownSelectedText}
              inputSearchStyle={styles.dropdownSearchInput}
              itemTextStyle={styles.dropdownItemText}
              searchPlaceholderTextColor="#64748B"
              mode="modal"
              keyboardAvoiding
              data={districtOptions}
              search
              disable={!draftState}
              maxHeight={320}
              labelField="label"
              valueField="value"
              placeholder={draftState ? 'Select District' : 'Select a State first'}
              searchPlaceholder="Search district..."
              value={draftDistrict}
              onChange={handleDistrictChange}
            />

            <View style={styles.districtLabelRow}>
              <Text style={styles.filterLabel}>Sub District</Text>
              {subDistrictsLoading && <ActivityIndicator size="small" color="#f27b21" />}
            </View>
            <Dropdown
              style={[styles.dropdown, !draftDistrict && styles.dropdownDisabled]}
              placeholderStyle={styles.dropdownPlaceholder}
              selectedTextStyle={styles.dropdownSelectedText}
              inputSearchStyle={styles.dropdownSearchInput}
              itemTextStyle={styles.dropdownItemText}
              searchPlaceholderTextColor="#64748B"
              mode="modal"
              keyboardAvoiding
              data={subDistrictOptions}
              search
              disable={!draftDistrict}
              maxHeight={320}
              labelField="label"
              valueField="value"
              placeholder={draftDistrict ? 'Select Sub District' : 'Select a District first'}
              searchPlaceholder="Search sub district..."
              value={draftSubDistrict}
              onChange={item => setDraftSubDistrict(item?.value || null)}
            />

            <View style={styles.modalActionsRow}>
              <TouchableOpacity
                style={styles.clearFilterBtn}
                onPress={handleClearFilter}
                activeOpacity={0.85}
              >
                <Text style={styles.clearFilterText}>All Locations</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.applyFilterBtn}
                onPress={handleApplyFilter}
                activeOpacity={0.85}
              >
                <Text style={styles.applyFilterText}>Apply Filter</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  headerIconBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  listContainer: {
    flex: 1,
  },
  slide: {
    backgroundColor: '#0f172a',
    position: 'relative',
    overflow: 'hidden',
  },
  bannerArea: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#0f172a',
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageWrapper: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bannerImage: {
    width: '100%',
    height: '100%',
  },
  imageLoaderOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
  },
  fallbackBanner: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  fallbackText: {
    marginTop: 10,
    color: '#94A3B8',
    fontSize: 14,
  },
  topOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingTop: 12,
    paddingHorizontal: 14,
    paddingBottom: 14,
    backgroundColor: 'rgba(15, 23, 42, 0.72)',
  },
  instaHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  userBadgeGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 8,
  },
  avatarRing: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 2,
    borderColor: '#f27b21',
    backgroundColor: '#fff',
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarImage: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  userTextBlock: {
    marginLeft: 10,
    flexShrink: 1,
  },
  usernameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  staticUsername: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  verifiedIcon: {
    marginLeft: 5,
  },
  sponsoredText: {
    color: '#CBD5E1',
    fontSize: 11,
    fontWeight: '500',
    marginTop: 1,
  },
  locationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.35)',
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
    maxWidth: '48%',
  },
  locationPillActive: {
    borderColor: '#f27b21',
    backgroundColor: 'rgba(242, 123, 33, 0.28)',
  },
  locationText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
    marginLeft: 4,
    flexShrink: 1,
  },
  locationChevron: {
    marginLeft: 4,
  },
  topPostNamePill: {
    marginTop: 10,
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(242, 123, 33, 0.22)',
    borderLeftWidth: 3,
    borderLeftColor: '#f27b21',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },
  topPostNameText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  bottomOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingTop: 16,
    paddingHorizontal: 16,
    backgroundColor: 'rgba(15, 23, 42, 0.84)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  bottomCopyBlock: {
    paddingRight: 52,
  },
  kickerText: {
    color: '#fdba74',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  bottomBusinessTitle: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: '800',
    marginTop: 4,
    marginBottom: 8,
    lineHeight: 25,
  },
  descriptionWrap: {
    marginBottom: 10,
  },
  descriptionText: {
    color: '#E2E8F0',
    fontSize: 13.5,
    lineHeight: 19,
  },
  showMoreBtn: {
    alignSelf: 'flex-start',
    marginTop: 3,
    paddingVertical: 2,
  },
  showMoreText: {
    color: '#fdba74',
    fontSize: 12.5,
    fontWeight: '700',
  },
  ctaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
  },
  whatsappCtaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#25D366',
    borderWidth: 1,
    borderColor: '#4ADE80',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    elevation: 4,
    shadowColor: '#25D366',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35,
    shadowRadius: 5,
  },
  callCtaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f27b21',
    borderWidth: 1,
    borderColor: '#fdba74',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    elevation: 4,
    shadowColor: '#f27b21',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35,
    shadowRadius: 5,
  },
  ctaDisabled: {
    backgroundColor: '#64748B',
    borderColor: '#94A3B8',
    shadowOpacity: 0,
  },
  ctaText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
    marginLeft: 6,
  },
  verticalControls: {
    position: 'absolute',
    right: 12,
    top: '50%',
    transform: [{ translateY: -65 }],
    alignItems: 'center',
  },
  controlBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.28)',
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 4,
  },
  controlBtnDisabled: {
    opacity: 0.35,
  },
  verticalDots: {
    alignItems: 'center',
    marginVertical: 4,
  },
  verticalDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.38)',
    marginVertical: 3,
  },
  verticalDotActive: {
    height: 16,
    backgroundColor: '#f27b21',
  },
  centerContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  lottie: {
    width: 180,
    height: 180,
  },
  statusText: {
    marginTop: 8,
    fontSize: 15,
    color: '#4B5563',
    fontWeight: '500',
  },
  emptyTitle: {
    marginTop: 12,
    fontSize: 16,
    color: '#374151',
    fontWeight: '600',
    textAlign: 'center',
  },
  emptyActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
  },
  secondaryBtn: {
    borderWidth: 1,
    borderColor: '#f27b21',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 24,
    marginRight: 10,
  },
  secondaryBtnText: {
    color: '#f27b21',
    fontSize: 14,
    fontWeight: '700',
  },
  retryBtn: {
    marginTop: 16,
    backgroundColor: '#f27b21',
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 24,
  },
  inlineRetryBtn: {
    marginTop: 0,
  },
  retryBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 50,
    elevation: 20,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    justifyContent: 'flex-end',
  },
  backdropDismissArea: {
    flex: 1,
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 28,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  modalTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#132d5b',
    marginLeft: 8,
  },
  modalCloseBtn: {
    padding: 4,
  },
  filterLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#334155',
    marginBottom: 6,
    marginTop: 8,
  },
  districtLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dropdown: {
    height: 48,
    borderColor: '#CBD5E1',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    backgroundColor: '#F8FAFC',
    marginBottom: 8,
  },
  dropdownDisabled: {
    backgroundColor: '#F1F5F9',
    opacity: 0.7,
  },
  dropdownPlaceholder: {
    fontSize: 14,
    color: '#64748B',
  },
  dropdownSelectedText: {
    fontSize: 14,
    color: '#0F172A',
    fontWeight: '600',
  },
  dropdownSearchInput: {
    height: 40,
    fontSize: 14,
    color: '#0F172A',
  },
  dropdownItemText: {
    fontSize: 14,
    color: '#0F172A',
  },
  modalActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 18,
  },
  clearFilterBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    marginRight: 10,
  },
  clearFilterText: {
    color: '#334155',
    fontSize: 14,
    fontWeight: '700',
  },
  applyFilterBtn: {
    flex: 1,
    backgroundColor: '#f27b21',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  applyFilterText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});

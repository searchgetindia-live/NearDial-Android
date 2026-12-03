import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  TouchableOpacity,
  ActivityIndicator,
  FlatList,
  Text,
  View,
  Image,
  StyleSheet,
  Alert,
} from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';
import { useIsFocused } from '@react-navigation/native';
import config from '../config';
import axios from 'axios';
import Ionicons from 'react-native-vector-icons/Ionicons';

import userProfilePlaceholder from '../assets/userProfile.png';
import { BannerAd, BannerAdSize } from 'react-native-google-mobile-ads';
import { fetchActiveAds, matchAdsByLocation } from './services/adsService';
import PromoFooterAd from './component/PromoFooterAd';
import { COLORS, RADIUS, SHADOWS } from './theme/appTheme';

const SIZES = {
  base: 8,
  font: 14,
  h2: 18,
  h3: 16,
};

const STATE_TO_ENDPOINT = {
  MAHARASHTRA: 'maharashtras',
  ANDHRAPRADESH: 'andhrapradesh-apis',
  GUJARAT: 'gujarat-apis',
  DELHI: 'delhi-apis',
  'ANDAMAN and NICOBAR ISLANDS': 'andaman-and-nicobar-islands',
  'ARUNACHAL PRADESH': 'arunachalpradesh-apis',
  ASSAM: 'assam-apis',
  CHHATTISGARH: 'chhattisgarh-apis',
  'DADRA and NAGAR HAVELI': 'dadra-and-nagar-havelis',
  'DAMAN and DIU': 'daman-and-diu-apis',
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

export default function Searches({ navigation, route }) {
  const serviceName = route.params?.ServiceName;

  const [results, setResults] = useState([]);
  const [formState, setFormState] = useState({
    state: null,
    district: null,
    subDistrict: null,
    area: null,
  });
  const [dropdownData, setDropdownData] = useState({
    states: [],
    districts: [],
    subDistricts: [],
    areas: [],
  });
  const [allLocationsFromApi, setAllLocationsFromApi] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isLocationLoading, setIsLocationLoading] = useState(false);
  const [isAutoDetecting, setIsAutoDetecting] = useState(true);
  const userSelectedStateRef = useRef(false);
  const [allAds, setAllAds] = useState([]);
  const [footerAdIndex, setFooterAdIndex] = useState(0);
  const isFocused = useIsFocused();

  const adUnitId = 'ca-app-pub-1131325838607904/7614931675';

  useEffect(() => {
    let mounted = true;
    if (isFocused) {
      fetchActiveAds()
        .then(ads => {
          if (mounted) {
            setAllAds(ads);
          }
        })
        .catch(err => console.log('Search footer ads error:', err));
    }
    return () => {
      mounted = false;
    };
  }, [isFocused]);

  const matchedFooterAds = useMemo(
    () => matchAdsByLocation(allAds, formState),
    [allAds, formState]
  );

  useEffect(() => {
    setFooterAdIndex(0);
  }, [matchedFooterAds]);

  useEffect(() => {
    if (!isFocused || matchedFooterAds.length <= 1) {
      return;
    }
    const interval = setInterval(() => {
      setFooterAdIndex(prev => (prev + 1) % matchedFooterAds.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [isFocused, matchedFooterAds.length]);

  const currentFooterAd =
    matchedFooterAds.length > 0
      ? matchedFooterAds[footerAdIndex % matchedFooterAds.length]
      : null;

  const fetchDistricts = useCallback(async stateName => {
    try {
      const res = await axios.get(
        `${config.BASE_URL}/api/all-state-districts?filters[STATE_NAME][$eq]=${stateName}`,
        { headers: { Authorization: `Bearer ${config.SearchToken}` } }
      );
      const uniqueDistricts = [
        ...new Map(
          res.data.data.map(item => [item.attributes.DISTRICT_NAME, item.attributes])
        ).values(),
      ];
      setDropdownData(prev => ({ ...prev, districts: uniqueDistricts }));
    } catch (error) {
      console.error('Error fetching districts:', error);
    }
  }, []);

  const fetchSubDistrictsAndAreas = useCallback(async (stateName, districtName) => {
    setIsLocationLoading(true);
    const endpoint = STATE_TO_ENDPOINT[stateName];
    if (!endpoint) {
      Alert.alert('Error', `No endpoint found for state: ${stateName}`);
      setIsLocationLoading(false);
      return;
    }

    const url = `${config.LOCATION_URL}/api/${endpoint}?filters[STATE_NAME][$eq]=${stateName}&filters[DISTRICT_NAME][$eq]=${districtName}`;
    try {
      const res = await axios.get(url, {
        headers: { Authorization: `Bearer ${config.Universal}` },
      });
      const allData = res?.data?.data || [];
      const allApiList = allData.map(item => ({ id: item.id, ...item.attributes }));
      setAllLocationsFromApi(allApiList);
      const uniqueSubDistricts = [
        ...new Map(allApiList.map(item => [item.SUB_DISTRICT_NAME, item])).values(),
      ];
      setDropdownData(prev => ({ ...prev, subDistricts: uniqueSubDistricts }));
    } catch (error) {
      console.error('An error occurred during location fetch:', error);
    } finally {
      setIsLocationLoading(false);
    }
  }, []);

  const searchUsers = useCallback(
    async filters => {
      setIsSearching(true);
      setResults([]);
      let query = `&filters[clientServiceName][$eq]=${serviceName}`;
      if (filters.state) {
        query += `&filters[STATE_NAME][$eq]=${filters.state}`;
      }
      if (filters.district) {
        query += `&filters[DISTRICT_NAME][$eq]=${filters.district}`;
      }
      if (filters.subDistrict) {
        query += `&filters[SUB_DISTRICT_NAME][$eq]=${filters.subDistrict}`;
      }
      if (filters.area) {
        query += `&filters[Area_Name][$eq]=${filters.area}`;
      }
      try {
        const response = await axios.get(
          `${config.BASE_URL}/api/area-businesses?populate=deep${query}`,
          { headers: { Authorization: `Bearer ${config.SearchToken}` } }
        );
        setResults(response.data.data || []);
      } catch (error) {
        console.error('Search error:', error);
      } finally {
        setIsSearching(false);
      }
    },
    [serviceName]
  );

  const handleValueChange = useCallback(
    (field, value, isAuto = false) => {
      if (field === 'state') {
        if (!isAuto) {
          userSelectedStateRef.current = true;
          setIsAutoDetecting(false);
        }
        const newFilters = {
          state: value,
          district: null,
          subDistrict: null,
          area: null,
        };
        setFormState(newFilters);
        setDropdownData(prev => ({
          ...prev,
          districts: [],
          subDistricts: [],
          areas: [],
        }));
        fetchDistricts(value);
        searchUsers({ state: value });
      } else if (field === 'district') {
        const newFilters = {
          ...formState,
          district: value,
          subDistrict: null,
          area: null,
        };
        setFormState(newFilters);
        setDropdownData(prev => ({ ...prev, subDistricts: [], areas: [] }));
        fetchSubDistrictsAndAreas(newFilters.state, newFilters.district);
        searchUsers({ state: newFilters.state, district: newFilters.district });
      } else if (field === 'subDistrict') {
        const newFilters = { ...formState, subDistrict: value, area: null };
        setFormState(newFilters);
        const filteredAreas = allLocationsFromApi.filter(
          loc => loc.SUB_DISTRICT_NAME === value && loc.Area_Name
        );
        const uniqueAreas = [
          ...new Map(filteredAreas.map(item => [item.Area_Name, item])).values(),
        ];
        setDropdownData(prev => ({ ...prev, areas: uniqueAreas }));
        searchUsers({
          state: newFilters.state,
          district: newFilters.district,
          subDistrict: newFilters.subDistrict,
        });
      } else if (field === 'area') {
        const newFilters = { ...formState, area: value };
        setFormState(newFilters);
        searchUsers(newFilters);
      }
    },
    [allLocationsFromApi, fetchDistricts, fetchSubDistrictsAndAreas, formState, searchUsers]
  );

  useEffect(() => {
    let mounted = true;

    const loadStatesAndAutoDetect = async () => {
      setIsAutoDetecting(true);
      let uniqueStates = [];

      // 1. Load States immediately without waiting on geo-api
      try {
        const statesRes = await axios.get(`${config.BASE_URL}/api/all-state-lists`, {
          headers: { Authorization: `Bearer ${config.SearchToken}` },
        });
        uniqueStates = [
          ...new Map(
            statesRes.data.data.map(item => [
              item.attributes.STATE_NAME,
              item.attributes,
            ])
          ).values(),
        ];
        if (mounted) {
          setDropdownData(prev => ({ ...prev, states: uniqueStates }));
        }
      } catch (error) {
        console.error('Failed to fetch states list:', error);
        if (mounted) {
          Alert.alert('Error', 'Could not load location data. Please try again later.');
        }
      }

      // 2. Try optional location auto-detection with short timeout (never blocks State dropdown)
      try {
        const locationRes = await axios.get(
          'https://geo-api.31.97.233.94.nip.io/get-state',
          { timeout: 3000 }
        );
        if (mounted && !userSelectedStateRef.current && uniqueStates.length > 0) {
          const detectedRegion = locationRes?.data?.stateName;
          if (detectedRegion) {
            const matchedState = uniqueStates.find(
              state => state.STATE_NAME.toUpperCase() === detectedRegion.toUpperCase()
            );
            if (matchedState) {
              handleValueChange('state', matchedState.STATE_NAME, true);
            }
          }
        }
      } catch (geoError) {
        console.log('Auto-detect location skipped:', geoError?.message);
      } finally {
        if (mounted) {
          setIsAutoDetecting(false);
        }
      }
    };

    loadStatesAndAutoDetect();
    return () => {
      mounted = false;
    };
    // Run once on mount for initial location load
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const renderSearchForm = () => (
    <View style={[styles.searchContainer, SHADOWS.card]}>
      <Text style={styles.searchHeader}>
        Select Area or Location / स्थान या क्षेत्र का चयन करें
      </Text>

      {isAutoDetecting && (
        <View style={styles.autoDetectContainer}>
          <ActivityIndicator size="small" color={COLORS.primary} />
          <Text style={styles.autoDetectText}>Detecting your location...</Text>
        </View>
      )}

      <View style={styles.dropdownRow}>
        <View style={styles.dropdownColumn}>
          <Dropdown
            style={[
              styles.dropdown,
              dropdownData.states.length === 0 && styles.dropdownDisabled,
            ]}
            data={dropdownData.states}
            labelField="STATE_NAME"
            valueField="STATE_NAME"
            placeholder="1. State"
            value={formState.state}
            onChange={item => handleValueChange('state', item.STATE_NAME)}
            search
            searchPlaceholder="Search state..."
            disable={dropdownData.states.length === 0}
            {...dropdownStyles}
          />
          <View>
            <Dropdown
              style={[
                styles.dropdown,
                (!formState.district || isLocationLoading) && styles.dropdownDisabled,
              ]}
              data={dropdownData.subDistricts}
              labelField="SUB_DISTRICT_NAME"
              valueField="SUB_DISTRICT_NAME"
              placeholder="3. City / Sub District"
              value={formState.subDistrict}
              onChange={item => handleValueChange('subDistrict', item.SUB_DISTRICT_NAME)}
              disable={!formState.district || isLocationLoading}
              search
              searchPlaceholder="Search city..."
              {...dropdownStyles}
            />
            {isLocationLoading && (
              <ActivityIndicator style={styles.inlineLoader} color={COLORS.primary} />
            )}
          </View>
        </View>

        <View style={styles.dropdownColumn}>
          <Dropdown
            style={[styles.dropdown, !formState.state && styles.dropdownDisabled]}
            data={dropdownData.districts}
            labelField="DISTRICT_NAME"
            valueField="DISTRICT_NAME"
            placeholder="2. District"
            value={formState.district}
            onChange={item => handleValueChange('district', item.DISTRICT_NAME)}
            disable={!formState.state}
            search
            searchPlaceholder="Search district..."
            {...dropdownStyles}
          />
          <Dropdown
            style={[styles.dropdown, !formState.subDistrict && styles.dropdownDisabled]}
            data={dropdownData.areas}
            labelField="Area_Name"
            valueField="Area_Name"
            placeholder="4. Village / Area"
            value={formState.area}
            onChange={item => handleValueChange('area', item.Area_Name)}
            disable={!formState.subDistrict}
            search
            searchPlaceholder="Search area..."
            {...dropdownStyles}
          />
        </View>
      </View>
    </View>
  );

  const renderResultItem = ({ item }) => {
    const user = item.attributes?.user?.data?.attributes;
    const business = item.attributes;
    const locationParts = [
      business.Area_Name,
      business.SUB_DISTRICT_NAME,
      business.DISTRICT_NAME,
      business.STATE_NAME,
    ].filter(Boolean);

    return (
      <TouchableOpacity
        style={[styles.card, SHADOWS.card]}
        activeOpacity={0.9}
        onPress={() => navigation.navigate('User Information', { item })}
      >
        <View style={styles.cardHeader}>
          <Ionicons name="location-outline" size={14} color={COLORS.primaryDark} />
          <Text style={styles.locationText} numberOfLines={1}>
            {locationParts.join(' • ')}
          </Text>
        </View>

        <View style={styles.cardBody}>
          <Image
            style={styles.profileImage}
            source={
              user?.profileimgURL
                ? { uri: `${config.BASE_URL}${user.profileimgURL}` }
                : userProfilePlaceholder
            }
          />
          <View style={styles.infoContainer}>
            <Text style={styles.fullName} numberOfLines={1}>
              {user?.fullname || 'Business User'}
            </Text>
            <Text style={styles.rating}>⭐⭐⭐☆☆</Text>
            {user?.Status === true && (
              <View style={styles.verifiedBadge}>
                <Ionicons name="shield-checkmark" size={12} color={COLORS.white} />
                <Text style={styles.verifiedText}>Verified</Text>
              </View>
            )}
          </View>

          <View style={styles.actionsContainer}>
            <View style={[styles.actionButton, styles.infoButton]}>
              <Ionicons name="arrow-forward" size={20} color={COLORS.white} />
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderEmptyListComponent = () => {
    if (isSearching) {
      return null;
    }
    return (
      <View style={styles.emptyContainer}>
        <Ionicons name="search-outline" size={56} color={COLORS.border} />
        <Text style={styles.emptyText}>No results found</Text>
        <Text style={styles.emptySubText}>
          Select a State, District, or Area above to find professionals.
        </Text>
      </View>
    );
  };

  return (
    <View style={styles.screen}>
      {isSearching && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Searching...</Text>
        </View>
      )}

      <FlatList
        data={results}
        renderItem={renderResultItem}
        keyExtractor={item => item.id.toString()}
        ListHeaderComponent={renderSearchForm}
        ListEmptyComponent={renderEmptyListComponent}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />

      {results.length === 0 && (
        <View style={styles.bannerContainer}>
          <BannerAd
            unitId={adUnitId}
            size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
            requestOptions={{ requestNonPersonalizedAdsOnly: true }}
            onAdLoaded={() => console.log('Ad Loaded')}
            onAdFailedToLoad={error => console.log('Ad Error:', error)}
          />
        </View>
      )}

      {/* Location-filtered Promotional Footer Ad */}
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

const dropdownStyles = {
  placeholderStyle: { fontSize: 13, color: COLORS.textMuted },
  selectedTextStyle: { fontSize: 13, color: COLORS.text, fontWeight: '600' },
  inputSearchStyle: { height: 40, fontSize: 14, color: COLORS.text },
  itemTextStyle: { color: COLORS.text, fontSize: 14 },
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  listContent: {
    paddingBottom: 24,
  },
  searchContainer: {
    backgroundColor: COLORS.surface,
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  searchHeader: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.navy,
    textAlign: 'center',
    marginBottom: 10,
  },
  autoDetectContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  autoDetectText: {
    marginLeft: SIZES.base,
    color: COLORS.textMuted,
    fontSize: 12,
  },
  dropdownRow: {
    flexDirection: 'row',
    marginHorizontal: -4,
  },
  dropdownColumn: {
    width: '50%',
    paddingHorizontal: 4,
  },
  dropdown: {
    height: 46,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 10,
    marginBottom: 8,
    backgroundColor: COLORS.background,
  },
  dropdownDisabled: {
    opacity: 0.6,
  },
  inlineLoader: {
    position: 'absolute',
    right: 32,
    top: 12,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255, 255, 255, 0.82)',
    zIndex: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: SIZES.base,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  card: {
    backgroundColor: COLORS.surface,
    marginHorizontal: 12,
    marginTop: 12,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 7,
    paddingHorizontal: 12,
    backgroundColor: COLORS.primaryLight,
    borderBottomWidth: 1,
    borderBottomColor: '#FED7AA',
  },
  locationText: {
    color: COLORS.navy,
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 6,
    flex: 1,
  },
  cardBody: {
    flexDirection: 'row',
    padding: 12,
    alignItems: 'center',
  },
  profileImage: {
    width: 62,
    height: 62,
    borderRadius: 31,
    borderWidth: 2,
    borderColor: COLORS.border,
    backgroundColor: COLORS.disabled,
  },
  infoContainer: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'center',
  },
  fullName: {
    fontSize: SIZES.h3,
    fontWeight: '700',
    color: COLORS.text,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.secondary,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
    alignSelf: 'flex-start',
    marginTop: 5,
  },
  verifiedText: {
    color: COLORS.white,
    fontSize: 11,
    marginLeft: 4,
    fontWeight: '700',
  },
  actionsContainer: {
    alignItems: 'center',
    marginLeft: 8,
  },
  actionButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoButton: {
    backgroundColor: COLORS.primary,
  },
  emptyContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    marginTop: 28,
  },
  emptyText: {
    fontSize: SIZES.h2,
    color: COLORS.text,
    fontWeight: '700',
    marginTop: 12,
    textAlign: 'center',
  },
  emptySubText: {
    fontSize: SIZES.font,
    color: COLORS.textMuted,
    marginTop: 6,
    textAlign: 'center',
    lineHeight: 20,
  },
  bannerContainer: {
    width: '100%',
    minHeight: 62,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  rating: {
    marginTop: 3,
    fontSize: 11,
  },
});

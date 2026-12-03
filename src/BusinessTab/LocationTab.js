import React, { useState, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';
import config from '../../config';
import axios from 'axios';
import Ionicons from 'react-native-vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import BusinessImageScreen from './componentTab/BusinessImageScreen';
import { COLORS, RADIUS, SHADOWS } from '../theme/appTheme';

const SIZES = {
  base: 8,
  font: 14,
  h1: 22,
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

function InfoRow({ icon, label, value }) {
  return (
    <View style={styles.infoRow}>
      <Ionicons
        name={icon}
        size={17}
        color={COLORS.secondary}
        style={styles.infoIcon}
      />
      <Text style={styles.infoLabel}>{label}: </Text>
      <Text style={styles.infoValue}>{value || 'N/A'}</Text>
    </View>
  );
}

export default function SearchesFinal() {
  const [userId, setUserId] = useState(null);
  const [liveUserData, setLiveUserData] = useState(null);
  const [isLocationVisible, setIsLocationVisible] = useState(true);

  const [states, setStates] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [subDistricts, setSubDistricts] = useState([]);
  const [areas, setAreas] = useState([]);
  const [services, setServices] = useState([]);
  const [allLocationsFromApi, setAllLocationsFromApi] = useState([]);

  const [formValues, setFormValues] = useState({
    state: null,
    district: null,
    subDistrict: null,
    area: null,
    service: null,
  });

  const [isDataLoading, setIsDataLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLocationLoading, setIsLocationLoading] = useState(false);

  const fetchLiveUserData = useCallback(async id => {
    if (!id) {
      return;
    }
    try {
      const response = await axios.get(`${config.BASE_URL}/api/users/${id}?populate=*`, {
        headers: { Authorization: `Bearer ${config.SearchToken}` },
      });
      setLiveUserData(response.data);
    } catch (error) {
      console.error('Error fetching user data:', error);
    }
  }, []);

  const fetchStates = useCallback(async () => {
    try {
      const res = await axios.get(`${config.BASE_URL}/api/all-state-lists`, {
        headers: { Authorization: `Bearer ${config.SearchToken}` },
      });
      const uniqueStates = [
        ...new Map(
          res.data.data.map(item => [item.attributes.STATE_NAME, item.attributes])
        ).values(),
      ];
      setStates(uniqueStates);
    } catch (error) {
      console.error('Error fetching states:', error);
    }
  }, []);

  const fetchServices = useCallback(async () => {
    try {
      const response = await axios.get(`${config.BASE_URL}/api/services`, {
        headers: { Authorization: `Bearer ${config.SearchToken}` },
      });
      setServices(response.data.data.map(item => item.attributes));
    } catch (error) {
      console.error('Error fetching services:', error);
    }
  }, []);

  useEffect(() => {
    const initialize = async () => {
      setIsDataLoading(true);
      try {
        const storedUserId = await AsyncStorage.getItem('UserID');
        if (storedUserId) {
          const parsedId = JSON.parse(storedUserId);
          setUserId(parsedId);
          await Promise.all([
            fetchLiveUserData(parsedId),
            fetchStates(),
            fetchServices(),
          ]);
        }
      } catch (error) {
        console.error('Initialization error:', error);
        Alert.alert('Error', 'Could not load your profile.');
      } finally {
        setIsDataLoading(false);
      }
    };
    initialize();
  }, [fetchLiveUserData, fetchServices, fetchStates]);

  const fetchDistricts = async stateName => {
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
      setDistricts(uniqueDistricts);
    } catch (error) {
      console.error('Error fetching districts:', error);
    }
  };

  const fetchSubDistrictsAndAreas = async (stateName, districtName) => {
    setIsLocationLoading(true);
    const endpoint = STATE_TO_ENDPOINT[stateName];
    if (!endpoint) {
      Alert.alert('Error', `No endpoint found for state: ${stateName}`);
      setIsLocationLoading(false);
      return;
    }

    const url = `${config.LOCATION_URL}/api/${endpoint}?filters[STATE_NAME][$eq]=${stateName}&filters[DISTRICT_NAME][$eq]=${districtName}`;
    try {
      const response = await axios.get(url, {
        headers: { Authorization: `Bearer ${config.Universal}` },
      });
      const allData = response.data?.data || [];
      const allApiList = allData.map(item => ({ id: item.id, ...item.attributes }));
      setAllLocationsFromApi(allApiList);

      const uniqueSubDistricts = [
        ...new Map(allApiList.map(item => [item.SUB_DISTRICT_NAME, item])).values(),
      ];
      uniqueSubDistricts.sort((a, b) =>
        a.SUB_DISTRICT_NAME.localeCompare(b.SUB_DISTRICT_NAME)
      );
      setSubDistricts(uniqueSubDistricts);
    } catch (error) {
      console.error('An error occurred during location fetch:', error);
      Alert.alert('Error', 'Could not fetch location data.');
    } finally {
      setIsLocationLoading(false);
    }
  };

  const handleValueChange = (field, value) => {
    setFormValues(prev => ({ ...prev, [field]: value }));

    if (field === 'state') {
      setDistricts([]);
      setSubDistricts([]);
      setAreas([]);
      setAllLocationsFromApi([]);
      setFormValues(prev => ({
        ...prev,
        district: null,
        subDistrict: null,
        area: null,
      }));
      fetchDistricts(value);
    }
    if (field === 'district') {
      setSubDistricts([]);
      setAreas([]);
      setAllLocationsFromApi([]);
      setFormValues(prev => ({ ...prev, subDistrict: null, area: null }));
      fetchSubDistrictsAndAreas(formValues.state, value);
    }
    if (field === 'subDistrict') {
      const filteredAreas = allLocationsFromApi.filter(
        loc => loc.SUB_DISTRICT_NAME === value && loc.Area_Name
      );
      const uniqueAreas = [
        ...new Map(filteredAreas.map(item => [item.Area_Name, item])).values(),
      ];
      uniqueAreas.sort((a, b) => a.Area_Name.localeCompare(b.Area_Name));
      setAreas(uniqueAreas);
    }
  };

  const handleFormSubmit = async () => {
    const { state, district, subDistrict, area, service } = formValues;
    if (!state || !district || !subDistrict || !service) {
      Alert.alert(
        'Incomplete Form',
        'Please select a state, district, city, and business.'
      );
      return;
    }
    setIsSubmitting(true);

    const isUpdating = !!liveUserData?.area_business;
    const url = isUpdating
      ? `${config.BASE_URL}/api/area-businesses/${liveUserData.area_business.id}`
      : `${config.BASE_URL}/api/area-businesses?populate=*`;

    const method = isUpdating ? 'PUT' : 'POST';

    const payload = {
      data: {
        STATE_NAME: state,
        DISTRICT_NAME: district,
        SUB_DISTRICT_NAME: subDistrict,
        Area_Name: area,
        clientServiceName: service,
        user: userId,
      },
    };

    try {
      await axios({
        url,
        method,
        data: payload,
        headers: { Authorization: `Bearer ${config.SearchToken}` },
      });
      Alert.alert(
        'Success!',
        `Your location has been ${isUpdating ? 'updated' : 'added'}.`
      );
      fetchLiveUserData(userId);
    } catch (error) {
      console.error('Submission error:', error.response?.data || error.message);
      Alert.alert('Error', 'Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderLocationForm = () => (
    <View style={[styles.card, SHADOWS.card]}>
      <View style={styles.sectionHeaderRow}>
        <Text style={styles.cardHeader}>
          {liveUserData?.area_business
            ? 'Update Your Location'
            : 'Step 1: Add Your Location'}
        </Text>
        <TouchableOpacity
          onPress={() => setIsLocationVisible(prev => !prev)}
          style={styles.toggleButton}
          activeOpacity={0.85}
        >
          <Text style={styles.toggleButtonText}>
            {isLocationVisible ? 'Hide ▲' : 'Show ▼'}
          </Text>
        </TouchableOpacity>
      </View>

      {isLocationVisible && (
        <View style={styles.formBody}>
          <Dropdown
            style={styles.dropdown}
            data={states}
            labelField="STATE_NAME"
            valueField="STATE_NAME"
            placeholder="Select State"
            value={formValues.state}
            onChange={item => handleValueChange('state', item.STATE_NAME)}
            search
            searchPlaceholder="Search state..."
            {...dropdownStyles}
          />
          <Dropdown
            style={[styles.dropdown, !formValues.state && styles.dropdownDisabled]}
            data={districts}
            labelField="DISTRICT_NAME"
            valueField="DISTRICT_NAME"
            placeholder="Select District"
            value={formValues.district}
            onChange={item => handleValueChange('district', item.DISTRICT_NAME)}
            disable={!formValues.state}
            search
            searchPlaceholder="Search district..."
            {...dropdownStyles}
          />
          <View>
            <Dropdown
              style={[
                styles.dropdown,
                (!formValues.district || isLocationLoading) && styles.dropdownDisabled,
              ]}
              data={subDistricts}
              labelField="SUB_DISTRICT_NAME"
              valueField="SUB_DISTRICT_NAME"
              placeholder="Select City / Sub District"
              value={formValues.subDistrict}
              onChange={item =>
                handleValueChange('subDistrict', item.SUB_DISTRICT_NAME)
              }
              disable={!formValues.district || isLocationLoading}
              search
              searchPlaceholder="Search city..."
              {...dropdownStyles}
            />
            {isLocationLoading && (
              <ActivityIndicator style={styles.inlineLoader} color={COLORS.primary} />
            )}
          </View>
          <Dropdown
            style={[styles.dropdown, !formValues.subDistrict && styles.dropdownDisabled]}
            data={areas}
            labelField="Area_Name"
            valueField="Area_Name"
            placeholder="Select Village / Area (Optional)"
            value={formValues.area}
            onChange={item => handleValueChange('area', item.Area_Name)}
            disable={!formValues.subDistrict}
            search
            searchPlaceholder="Search area..."
            {...dropdownStyles}
          />
          <Dropdown
            style={[styles.dropdown, !formValues.state && styles.dropdownDisabled]}
            data={services}
            labelField="Service_Name"
            valueField="Service_Name"
            placeholder="Select Your Business"
            value={formValues.service}
            onChange={item => handleValueChange('service', item.Service_Name)}
            disable={!formValues.state}
            search
            searchPlaceholder="Search business..."
            {...dropdownStyles}
          />

          <TouchableOpacity
            style={[
              styles.submitButton,
              (isSubmitting || !formValues.subDistrict) && styles.submitButtonDisabled,
            ]}
            activeOpacity={0.85}
            onPress={handleFormSubmit}
            disabled={isSubmitting || !formValues.subDistrict}
          >
            {isSubmitting ? (
              <ActivityIndicator color={COLORS.white} />
            ) : (
              <Text style={styles.submitButtonText}>
                {liveUserData?.area_business ? 'Update Location' : 'Submit Location'}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      )}
    </View>
  );

  const renderCurrentInfo = () => {
    const business = liveUserData?.area_business;
    if (!business) {
      return null;
    }

    return (
      <View style={[styles.card, SHADOWS.card]}>
        <Text style={[styles.cardHeader, styles.currentInfoTitle]}>
          Your Current Business Info
        </Text>
        <InfoRow
          icon="briefcase-outline"
          label="Business"
          value={business.clientServiceName}
        />
        <InfoRow icon="map-outline" label="State" value={business.STATE_NAME} />
        <InfoRow
          icon="map-outline"
          label="District"
          value={business.DISTRICT_NAME}
        />
        <InfoRow
          icon="business-outline"
          label="City"
          value={business.SUB_DISTRICT_NAME}
        />
        {business.Area_Name ? (
          <InfoRow icon="location-outline" label="Area" value={business.Area_Name} />
        ) : null}
      </View>
    );
  };

  if (isDataLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Loading Your Profile...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.headerTitle}>Business Location & Gallery</Text>
      <Text style={styles.headerSubtitle}>
        Hello, {liveUserData?.fullname || 'User'}!
      </Text>

      {renderLocationForm()}
      {renderCurrentInfo()}
      <BusinessImageScreen
        liveUserData={liveUserData}
        userId={userId}
        fetchLiveUserData={fetchLiveUserData}
      />
    </ScrollView>
  );
}

const dropdownStyles = {
  placeholderStyle: { fontSize: SIZES.font, color: COLORS.textMuted },
  selectedTextStyle: { fontSize: SIZES.font, color: COLORS.text, fontWeight: '600' },
  inputSearchStyle: { height: 40, fontSize: SIZES.font, color: COLORS.text },
  itemTextStyle: { color: COLORS.text, fontSize: SIZES.font },
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    padding: 14,
    paddingBottom: 40,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  loadingText: {
    marginTop: 14,
    fontSize: SIZES.h3,
    color: COLORS.textMuted,
  },
  headerTitle: {
    fontSize: SIZES.h1,
    fontWeight: '800',
    color: COLORS.navy,
    marginBottom: 2,
  },
  headerSubtitle: {
    fontSize: 14,
    color: COLORS.textMuted,
    marginBottom: 14,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardHeader: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.navy,
    flex: 1,
    marginRight: 8,
  },
  currentInfoTitle: {
    marginBottom: 10,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  formBody: {
    marginTop: 14,
  },
  dropdown: {
    height: 48,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    marginBottom: 12,
    backgroundColor: COLORS.background,
  },
  dropdownDisabled: {
    opacity: 0.6,
  },
  inlineLoader: {
    position: 'absolute',
    right: 40,
    top: 12,
  },
  submitButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 13,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  submitButtonDisabled: {
    backgroundColor: COLORS.textMuted,
    opacity: 0.7,
  },
  submitButtonText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '700',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.disabled,
  },
  infoIcon: {
    marginRight: 8,
  },
  infoLabel: {
    fontSize: SIZES.font,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  infoValue: {
    fontSize: SIZES.font,
    color: COLORS.text,
    flex: 1,
    fontWeight: '500',
  },
  toggleButton: {
    backgroundColor: COLORS.primaryLight,
    borderWidth: 1,
    borderColor: '#FED7AA',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: RADIUS.pill,
  },
  toggleButtonText: {
    color: COLORS.navy,
    fontSize: 12.5,
    fontWeight: '700',
  },
});

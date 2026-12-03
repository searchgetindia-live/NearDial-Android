import React, { useState, useEffect, useContext, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
  Linking,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { AppContextScreen } from '../useContextScr/AppContextScreen';
import config from '../../config';
import axios from 'axios';
import { COLORS, RADIUS, SHADOWS } from '../theme/appTheme';

const formatDate = dateStr => {
  if (!dateStr) {
    return 'NA';
  }
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

export default function Enquiry() {
  const { userProfile } = useContext(AppContextScreen);
  const LoginNo = userProfile?.username;

  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [enquiryList, setEnquiryList] = useState([]);

  const fetchEnquiries = useCallback(
    async (isRefresh = false) => {
      if (!LoginNo) {
        return;
      }

      isRefresh ? setRefreshing(true) : setLoading(true);

      try {
        const url = `${config.BASE_URL}/api/enquiry-data-apis?filters[enquiry_service_provider_user_no][$eq]=${LoginNo}`;
        const res = await axios.get(url, {
          headers: {
            Authorization: `Bearer ${config.SearchToken}`,
          },
        });

        const sortedData = (res.data?.data || []).sort(
          (a, b) =>
            new Date(b.attributes.publishedAt) - new Date(a.attributes.publishedAt)
        );

        setEnquiryList(sortedData);
      } catch (err) {
        console.log('FETCH ERROR:', err?.response || err);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [LoginNo]
  );

  useEffect(() => {
    fetchEnquiries();
  }, [fetchEnquiries]);

  const onRefresh = useCallback(() => {
    fetchEnquiries(true);
  }, [fetchEnquiries]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Loading enquiries...</Text>
      </View>
    );
  }

  if (!enquiryList.length) {
    return (
      <ScrollView
        contentContainerStyle={styles.center}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[COLORS.primary]}
          />
        }
      >
        <Ionicons name="mail-open-outline" size={54} color={COLORS.border} />
        <Text style={styles.emptyText}>No enquiries found</Text>
        <Text style={styles.emptySubText}>Pull down to refresh</Text>
      </ScrollView>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          colors={[COLORS.primary]}
        />
      }
    >
      {enquiryList.map(item => {
        const e = item.attributes;

        return (
          <View key={item.id} style={[styles.card, SHADOWS.card]}>
            <View style={styles.header}>
              <Text style={styles.name}>{e.enquiry_user_name}</Text>
              <View style={styles.datePill}>
                <Text style={styles.date}>{formatDate(e.publishedAt)}</Text>
              </View>
            </View>

            <View style={styles.row}>
              <Text style={styles.label}>Mobile</Text>
              <TouchableOpacity
                onPress={() => e.enquiry_mo_no && Linking.openURL(`tel:${e.enquiry_mo_no}`)}
              >
                <Text style={[styles.value, styles.phoneValue]}>{e.enquiry_mo_no}</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.row}>
              <Text style={styles.label}>Email</Text>
              <Text style={styles.value}>{e.enquiry_email}</Text>
            </View>

            <View style={styles.row}>
              <Text style={styles.label}>Service</Text>
              <Text style={styles.value}>{e.enquiry_service_name}</Text>
            </View>

            <View style={styles.messageBox}>
              <Text style={styles.messageLabel}>Enquiry Message</Text>
              <Text style={styles.messageText}>{e.about_enquiry}</Text>
            </View>
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    padding: 12,
    paddingBottom: 28,
  },
  center: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  loadingText: {
    marginTop: 10,
    color: COLORS.textMuted,
    fontSize: 14,
  },
  emptyText: {
    marginTop: 12,
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.text,
  },
  emptySubText: {
    marginTop: 4,
    fontSize: 13,
    color: COLORS.textMuted,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 15,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.disabled,
  },
  name: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.navy,
    flex: 1,
    marginRight: 8,
  },
  datePill: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
  },
  date: {
    fontSize: 11.5,
    fontWeight: '600',
    color: COLORS.primaryDark,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 7,
  },
  label: {
    fontSize: 13.5,
    color: COLORS.textMuted,
    fontWeight: '500',
  },
  value: {
    fontSize: 13.5,
    color: COLORS.text,
    fontWeight: '600',
    maxWidth: '68%',
    textAlign: 'right',
  },
  phoneValue: {
    color: COLORS.secondary,
    textDecorationLine: 'underline',
  },
  messageBox: {
    marginTop: 8,
    backgroundColor: COLORS.background,
    padding: 12,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  messageLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  messageText: {
    fontSize: 14,
    color: COLORS.text,
    lineHeight: 20,
  },
});

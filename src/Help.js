import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Linking,
  Image,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import userProfileIMG from '../assets/whatsApp-icon.png';
import { COLORS, RADIUS, SHADOWS } from './theme/appTheme';

export default function Help() {
  const enquiryURL = 'https://neardials.in/enquiry/';

  const handleOpenSupport = async () => {
    try {
      await Linking.openURL(enquiryURL);
    } catch (error) {
      Alert.alert('Error', 'Unable to open support page.');
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.heroCard}>
        <View style={styles.heroIconWrap}>
          <Ionicons name="headset-outline" size={32} color={COLORS.primary} />
        </View>
        <Text style={styles.heroTitle}>Help & Enquiry</Text>
        <Text style={styles.heroSubtitle}>
          We are here to assist you with listings, account setup, and enquiries.
        </Text>
      </View>

      <View style={[styles.card, SHADOWS.card]}>
        <Text style={styles.sectionTitle}>Contact Support Team</Text>
        <Text style={styles.text}>
          If you need help, please contact our support team by tapping the button below.
        </Text>
        <Text style={styles.hindiText}>
          यदि आपको सहायता की आवश्यकता है, तो कृपया नीचे दिए गए बटन पर क्लिक करके हमारी सहायता टीम से संपर्क करें।
        </Text>

        <TouchableOpacity
          style={styles.supportButton}
          activeOpacity={0.85}
          onPress={handleOpenSupport}
        >
          <Image source={userProfileIMG} style={styles.iconImage} />
          <Text style={styles.supportButtonText}>Open Support / Enquiry</Text>
          <Ionicons name="open-outline" size={18} color={COLORS.white} />
        </TouchableOpacity>
      </View>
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
  heroCard: {
    backgroundColor: COLORS.navy,
    borderRadius: RADIUS.lg,
    padding: 22,
    alignItems: 'center',
    marginBottom: 16,
    borderBottomWidth: 3,
    borderBottomColor: COLORS.primary,
  },
  heroIconWrap: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  heroTitle: {
    color: COLORS.white,
    fontSize: 20,
    fontWeight: '800',
  },
  heroSubtitle: {
    color: '#CBD5E1',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 19,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.navy,
    marginBottom: 10,
  },
  text: {
    color: COLORS.textSecondary,
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 8,
  },
  hindiText: {
    color: COLORS.textSecondary,
    fontSize: 14,
    lineHeight: 22,
    marginBottom: 18,
  },
  supportButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.secondary,
    borderRadius: RADIUS.pill,
    paddingVertical: 13,
    paddingHorizontal: 18,
  },
  iconImage: {
    width: 24,
    height: 24,
    resizeMode: 'contain',
    marginRight: 10,
  },
  supportButtonText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '700',
    marginRight: 8,
  },
});

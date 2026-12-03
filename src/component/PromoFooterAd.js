import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { openWhatsAppChat } from '../services/adsService';
import { COLORS } from '../theme/appTheme';

/**
 * Compact promotional footer banner showing business name and a WhatsApp action icon.
 */
export default function PromoFooterAd({ ad, onPress }) {
  const insets = useSafeAreaInsets();

  if (!ad) {
    return null;
  }

  return (
    <View
      style={[
        styles.footerAdWrapper,
        { paddingBottom: insets.bottom > 0 ? insets.bottom : 8 },
      ]}
    >
      <TouchableOpacity
        style={styles.footerPromoCard}
        activeOpacity={0.9}
        onPress={onPress}
      >
        <View style={styles.footerPromoAccent} />
        <Text style={styles.footerPromoName} numberOfLines={2}>
          {ad.businessName}
        </Text>

        <TouchableOpacity
          style={styles.footerWhatsappIconBtn}
          activeOpacity={0.85}
          onPress={() => openWhatsAppChat(ad.whatsappNumber, ad.businessName)}
          accessibilityLabel="Chat on WhatsApp"
        >
          <Ionicons name="logo-whatsapp" size={18} color={COLORS.white} />
        </TouchableOpacity>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  footerAdWrapper: {
    width: '100%',
    backgroundColor: COLORS.white,
    paddingHorizontal: 10,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  footerPromoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.navy,
    borderRadius: 14,
    paddingVertical: 10,
    paddingRight: 12,
    paddingLeft: 0,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#1e40af',
    elevation: 6,
    shadowColor: '#0f172a',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.22,
    shadowRadius: 6,
  },
  footerPromoAccent: {
    width: 6,
    alignSelf: 'stretch',
    backgroundColor: '#f27b21',
    marginRight: 12,
  },
  footerPromoName: {
    flex: 1,
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '700',
    marginRight: 12,
    lineHeight: 20,
  },
  footerWhatsappIconBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.whatsapp,
    borderWidth: 1.5,
    borderColor: '#86EFAC',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: COLORS.whatsapp,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
  },
});

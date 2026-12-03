import React, { useContext } from 'react';
import { Text, View, Image, StyleSheet } from 'react-native';
import {
  DrawerContentScrollView,
  DrawerItemList,
} from '@react-navigation/drawer';
import { AppContextScreen } from './useContextScr/AppContextScreen';
import { COLORS } from './theme/appTheme';

const CustomeDrawer = props => {
  const { userProfile, userLive } = useContext(AppContextScreen);

  return (
    <View style={styles.container}>
      {/* Compact Brand Strip */}
      <View style={styles.headerContainer}>
        <Text style={styles.brandTitle}>NearDial</Text>
        <Text style={styles.brandSubtitle} numberOfLines={1}>
          {userLive && userProfile?.fullname
            ? `Welcome, ${userProfile.fullname}`
            : 'Find local services near you'}
        </Text>
      </View>

      <DrawerContentScrollView
        {...props}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <DrawerItemList {...props} />
      </DrawerContentScrollView>

      {/* Logo at Bottom */}
      <View style={styles.footerContainer}>
        <Image
          source={require('../assets/SGI-logo.png')}
          style={styles.logo}
          resizeMode="contain"
        />
      </View>
    </View>
  );
};

export default CustomeDrawer;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },
  headerContainer: {
    backgroundColor: COLORS.navy,
    paddingTop: 18,
    paddingBottom: 14,
    paddingHorizontal: 18,
    borderBottomWidth: 3,
    borderBottomColor: COLORS.primary,
  },
  brandTitle: {
    color: COLORS.white,
    fontSize: 19,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  brandSubtitle: {
    color: '#CBD5E1',
    fontSize: 12,
    marginTop: 2,
  },
  scrollContent: {
    paddingTop: 6,
    paddingBottom: 6,
    paddingStart: 4,
    paddingLeft: 4,
    paddingEnd: 6,
  },
  footerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  logo: {
    height: 85,
    width: 130,
  },
});

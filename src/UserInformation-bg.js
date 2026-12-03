import React, { useState } from 'react';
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
  StatusBar
} from 'react-native';
import config from '../config';
import userProfilePlaceholder from '../assets/userProfile.png';
import Ionicons from 'react-native-vector-icons/Ionicons';
import LottieView from 'lottie-react-native';
import { BannerAd, BannerAdSize, TestIds } from 'react-native-google-mobile-ads';

// --- DESIGN CONSTANTS ---
const { width } = Dimensions.get('window');
const COLORS = {
  primary: '#f38c45',
  secondary: '#1e8742',
  white: '#FFF',
  black: '#000',
  lightGray: '#f8f9fa',
  gray: '#6c757d',
  border: '#dee2e6',
};
const SIZES = {
  base: 8,
  font: 14,
  h1: 24,
  h2: 18,
  h3: 16,
};
// --- END DESIGN CONSTANTS ---

export default function UserInformation({ route }) {
  // Simplified data access for cleaner code
  const { item } = route.params;
  const user = item?.attributes?.user?.data?.attributes;
  const business = item?.attributes;

  const [modalVisible, setModalVisible] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  // ✅ Banner Ad Unit ID
        // const adUnitId = __DEV__ ? TestIds.BANNER  : 'ca-app-pub-1131325838607904/5410127746';

  const adUnitId = 'ca-app-pub-1131325838607904/5410127746';


  const openImageModal = (imageUri) => {
    if (!imageUri) return;
    setSelectedImage(imageUri);
    setModalVisible(true);
  };



  // UPDATED: A helper component for each line of address info, now with a style for 50% width
  const InfoRow = ({ icon, text, isHalfWidth = false }) => {
    if (!text) return null;
    return (
      <View style={[styles.infoRow, isHalfWidth && styles.infoRowHalf]}>
        <Ionicons name={icon} size={20} color={COLORS.secondary} />
        <Text style={styles.infoText}>{text}</Text>
      </View>
    );
  };

  const GalleryImage = ({ imageURL }) => {
    if (!imageURL) return null;
    const fullUri = `${config.BASE_URL}${imageURL}`;
    return (
      <TouchableOpacity onPress={() => openImageModal(fullUri)}>
        <Image style={styles.galleryImage} source={{ uri: fullUri }} />
      </TouchableOpacity>
    );
  };

  // --- MAIN RENDERED JSX ---
  return (
    <>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.lightGray} />
      <ScrollView style={styles.container}>

        {/* --- 1. HEADER SECTION --- */}
        <View style={styles.headerContainer}>
          <Image
            style={styles.profileImage}
            source={user?.profileimgURL ? { uri: `${config.BASE_URL}${user.profileimgURL}` } : userProfilePlaceholder}
          />
          <Text style={styles.userName}>{user?.fullname || 'Business User'}</Text>
          <Text style={styles.rating}>⭐⭐⭐☆☆</Text>
          {user?.Status === true && (
            <View style={styles.verifiedBadge}>
              <Ionicons name="shield-checkmark" size={14} color={COLORS.white} />
              <Text style={styles.verifiedText}>Verified</Text>
            </View>
          )}
        </View>

        {/* --- 2. CALL BUTTON SECTION --- */}
        <View style={styles.callButtonContainer}>
          <TouchableOpacity style={styles.callButton} onPress={() => Linking.openURL(`tel:${user?.username}`)}>
            {/* <Ionicons name="call" size={22} color={COLORS.white} /> */}
            <LottieView
              source={require('../assets/calling.json')}
              autoPlay
              loop
              style={{  width: 100, height: 100, marginRight: 10}}
            />
            <Text style={styles.callButtonText}>Call Now</Text>
          </TouchableOpacity>
        </View>

        {/* --- 3. CONTACT & LOCATION CARD --- */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Contact & Location</Text>
          {/* Service Name takes full width */}
          <InfoRow icon="briefcase-outline" text={business?.clientServiceName} />

          {/* UPDATED: Address details in a two-column layout */}
          <View style={styles.infoRowContainer}>
            <InfoRow icon="map-outline" text={business?.STATE_NAME} isHalfWidth={true} />
            <InfoRow icon="map-outline" text={business?.DISTRICT_NAME} isHalfWidth={true} />
            <InfoRow icon="business-outline" text={business?.SUB_DISTRICT_NAME} isHalfWidth={true} />
            <InfoRow icon="location-outline" text={business?.Area_Name} isHalfWidth={true} />
          </View>
        </View>

        {/* --- 4. ABOUT SECTION --- */}
        {user?.Description && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>About</Text>
            <Text style={styles.descriptionText}>
              {user.Description}
            </Text>
          </View>
        )}

        {/* --- 5. BUSINESS GALLERY CARD --- */}
        {(business?.BusinessImgoneURL || business?.BusinessImgtwoURL) && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Business Gallery</Text>
            <View style={styles.galleryContainer}>
              <GalleryImage imageURL={business.BusinessImgoneURL} />
              <GalleryImage imageURL={business.BusinessImgtwoURL} />
            </View>
          </View>
        )}

       
                              <View style={styles.bannerContainer}>
                                <BannerAd
                                  unitId={adUnitId}
                                  // size={BannerAdSize.FULL_BANNER}
                                  size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
                                  // requestOptions={{ requestNonPersonalizedAdsOnly: true,}}
                                />
                              </View>

      </ScrollView>

      {/* --- IMAGE MODAL --- */}
      <Modal visible={modalVisible} transparent={true} animationType="fade" onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalBackground}>
          <Image style={styles.fullscreenImage} source={{ uri: selectedImage }} />
          <TouchableOpacity style={styles.closeButton} onPress={() => setModalVisible(false)}>
            <Ionicons name="close" size={30} color={COLORS.white} />
          </TouchableOpacity>
        </View>
      </Modal>
    </>
  );
}

// --- UPDATED STYLESHEET TO MATCH YOUR LAYOUT ---
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.lightGray,
  },
  headerContainer: {
    backgroundColor: COLORS.white,
    alignItems: 'center',
    paddingTop: SIZES.base * 3,
    paddingBottom: SIZES.base * 2,
  },
  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 4,
    borderColor: COLORS.secondary,
    marginBottom: SIZES.base * 1.5,
  },
  userName: {
    fontSize: SIZES.h1,
    fontWeight: 'bold',
    color: COLORS.black,
    textAlign: 'center',
  },
  verifiedBadge: {
    position: 'absolute',
    top: SIZES.base * 3 + 90, // Positioned below the image
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.secondary,
    paddingHorizontal: SIZES.base * 1.5,
    paddingVertical: SIZES.base / 2,
    borderRadius: 20,
  },
  verifiedText: {
    color: '#000',
    fontSize: SIZES.font,
    marginLeft: SIZES.base,
    fontWeight: '600',
  },
 

  card: {
    marginTop:10,
    backgroundColor: COLORS.white,
    borderRadius: SIZES.base,
    marginHorizontal: SIZES.base * 2,
    marginBottom: SIZES.base * 2,
    padding: SIZES.base * 2,
  },
  cardTitle: {
    fontSize: SIZES.h2,
    fontWeight: '600',
    color: COLORS.black,
    marginBottom: SIZES.base * 1.5,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingBottom: SIZES.base,
  },
  descriptionText: {
    fontSize: SIZES.font,
    color: COLORS.gray,
    lineHeight: 22,
  },
  // UPDATED: Styles for the two-column layout
  infoRowContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap', // This allows items to wrap to the next line
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SIZES.base,
  },
  infoRowHalf: {
    width: '50%', // Each item takes up half the width
  },
  infoText: {
    fontSize: SIZES.h3,
    color: COLORS.black,
    marginLeft: SIZES.base,
    flexShrink: 1, // Allows text to wrap within its container
  },
  galleryContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    gap: SIZES.base,
  },
  galleryImage: {
    width: (width / 2) - (SIZES.base * 4),
    height: (width / 2) - (SIZES.base * 4),
    borderRadius: SIZES.base,
  },
  modalBackground: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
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
    padding: SIZES.base,
  },
  callButtonContainer: {
 
  paddingVertical: 10,
  alignItems: 'center',
  borderBottomLeftRadius: 30,
  borderBottomRightRadius: 30,
  backgroundColor: '#fff',
},

callButton: {
  width: '90%',
  height: 60,
  backgroundColor: '#eeb859', // call green
  borderRadius: 32, // pill shape
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',

  elevation: 8,
  shadowColor: '#c7ebd4ff',
  shadowOffset: { width: 0, height: 6 },
  shadowOpacity: 0.45,
  shadowRadius: 8,
},

callButtonText: {
  color: COLORS.white,
  fontSize: 18,
  fontWeight: '600',
  letterSpacing: 0.5,
},
bannerContainer: {
    
    alignSelf: 'center',
    backgroundColor:'#fff',
    width: '100%',
    minHeight: 65, // Ad load hone tak space reserved rahegi
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginTop: 10, // List aur ad ke beech thoda gap
    marginBottom: 10, // Screen ke bottom se thoda gap
    alignSelf: 'center',
      
  },

});
import React, { useState, useEffect, useContext, useCallback } from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  TextInput,
  Alert,
  Modal,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ImagePicker from 'react-native-image-crop-picker';
import LottieView from 'lottie-react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';

import { AppContextScreen } from '../useContextScr/AppContextScreen';
import config from '../../config';
import userProfilePlaceholder from '../../assets/userProfile.png';
import { COLORS, RADIUS, SHADOWS } from '../theme/appTheme';

const { width } = Dimensions.get('window');

const ProfileTab = () => {
  const { userProfile, setUserProfile } = useContext(AppContextScreen);

  const [userId, setUserId] = useState(null);
  const [fullName, setFullName] = useState('');
  const [description, setDescription] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);

  useEffect(() => {
    const loadUserId = async () => {
      const storedId = await AsyncStorage.getItem('UserID');
      if (storedId) {
        setUserId(JSON.parse(storedId));
      }
    };
    loadUserId();
  }, []);

  const fetchProfile = useCallback(
    async id => {
      try {
        const res = await axios.get(
          `${config.BASE_URL}/api/users/${id}?populate=deep`,
          {
            headers: {
              Authorization: `Bearer ${config.SearchToken}`,
            },
          }
        );
        setUserProfile(res.data);
      } catch (e) {
        Alert.alert('Error', 'Failed to load profile');
      }
    },
    [setUserProfile]
  );

  useEffect(() => {
    if (userId) {
      fetchProfile(userId);
    }
  }, [userId, fetchProfile]);

  useEffect(() => {
    if (!userProfile) {
      return;
    }
    setFullName(userProfile.fullname || '');
    setDescription(userProfile.Description || '');
  }, [userProfile]);

  const isChanged =
    fullName !== userProfile?.fullname ||
    description !== userProfile?.Description;

  const handleUpdateProfile = async () => {
    if (!isChanged) {
      return;
    }

    setIsUpdating(true);
    try {
      await axios.put(
        `${config.BASE_URL}/api/users/${userId}`,
        {
          fullname: fullName,
          Description: description,
        },
        {
          headers: {
            Authorization: `Bearer ${config.SearchToken}`,
          },
        }
      );

      setUserProfile(prev => ({
        ...prev,
        fullname: fullName,
        Description: description,
      }));

      Alert.alert('Success', 'Profile updated successfully');
    } catch (e) {
      Alert.alert('Error', 'Profile update failed');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleImageUpload = async () => {
    try {
      const image = await ImagePicker.openPicker({
        width: 300,
        height: 300,
        cropping: false,
        compressImageQuality: 0.3,
        mediaType: 'photo',
      });

      setIsUploadingImage(true);

      const formData = new FormData();
      formData.append('files', {
        uri: image.path,
        type: image.mime,
        name: `profile_${userId}.jpg`,
      });

      const uploadRes = await axios.post(`${config.BASE_URL}/api/upload`, formData, {
        headers: {
          Authorization: `Bearer ${config.SearchToken}`,
          'Content-Type': 'multipart/form-data',
        },
      });

      const imageUrl = uploadRes.data[0].url;

      await axios.put(
        `${config.BASE_URL}/api/users/${userId}`,
        { profileimgURL: imageUrl },
        {
          headers: {
            Authorization: `Bearer ${config.SearchToken}`,
          },
        }
      );

      setUserProfile(prev => ({
        ...prev,
        profileimgURL: imageUrl,
      }));

      Alert.alert('Success', 'Profile image updated');
    } catch (e) {
      if (e.code !== 'E_PICKER_CANCELLED') {
        Alert.alert('Error', 'Image upload failed');
      }
    } finally {
      setIsUploadingImage(false);
    }
  };

  return (
    <>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* PROFILE IMAGE */}
        <View style={styles.profileImageContainer}>
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => setIsModalVisible(true)}
          >
            <Image
              source={
                userProfile?.profileimgURL
                  ? { uri: `${config.BASE_URL}${userProfile.profileimgURL}` }
                  : userProfilePlaceholder
              }
              style={styles.profileImage}
            />
          </TouchableOpacity>

          {!isUploadingImage ? (
            <TouchableOpacity
              style={styles.editButton}
              activeOpacity={0.85}
              onPress={handleImageUpload}
            >
              <Ionicons name="camera" size={20} color={COLORS.white} />
            </TouchableOpacity>
          ) : (
            <LottieView
              source={require('../../assets/searchgetindia-animation.json')}
              autoPlay
              loop
              style={styles.uploadLottie}
            />
          )}
        </View>

        {/* DETAILS CARD */}
        <View style={[styles.card, SHADOWS.card]}>
          <Text style={styles.cardHeader}>Business Profile Details</Text>

          <Text style={styles.inputLabel}>Full Name</Text>
          <TextInput
            style={styles.input}
            value={fullName}
            onChangeText={setFullName}
            placeholder="Enter business or full name"
            placeholderTextColor={COLORS.textMuted}
          />

          <Text style={styles.inputLabel}>Mobile Number</Text>
          <TextInput
            style={styles.inputDisabled}
            value={userProfile?.username}
            editable={false}
          />

          <Text style={styles.inputLabel}>Email</Text>
          <TextInput
            style={styles.inputDisabled}
            value={userProfile?.email}
            editable={false}
          />

          <Text style={styles.inputLabel}>About</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={description}
            onChangeText={setDescription}
            placeholder="Describe your services..."
            placeholderTextColor={COLORS.textMuted}
            multiline
            numberOfLines={5}
            textAlignVertical="top"
          />

          <TouchableOpacity
            style={[
              styles.updateButton,
              (!isChanged || isUpdating) && styles.buttonDisabled,
            ]}
            disabled={!isChanged || isUpdating}
            activeOpacity={0.85}
            onPress={handleUpdateProfile}
          >
            {isUpdating ? (
              <ActivityIndicator color={COLORS.white} />
            ) : (
              <Text style={styles.updateButtonText}>Update Profile</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* IMAGE MODAL */}
      <Modal visible={isModalVisible} transparent>
        <View style={styles.modalBackground}>
          <Image
            source={
              userProfile?.profileimgURL
                ? { uri: `${config.BASE_URL}${userProfile.profileimgURL}` }
                : userProfilePlaceholder
            }
            style={styles.fullscreenImage}
          />
          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => setIsModalVisible(false)}
          >
            <Ionicons name="close" size={30} color={COLORS.white} />
          </TouchableOpacity>
        </View>
      </Modal>
    </>
  );
};

export default ProfileTab;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    paddingBottom: 28,
  },
  profileImageContainer: {
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 20,
  },
  profileImage: {
    width: 136,
    height: 136,
    borderRadius: 68,
    borderWidth: 3,
    borderColor: COLORS.primary,
    backgroundColor: COLORS.disabled,
  },
  editButton: {
    position: 'absolute',
    bottom: 2,
    right: width / 2 - 66,
    backgroundColor: COLORS.secondary,
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 2,
    borderColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
  },
  uploadLottie: {
    width: 70,
    height: 70,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 18,
    marginHorizontal: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardHeader: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.navy,
    marginBottom: 14,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  inputLabel: {
    color: COLORS.textSecondary,
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.md,
    padding: 12,
    marginBottom: 14,
    color: COLORS.text,
    fontSize: 14,
  },
  textArea: {
    height: 104,
  },
  inputDisabled: {
    backgroundColor: COLORS.disabled,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: 12,
    marginBottom: 14,
    color: COLORS.textSecondary,
    fontSize: 14,
  },
  updateButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    marginTop: 4,
  },
  buttonDisabled: {
    backgroundColor: COLORS.textMuted,
    opacity: 0.7,
  },
  updateButtonText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '700',
  },
  modalBackground: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.92)',
    justifyContent: 'center',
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

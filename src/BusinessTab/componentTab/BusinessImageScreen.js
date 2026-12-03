import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  Modal,
  ActivityIndicator,
  Alert,
  Dimensions,
  StyleSheet,
} from 'react-native';
import axios from 'axios';
import ImagePicker from 'react-native-image-crop-picker';
import Ionicons from 'react-native-vector-icons/Ionicons';
import config from '../../../config';
import { COLORS, RADIUS, SHADOWS } from '../../theme/appTheme';

const { width } = Dimensions.get('window');

function ImageUploader({
  slot,
  imageUri,
  loadingSlot,
  onUploadPress,
  onDeletePress,
  onViewPress,
}) {
  const isLoading = loadingSlot === slot;

  return (
    <View style={styles.imageWrapper}>
      <View style={styles.imageBox}>
        {imageUri ? (
          <Image
            source={{ uri: `${config.BASE_URL}${imageUri}` }}
            style={styles.imagePreview}
          />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Ionicons name="camera-outline" size={36} color={COLORS.textMuted} />
            <Text style={styles.imagePlaceholderText}>Add Photo</Text>
          </View>
        )}

        <TouchableOpacity
          style={styles.editIcon}
          activeOpacity={0.85}
          onPress={() => onUploadPress(slot, !!imageUri)}
          disabled={isLoading}
        >
          <Ionicons name={imageUri ? 'pencil' : 'add'} size={16} color={COLORS.white} />
        </TouchableOpacity>

        {imageUri && (
          <TouchableOpacity
            style={styles.deleteIcon}
            activeOpacity={0.85}
            onPress={() => onDeletePress(slot)}
            disabled={isLoading}
          >
            <Ionicons name="trash-outline" size={16} color={COLORS.white} />
          </TouchableOpacity>
        )}

        {isLoading && (
          <View style={styles.loaderOverlay}>
            <ActivityIndicator size="large" color={COLORS.secondary} />
          </View>
        )}
      </View>

      {imageUri && (
        <TouchableOpacity
          style={styles.viewButton}
          onPress={() => onViewPress(`${config.BASE_URL}${imageUri}`)}
        >
          <Ionicons name="eye-outline" size={18} color={COLORS.secondary} />
          <Text style={styles.viewText}>View</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

export default function BusinessImageScreen({
  liveUserData,
  userId,
  fetchLiveUserData,
}) {
  const [loadingSlot, setLoadingSlot] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);

  if (!liveUserData?.area_business) {
    return null;
  }
  const business = liveUserData.area_business;

  const pickImageFromGallery = async () => {
    return ImagePicker.openPicker({
      width: 400,
      height: 400,
      cropping: false,
      mediaType: 'photo',
      compressImageQuality: 0.6,
      compressImageMaxWidth: 800,
      compressImageMaxHeight: 800,
    });
  };

  const uploadImage = async (image, imageSlot) => {
    try {
      setLoadingSlot(imageSlot);

      const formData = new FormData();
      formData.append('files', {
        uri: image.path,
        type: image.mime,
        name: `business_${userId}_${Date.now()}.jpg`,
      });

      const uploadResponse = await axios.post(`${config.BASE_URL}/api/upload`, formData, {
        headers: {
          Authorization: `Bearer ${config.SearchToken}`,
          'Content-Type': 'multipart/form-data',
        },
      });

      const imageUrl = uploadResponse?.data?.[0]?.url;
      if (!imageUrl) {
        throw new Error('Invalid upload response');
      }

      await axios.put(
        `${config.BASE_URL}/api/area-businesses/${business.id}`,
        { data: { [imageSlot]: imageUrl } },
        { headers: { Authorization: `Bearer ${config.SearchToken}` } }
      );

      fetchLiveUserData(userId);
      Alert.alert('Success', 'Image uploaded successfully!');
    } catch (error) {
      Alert.alert('Error', 'Image upload failed');
    } finally {
      setLoadingSlot(null);
    }
  };

  const openGallery = async slot => {
    try {
      const image = await pickImageFromGallery();
      await uploadImage(image, slot);
    } catch (e) {
      if (e.code !== 'E_PICKER_CANCELLED') {
        Alert.alert('Error', 'Image selection failed');
      }
    }
  };

  const handleImageUpload = (slot, hasImage) => {
    if (hasImage) {
      Alert.alert('Replace Image?', 'Do you want to replace this image?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Replace', onPress: () => openGallery(slot) },
      ]);
    } else {
      openGallery(slot);
    }
  };

  const deleteImage = slot => {
    Alert.alert('Delete Image?', 'This action cannot be undone', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            setLoadingSlot(slot);
            await axios.put(
              `${config.BASE_URL}/api/area-businesses/${business.id}`,
              { data: { [slot]: null } },
              { headers: { Authorization: `Bearer ${config.SearchToken}` } }
            );
            fetchLiveUserData(userId);
          } catch (error) {
            Alert.alert('Error', 'Failed to delete image');
          } finally {
            setLoadingSlot(null);
          }
        },
      },
    ]);
  };

  const openImageModal = uri => {
    setSelectedImage(uri);
    setModalVisible(true);
  };

  return (
    <>
      <View style={[styles.card, SHADOWS.card]}>
        <Text style={styles.cardHeader}>Step 2: Upload Business Images</Text>

        <View style={styles.imageUploaderContainer}>
          <ImageUploader
            slot="BusinessImgoneURL"
            imageUri={business.BusinessImgoneURL}
            loadingSlot={loadingSlot}
            onUploadPress={handleImageUpload}
            onDeletePress={deleteImage}
            onViewPress={openImageModal}
          />
          <ImageUploader
            slot="BusinessImgtwoURL"
            imageUri={business.BusinessImgtwoURL}
            loadingSlot={loadingSlot}
            onUploadPress={handleImageUpload}
            onDeletePress={deleteImage}
            onViewPress={openImageModal}
          />
        </View>
      </View>

      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalBackground}>
          <Image source={{ uri: selectedImage }} style={styles.fullscreenImage} />
          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => setModalVisible(false)}
          >
            <Ionicons name="close-outline" size={30} color={COLORS.white} />
          </TouchableOpacity>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardHeader: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.navy,
    marginBottom: 14,
  },
  imageUploaderContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  imageWrapper: {
    alignItems: 'center',
  },
  imageBox: {
    width: width * 0.38,
    height: width * 0.38,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderStyle: 'dashed',
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imagePreview: {
    width: '100%',
    height: '100%',
    borderRadius: RADIUS.md,
  },
  imagePlaceholder: {
    alignItems: 'center',
  },
  imagePlaceholderText: {
    marginTop: 6,
    color: COLORS.textMuted,
    fontSize: 12.5,
    fontWeight: '600',
  },
  editIcon: {
    position: 'absolute',
    bottom: -8,
    right: -8,
    backgroundColor: COLORS.secondary,
    borderRadius: 18,
    padding: 7,
    borderWidth: 2,
    borderColor: COLORS.white,
    elevation: 4,
  },
  deleteIcon: {
    position: 'absolute',
    bottom: -8,
    left: -8,
    backgroundColor: COLORS.danger,
    borderRadius: 18,
    padding: 7,
    borderWidth: 2,
    borderColor: COLORS.white,
    elevation: 4,
  },
  viewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
  },
  viewText: {
    marginLeft: 4,
    color: COLORS.secondary,
    fontWeight: '600',
    fontSize: 13,
  },
  loaderOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: RADIUS.md,
  },
  modalBackground: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.92)',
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
  },
});

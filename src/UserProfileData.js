import React, { useState, useEffect, useContext } from 'react';
import { View, StyleSheet, Text, Button, ScrollView, Image, TouchableOpacity, TextInput, Alert, Modal } from 'react-native';
import config from '../config';
import axios from 'axios';
import { AppProvider, AppContextScreen } from './useContextScr/AppContextScreen';
import logo from '../assets/SGI-logo.png';
import userProfileIMG from '../assets/userProfile.png';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ImagePicker from 'react-native-image-crop-picker';
import Ionicons from 'react-native-vector-icons/SimpleLineIcons';
import { StatusBar } from "react-native";

const UserProfileData = ({ navigation }) => {
  
  
  const { userProfile, setUserProfile } = useContext(AppContextScreen);
  

  const [setUserImage, getUserImage] = useState();
  const [newDescription, setNewDescription] = useState('');
  const [deleteImg, setDeleteImg] = useState(null);
  const [userId, setLiveId] = useState();
  const [userFeedMsg, setFeedMsg] = useState();
  const [isModalVisible, setIsModalVisible] = useState(false);

  


  
  useEffect(() => {
    fetchData();
    getUserIDFromStorage();
  }, [navigation ,userId]);

  const getUserIDFromStorage = async () => {
    try {
      const storedUserId = await AsyncStorage.getItem('UserID');
      if (storedUserId !== null) {
        const parsedUserId = JSON.parse(storedUserId);
        setLiveId(parsedUserId);
        console.log('UserID retrieved:', parsedUserId);
      } else {
        console.log('No UserID found in AsyncStorage');
      }
    } catch (error) {
      console.error('Error retrieving UserID from AsyncStorage:', error);
    }
  };


  const fetchData = async () => {
    try { 
      const storedUserId = await AsyncStorage.getItem('UserID');
      if (storedUserId !== null) {
        setLiveId(JSON.parse(storedUserId));
        console.log('UserID retrieved---:', JSON.parse(storedUserId));
      } else {
        console.log('No UserID found in AsyncStorage');
      }

      const response = await fetch(`${config.BASE_URL}/api/users/${userId}populate=*`, {
        headers: {
          'Authorization': 'Bearer ' + config.SearchToken, 
        },
      });

      const result = await response.json();
      console.log("result" ,result)
      setUserProfile(result)
     
      
    } catch (error) {
     
    } 
  };

  

  function handlLocation() {
    navigation.navigate('User Location')
  }

  const selectImage = () => {
    StatusBar.setHidden(true);  // hide bar before opening editor
    var timestamp = new Date().getTime();
    var random = Math.floor(Math.random() * 100);

    ImagePicker.openPicker({
      width: 300,
      height: 400,
      cropping: true,
  cropping: true,
  cropperStatusBarColor: 'black',
  cropperToolbarColor: 'black',
  cropperActiveWidgetColor: '#ff8c00',
  cropperToolbarWidgetColor: '#fff',
  immersiveMode: true,   // 🔥 MAIN FIX
    })
      .then((image) => {
        StatusBar.setHidden(true);
        const formData = new FormData();
        formData.append('files', {
          uri: image.path,
          type: image.mime,
          name: `profile_${timestamp}.jpg`,
        });

        axios.post(`${config.BASE_URL}/api/upload?populate=*`,
          formData, {
          headers: {
            'Authorization': 'Bearer ' + config.SearchToken, // Add user's JWT token
            'Content-Type': 'multipart/form-data',
          },
        })
          .then((response) => {
            const MyImgUrl = response.data[0].url;
            setDeleteImg(response);
            ADDandUpadteImg(MyImgUrl);
          })
          .catch((error) => {
            Alert.alert("internal problem");
            StatusBar.setHidden(false);
          });
      })
      .catch((error) => {
        // Alert.alert("STATUS", "Current Image Not Uploaded");
      });
  };

  function ADDandUpadteImg(MyImgUrl) {
    const profileimgURL = MyImgUrl;
    fetch(`${config.BASE_URL}/api/users/${userId}?populate=*`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        Authorization: `Bearer ${config.SearchToken}`,
      },
      body: JSON.stringify({ profileimgURL })
    })
      .then((data) => { return data.json(); })
      .then((data) => {
        fetchData();
        Alert.alert("STATUS", "Your Image Is Updated")
      })
      .catch((err) => {
        console.log("err", err);
        Alert.alert(err);
      });
  }

  function LiveUserDataSubmit() {
    setFeedMsg("Wait....");
    fetch(`${config.BASE_URL}/api/users/${userId}?populate=*`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        Authorization: `Bearer ${config.SearchToken}`,
      },
      body: JSON.stringify({ Description: newDescription })
    })
      .then((data) => { return data.json(); })
      .then((data) => {
        Alert.alert("STATUS", "Your Data Is Updated");
        setFeedMsg("");
        fetchData();
      })
      .catch((err) => {
        console.log("err", err);
        Alert.alert(err);
      });
  }

  return (
    <>
      <View style={styles.container}>
        <ScrollView>
          <View style={styles.imageContainer}>
            <TouchableOpacity onPress={() => setIsModalVisible(true)}>
              {userProfile?.profileimgURL ? (
                <>
                  <Image
                    source={{ uri: `${config.BASE_URL}${userProfile.profileimgURL}` }}
                    style={styles.ProfileImgCss}
                  />
                  <View style={styles.iconContainer}>
                    <TouchableOpacity onPress={selectImage}>
                      <Ionicons name="camera" size={30} color={"#fff"} />
                    </TouchableOpacity>
                  </View>
                </>
              ) : (
                <>
                  <Image source={userProfileIMG} style={styles.ProfileImgCss} />
                  <View style={styles.iconContainer}>
                    <TouchableOpacity onPress={selectImage}>
                      <Ionicons name="camera" size={30} color={"#fff"} />
                    </TouchableOpacity>
                  </View>
                </>
              )}
            </TouchableOpacity>
          </View>

          <View style={styles.formContainer}>
            <TextInput
              style={styles.input}
              placeholderTextColor="#000"
              placeholder="Name"
              value={userProfile?.fullname}
            />

            <TextInput
              style={styles.input}
              placeholderTextColor="#000"
              placeholder="Mobile No"
              keyboardType="numeric"
              value={userProfile?.username}
            />

            <TextInput
              style={styles.input}
              placeholderTextColor="#000"
              placeholder="Enter Email id"
              value={userProfile?.email}
            />

            <TextInput
              style={styles.descriptionInput}
              placeholderTextColor="#000"
              placeholder="Description"
              multiline={true}
              numberOfLines={4}
              value={newDescription ? `${newDescription}` : userProfile?.Description}
              onChangeText={(text) => setNewDescription(text)}
            />

            <Button
              title="Update"
              onPress={LiveUserDataSubmit}
              color="#f38c45"
            />

            <View style={styles.buttonContainer}>
              <Button
                title="Area & Business "
                onPress={handlLocation}
                color="#1e8742"
              />
            </View>
            <Text style={styles.feedbackText}>{userFeedMsg}</Text>
          </View>
        </ScrollView>

        <Modal
          visible={isModalVisible}
          transparent={true}
          onRequestClose={() => setIsModalVisible(false)}
        >
          <View style={styles.modalContainer}>
            <Image
              source={{ uri: `${config.BASE_URL}${userProfile?.profileimgURL}` }}
              style={styles.fullScreenImage}
            />
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setIsModalVisible(false)}
            >
              <Text style={styles.closeButtonText}>X</Text>
            </TouchableOpacity>
          </View>
        </Modal>
      </View>
    </>
  );
};

export default UserProfileData;

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    height: '100%',
    width: '100%',
  },
  imageContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 20,
  },
  ProfileImgCss: {
    width: 200,
    height: 200,
    borderRadius: 100,
  },
  iconContainer: {
    position: 'relative',
    left: '2%',
    bottom: '15%',
    transform: [{ translateY: -15 }],
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#1e8742',
    justifyContent: 'center',
    alignItems: 'center',
  },
  formContainer: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  input: {
    width: '100%',
    backgroundColor: '#fff',
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 8,
    height: 40,
    paddingHorizontal: 10,
    marginBottom: 10,
    color: '#000',
  },
  descriptionInput: {
    width: '100%',
    backgroundColor: '#fff',
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 8,
    height: 80,
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginBottom: 10,
    color: '#000',
  },
  buttonContainer: {
    paddingTop: 20,
  },
  feedbackText: {
    paddingTop: 20,
    textAlign: 'center',
    color: '#000',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullScreenImage: {
    width: '100%',
    height: '80%',
    resizeMode: 'contain',
  },
  closeButton: {
    position: 'absolute',
    top: 40,
    right: 20,
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 10,
  },
  closeButtonText: {
    color: '#000',
    fontSize: 16,
  },
});

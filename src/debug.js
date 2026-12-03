import React, { useState, useEffect, useContext } from 'react';
import {
  View, StyleSheet,Text,ScrollView,Image, Alert, Dimensions,
} from 'react-native';
import { AppContextScreen } from '../useContextScr/AppContextScreen';
import config from '..//../config';
import axios from 'axios';

import Ionicons from 'react-native-vector-icons/Ionicons'; // Switched to a more common icon set
import AsyncStorage from '@react-native-async-storage/async-storage';





const ResultTab = ({ navigation }) => {
  const { userProfile, setUserProfile } = useContext(AppContextScreen);
  const [responseText, setResponseText] = useState('');

  // --- REFACTORED STATE MANAGEMENT ---
  const [userId, setUserId] = useState(null);


  // --- LOGIC REFACTORING ---

  // This useEffect runs only ONCE when the component loads.
  useEffect(() => {
    const initialize = async () => {
      try {
        const storedUserId = await AsyncStorage.getItem('UserID');
        if (storedUserId) {
          const parsedId = JSON.parse(storedUserId);
          setUserId(parsedId);
          fetchData(parsedId); // Fetch data using the retrieved ID
        } else {
          Alert.alert("Error", "User not found. Please log in again.");
          // navigation.navigate('Login'); // Optionally navigate away
        }
      } catch (error) {
        console.error('Initialization error:', error);
      }
    };
    initialize();
  }, []);

  
  // Fetch user data from the server
  const fetchData = async (id) => {
    if (!id) return;
    try {
      // Fixed the URL to include '?' before populate
      const response = await axios.get(`${config.BASE_URL}/api/users/${id}?populate=deep`, {
        headers: { Authorization: `Bearer ${config.SearchToken}` },
      });
     
      console.log("response--->" , response.data);

      setResponseText(JSON.stringify(response.data, null, 2)); // Pretty print with 2-space indentation


      setUserProfile(response.data);
    } catch (error) {
      console.error('Fetch data error:', error);
    }
  };



 

  // --- RENDERED JSX ---
  return (
    <>
    <ScrollView style={{ maxHeight: 600, margin: 10, padding: 10, backgroundColor: '#eee' }}> 
    <View>
       <Text style={{ fontSize: 12, fontFamily: 'Courier', color: '#333' }}>
         {responseText || 'Waiting for data...'}
  </Text>
  </View>
</ScrollView>
      
    </>
  );
};

export default ResultTab;

// --- A COMPLETE, MODERN STYLESHEET ---
const styles = StyleSheet.create({
  
});
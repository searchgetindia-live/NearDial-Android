import React, { useEffect, useContext, useState } from 'react';
import { Alert, Text, View, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { AppContextScreen } from './useContextScr/AppContextScreen';
import LottieView from 'lottie-react-native';
import { COLORS } from './theme/appTheme';

export default function Logout() {
  const navigation = useNavigation();
  const { setUserProfile, seUsertLive, setMobileStore } =
    useContext(AppContextScreen);
  const [hasLoggedOut, setHasLoggedOut] = useState(false);

  useEffect(() => {
    if (hasLoggedOut) {
      return;
    }

    const clearAsyncStorageAndNavigate = async () => {
      try {
        const userId = await AsyncStorage.getItem('UserID');
        const mobiId = await AsyncStorage.getItem('NewMobileNo');

        if (userId || mobiId) {
          await AsyncStorage.clear();
          setUserProfile(null);
          seUsertLive(false);
          setMobileStore(false);
          setHasLoggedOut(true);

          Alert.alert(
            'Logout Successful',
            'You have been logged out.',
            [
              {
                text: 'OK',
                onPress: () => {
                  navigation.reset({
                    index: 0,
                    routes: [{ name: 'NearDial' }],
                  });
                },
              },
            ],
            { cancelable: false }
          );
        } else {
          navigation.reset({
            index: 0,
            routes: [{ name: 'NearDial' }],
          });
        }
      } catch (error) {
        console.error('Logout error:', error);
        Alert.alert('Error', 'Failed to log out.');
      }
    };

    clearAsyncStorageAndNavigate();
  }, [hasLoggedOut, navigation, seUsertLive, setMobileStore, setUserProfile]);

  return (
    <View style={styles.container}>
      <LottieView
        source={require('../assets/searchgetindia-animation.json')}
        autoPlay
        loop
        style={styles.lottie}
      />
      <Text style={styles.text}>Logging you out...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  lottie: {
    width: 190,
    height: 190,
  },
  text: {
    marginTop: 10,
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.navy,
    textAlign: 'center',
  },
});

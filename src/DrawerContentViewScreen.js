import React, { useEffect, useContext, useCallback } from 'react';
import { Linking, Alert } from 'react-native';
import { createDrawerNavigator } from '@react-navigation/drawer';
import Ionicons from 'react-native-vector-icons/SimpleLineIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Share from 'react-native-share';

import { AppContextScreen } from './useContextScr/AppContextScreen';
import { COLORS, RADIUS } from './theme/appTheme';

// Screens
import About from './About';
import Home from './Home';
import PromotionsScreen from './PromotionsScreen';
import PrivacyPolicy from './PrivacyPolicy';
import Login from './Login';
import Registration from './Registration';
import CustomeDrawer from './CustomeDrawer';
import Logout from './Logout';
import HowToUse from './HowToUse';
import Help from './Help';
import BottomTabNavigator from './BusinessTab/BottomTabNavigator';

const Drawer = createDrawerNavigator();

function EmptyShareScreen() {
  return null;
}

const renderDrawerContent = props => <CustomeDrawer {...props} />;

export default function DrawerContentViewScreen() {
  const {
    setUserProfile,
    userLive,
    seUsertLive,
    mobileStore,
    setMobileStore,
  } = useContext(AppContextScreen);

  useEffect(() => {
    const fetchUserID = async () => {
      try {
        const storedJsonString = await AsyncStorage.getItem('UserID');
        if (storedJsonString) {
          const storedObject = JSON.parse(storedJsonString);
          seUsertLive(true);
          setUserProfile(storedObject);
        }
      } catch (error) {
        console.error('Failed to retrieve UserID from AsyncStorage', error);
      }
    };

    fetchUserID();
  }, [seUsertLive, setUserProfile]);

  useEffect(() => {
    const getMobileNumber = async () => {
      try {
        const mobileNumber = await AsyncStorage.getItem('NewMobileNo');
        if (mobileNumber) {
          const parsedNumber = JSON.parse(mobileNumber);
          setMobileStore(parsedNumber);
        }
      } catch (error) {
        console.error('Failed to get mobile number from AsyncStorage', error);
      }
    };
    getMobileNumber();
  }, [mobileStore, setMobileStore]);

  const handleShare = useCallback(async () => {
    try {
      await Share.open({
        title: 'Share App',
        message: 'NearDial App 👇',
        url: 'https://play.google.com/store/apps/details?id=com.searchgetindia',
        social: Share.Social.WHATSAPP,
      });
    } catch (e) {
      // User dismissed share sheet
    }
  }, []);

  const handleOpenAdsManager = useCallback(async () => {
    try {
      await Linking.openURL('https://ads-manager.neardials.in/');
    } catch (e) {
      Alert.alert('Error', 'Unable to open Ads Manager.');
    }
  }, []);

  return (
    <Drawer.Navigator
      initialRouteName="NearDial"
      drawerContent={renderDrawerContent}
      screenOptions={{
        headerTitleAlign: 'center',
        drawerActiveBackgroundColor: COLORS.primary,
        drawerActiveTintColor: COLORS.white,
        drawerInactiveTintColor: COLORS.text,
        drawerItemStyle: {
          borderRadius: RADIUS.sm,
          marginHorizontal: 4,
          marginLeft: 0,
          marginVertical: 0,
          paddingVertical: 0,
        },
        drawerLabelStyle: {
          marginLeft: 0,
          fontSize: 13.5,
          fontWeight: '600',
        },
        headerStyle: { backgroundColor: COLORS.primary, height: 54 },
        headerTitleStyle: { fontWeight: '700', fontSize: 18 },
        headerTintColor: COLORS.white,
        drawerStyle: { backgroundColor: COLORS.surface, width: 256 },
      }}
    >
      <Drawer.Screen
        name="NearDial"
        component={Home}
        options={{
          drawerIcon: ({ color }) => <Ionicons name="home" size={17} color={color} />,
        }}
      />

      <Drawer.Screen
        name="Promotions"
        component={PromotionsScreen}
        options={{
          title: 'Offer & Deals & Ads',
          drawerLabel: 'Offer & Deals & Ads',
          drawerIcon: ({ color }) => <Ionicons name="tag" size={17} color={color} />,
        }}
      />

      <Drawer.Screen
        name="Run Business Ads"
        component={EmptyShareScreen}
        options={{
          drawerLabel: 'Run Business Ads',
          drawerIcon: ({ color }) => <Ionicons name="rocket" size={17} color={color} />,
        }}
        listeners={{
          drawerItemPress: e => {
            e.preventDefault();
            handleOpenAdsManager();
          },
        }}
      />

      <Drawer.Screen
        name="About"
        component={About}
        options={{
          drawerIcon: ({ color }) => <Ionicons name="info" size={17} color={color} />,
        }}
      />

      <Drawer.Screen
        name="How To Use"
        component={HowToUse}
        options={{
          drawerIcon: ({ color }) => <Ionicons name="control-play" size={17} color={color} />,
        }}
      />

      <Drawer.Screen
        name="Help/Enquiry"
        component={Help}
        options={{
          drawerIcon: ({ color }) => <Ionicons name="call-out" size={17} color={color} />,
        }}
      />

      <Drawer.Screen
        name="Privacy Policy"
        component={PrivacyPolicy}
        options={{
          drawerIcon: ({ color }) => <Ionicons name="bubbles" size={17} color={color} />,
        }}
      />

      <Drawer.Screen
        name="Business Dashboard"
        component={BottomTabNavigator}
        initialParams={{ screen: 'Profile' }}
        options={{
          headerShown: true,
          drawerItemStyle: {
            display: userLive ? 'flex' : 'none',
            borderRadius: RADIUS.sm,
            marginHorizontal: 4,
            marginLeft: 0,
            marginVertical: 0,
          },
          drawerIcon: ({ color }) => <Ionicons name="grid" size={17} color={color} />,
        }}
      />

      {userLive ? (
        <Drawer.Screen
          name="Logout"
          component={Logout}
          options={{
            drawerIcon: ({ color }) => <Ionicons name="logout" size={17} color={color} />,
          }}
        />
      ) : (
        !mobileStore && (
          <Drawer.Screen
            name="Create Account / Login"
            component={Login}
            options={{
              headerShown: false,
              drawerIcon: ({ color }) => <Ionicons name="login" size={17} color={color} />,
            }}
          />
        )
      )}

      <Drawer.Screen
        name="Registration"
        component={Registration}
        options={{
          headerShown: true,
          drawerItemStyle: {
            display: mobileStore ? 'flex' : 'none',
            borderRadius: RADIUS.sm,
            marginHorizontal: 4,
            marginLeft: 0,
            marginVertical: 0,
          },
          drawerIcon: ({ color }) => <Ionicons name="login" size={17} color={color} />,
        }}
      />

      <Drawer.Screen
        name="Share to Friend"
        component={EmptyShareScreen}
        options={{
          drawerIcon: ({ color }) => <Ionicons name="share-alt" size={18} color={color} />,
        }}
        listeners={{
          drawerItemPress: e => {
            e.preventDefault();
            handleShare();
          },
        }}
      />
    </Drawer.Navigator>
  );
}

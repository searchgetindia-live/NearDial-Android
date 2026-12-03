import React, { useState, useEffect, useCallback } from 'react';
import { Alert, Linking, StatusBar } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import VersionCheck from 'react-native-version-check';
import { AppProvider } from './src/useContextScr/AppContextScreen';

// Screens
import Searches from './src/Searches';
import Maintenance from './src/Maintenance';
import Login from './src/Login';
import UserInformation from './src/UserInformation';
import Splash from './src/Splash';
import Logout from './src/Logout';
import PromotionsScreen from './src/PromotionsScreen';
import DrawerContentViewScreen from './src/DrawerContentViewScreen';
import { withStallion } from 'react-native-stallion';

const Stack = createStackNavigator();



 function App() {
  const [liveMode] = useState(null);

  // Version-update flow
  const _checkAppVersion = useCallback(async () => {
    try {
      const alertShown = await AsyncStorage.getItem('updateAlertShown');
      const latestVersion = await VersionCheck.getLatestVersion({
        packageName: 'com.searchgetindia',
        ignoreErrors: true,
      });
      if (!latestVersion) return;

      const currentVersion = VersionCheck.getCurrentVersion();
      const { isNeeded, storeUrl } = await VersionCheck.needUpdate({ currentVersion, latestVersion });

      if (isNeeded && alertShown !== 'true') {
        Alert.alert('Update Required', 'A new version of the app is available. Please update to continue using the app.', [
          {
            text: 'Update Now',
            onPress: async () => {
              try {
                await Linking.openURL(storeUrl || 'market://details?id=com.searchgetindia');
                await AsyncStorage.setItem('updateAlertShown', 'true');
              } catch (e) {
                console.error('Could not open store URL', e);
              }
            },
          },
        ], { cancelable: false });
      }
    } catch (e) {
      console.error('Version check failed', e);
    }
  }, []);

  
  // ─────────── Top‑level conditional render ───────────
  
  return (
    <AppProvider>
      {/* ─────────── Global StatusBar ─────────── */}
      <StatusBar
        barStyle="light-content" // white icons
        backgroundColor="#201a16ff" // status bar background color
        translucent={false}       // solid color, not overlapping header
        animated={true}
      />
      <NavigationContainer>
        {liveMode === 'off' ? <MaintenanceStack /> : <MainStack />}
      </NavigationContainer>
    </AppProvider>
  );
}


export default withStallion(App);

// ─────────── Navigators ───────────
function MaintenanceStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Maintenance" component={Maintenance} />
    </Stack.Navigator>
  );
}

function MainStack() {
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const id = setTimeout(() => setShowSplash(false), 3000);
    return () => clearTimeout(id);
  }, []);

  return (
    <Stack.Navigator
      screenOptions={{
        headerTitleAlign: 'center',
        headerStyle: { backgroundColor: '#f38c45', height: 54 },
        headerTitleStyle: { fontWeight: '700', fontSize: 18 },
        headerTintColor: '#fff',
      }}
    >
      {showSplash && (
        <Stack.Screen
          name="Splash"
          component={Splash}
          options={{ headerShown: false }}
        />
      )}
      <Stack.Screen
        name="Drawer"
        component={DrawerContentView}
        options={{ headerShown: false }}
      />

      <Stack.Screen
        name="Searches"
        component={Searches}
        options={({ route }) => ({
          title: route.params?.ServiceName,
          headerTitleAlign: "center",
          headerTintColor: "#fff",
        })}
      />

      <Stack.Screen name="User Information" component={UserInformation} />
      <Stack.Screen
        name="Offers & Deals"
        component={PromotionsScreen}
        options={{ title: 'Offer & Deals & Ads' }}
      />
      <Stack.Screen name="Login" component={Login} options={{ headerShown: false }}/>
      <Stack.Screen
        name="Logout"
        component={Logout}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
}

// ─────────── Drawer content wrapper ───────────
const DrawerContentView = () => <DrawerContentViewScreen />;

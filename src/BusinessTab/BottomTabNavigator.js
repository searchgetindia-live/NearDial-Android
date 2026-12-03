import React from 'react';
import { Image, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useRoute } from '@react-navigation/native';

import ProfileTab from './ProfileTab';
import Location from './LocationTab';
import Result from './Result';
import CaLLHistory from './CallHistory';
import { COLORS } from '../theme/appTheme';

const Tab = createBottomTabNavigator();

function TabBarIcon({ routeName, focused }) {
  let icon;
  switch (routeName) {
    case 'Profile':
      icon = require('./../../assets/icon/Home.png');
      break;
    case 'Location':
      icon = require('./../../assets/icon/location.png');
      break;
    case 'Result':
      icon = require('./../../assets/icon/More.png');
      break;
    case 'Enquiry':
      icon = require('./../../assets/icon/Mail.png');
      break;
    default:
      icon = require('./../../assets/icon/Home.png');
  }

  return (
    <Image
      source={icon}
      style={[
        styles.tabIcon,
        { tintColor: focused ? COLORS.primary : COLORS.textMuted },
      ]}
    />
  );
}

const BottomTabNavigator = () => {
  const route = useRoute();
  const initialTab = route.params?.tab || 'Profile';

  return (
    <Tab.Navigator
      initialRouteName={initialTab}
      screenOptions={({ route: tabRoute }) => ({
        headerShown: false,
        tabBarIcon: ({ focused }) => (
          <TabBarIcon routeName={tabRoute.name} focused={focused} />
        ),
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textMuted,
        tabBarLabelStyle: styles.tabLabel,
        tabBarIconStyle: styles.tabIconStyle,
        tabBarStyle: styles.tabBar,
      })}
    >
      <Tab.Screen name="Profile" component={ProfileTab} />
      <Tab.Screen name="Location" component={Location} />
      <Tab.Screen name="Result" component={Result} />
      <Tab.Screen name="Enquiry" component={CaLLHistory} />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  tabIcon: {
    width: 22,
    height: 22,
    resizeMode: 'contain',
  },
  tabLabel: {
    fontSize: 11.5,
    fontWeight: '600',
    marginTop: 2,
    marginBottom: 4,
  },
  tabIconStyle: {
    marginTop: 4,
  },
  tabBar: {
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    height: 66,
    paddingBottom: 6,
    paddingTop: 4,
    elevation: 8,
  },
});

export default BottomTabNavigator;

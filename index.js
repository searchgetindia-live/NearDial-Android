/**
 * @format
 */
import {AppRegistry} from 'react-native';
import {Settings} from 'react-native-fbsdk-next';
import App from './App';
import {name as appName} from './app.json';
import 'react-native-gesture-handler';

// ✅ Force SDK init as early as possible
Settings.initializeSDK();


// ✅ Enable app events
Settings.setAutoLogAppEventsEnabled(true);
Settings.setAdvertiserTrackingEnabled(true);



// ✅ Register your root component
AppRegistry.registerComponent(appName, () => App);

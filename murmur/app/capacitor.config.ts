import type { CapacitorConfig } from '@capacitor/cli';
import { APP } from './src/config/app';

const config: CapacitorConfig = {
  appId: APP.APP_ID,
  appName: APP.DISPLAY_NAME,
  webDir: 'dist',
  backgroundColor: '#08222a',
  ios: { contentInset: 'never', backgroundColor: '#08222a' },
  android: { backgroundColor: '#08222a' },
  plugins: { SplashScreen: { launchShowDuration: 0, backgroundColor: '#08222a', showSpinner: false } },
};

export default config;

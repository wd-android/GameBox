import type { CapacitorConfig } from '@capacitor/cli';
import { APP } from './src/config/app';

const config: CapacitorConfig = {
  appId: APP.APP_ID,
  appName: APP.DISPLAY_NAME,
  webDir: 'dist',
  backgroundColor: '#2b1466',
  ios: { contentInset: 'never', backgroundColor: '#2b1466' },
  android: { backgroundColor: '#2b1466' },
  plugins: { SplashScreen: { launchShowDuration: 0, backgroundColor: '#2b1466', showSpinner: false } },
};

export default config;

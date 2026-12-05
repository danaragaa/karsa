import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.personal.karsa',
  appName: 'Karsa',
  webDir: 'dist',
  backgroundColor: '#E4E9F7',
  android: {
    backgroundColor: '#E4E9F7',
  },
  plugins: {
    StatusBar: {
      overlaysWebView: false,
      style: 'LIGHT',
      backgroundColor: '#E4E9F7',
    },
  },
};

export default config;

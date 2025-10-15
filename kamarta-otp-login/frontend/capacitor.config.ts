import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.kamarta.otp',
  appName: 'Kamarta OTP Login System',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  }
};

export default config;

import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.fleeting.app',
  appName: 'Fleeting',
  webDir: 'out',
  server: {
    // 纯本地应用，无外部服务器
    androidScheme: 'https',
  },
  ios: {
    // 允许 WebView 滚动弹性效果
    scrollEnabled: false,
  },
  plugins: {
    StatusBar: {
      // 状态栏样式跟随内容
      style: 'DARK',
      backgroundColor: '#0a0a0a',
    },
    Preferences: {
      group: 'Fleeting',
    },
  },
};

export default config;

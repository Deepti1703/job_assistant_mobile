const { withAndroidManifest } = require('expo/config-plugins');

module.exports = ({ config }) => {
  const resolvedConfig = {
    ...config,
    extra: {
      ...config.extra,
      apiUrl: process.env.EXPO_PUBLIC_API_URL || config.extra?.apiUrl || 'http://10.0.2.2:8000',
    },
  };

  return withAndroidManifest(resolvedConfig, (manifestConfig) => {
    const application = manifestConfig.modResults.manifest.application?.[0];
    if (!application) {
      throw new Error('Android manifest is missing its application element.');
    }
    application.$['android:usesCleartextTraffic'] = 'true';
    return manifestConfig;
  });
};

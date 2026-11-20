const path = require('path');

module.exports = {
  webpack: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
    configure: (webpackConfig, { env }) => {
      if (env === 'production') {
        webpackConfig.devtool = false; // Saves 70% VPS RAM without any build-time env vars
      }
      return webpackConfig;
    },
  },
};

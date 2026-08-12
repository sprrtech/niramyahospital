// eslint-disable-next-line no-unused-vars
module.exports = function override(config, env) {
  console.log('override');
  const loaders = config.resolve;
  loaders.fallback = {
    url: require.resolve('url'),
    http: require.resolve('stream-http'),
    https: require.resolve('https-browserify'),
    'react/jsx-runtime': 'react/jsx-runtime.js',
    'react/jsx-dev-runtime': 'react/jsx-dev-runtime.js'
  };
  return config;
};

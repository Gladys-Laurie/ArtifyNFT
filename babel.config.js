module.exports = {
  presets: [
    [
      'next/babel',
      {
        'preset-env': {
          targets: {
            node: 'current',
          },
        },
      },
    ],
  ],
  plugins: [
    // Add any custom Babel plugins here
    '@babel/plugin-proposal-class-properties',
    '@babel/plugin-proposal-object-rest-spread',
    '@babel/plugin-syntax-dynamic-import',
    '@babel/plugin-transform-runtime',
  ],
  env: {
    test: {
      presets: [
        [
          'next/babel',
          {
            'preset-env': {
              targets: {
                node: 'current',
              },
            },
          },
        ],
      ],
    },
    development: {
      plugins: [
        'react-refresh/babel',
      ],
    },
    production: {
      plugins: [
        'babel-plugin-transform-remove-console',
      ],
    },
  },
};

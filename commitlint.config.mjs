const forbiddenDash = /[\u2013\u2014]/;

const config = {
  extends: ['@commitlint/config-conventional'],
  plugins: [
    {
      rules: {
        'no-em-or-en-dash': (parsed) => [
          !forbiddenDash.test(parsed.raw ?? ''),
          'pesan commit tidak boleh memuat em dash atau en dash',
        ],
      },
    },
  ],
  rules: {
    'no-em-or-en-dash': [2, 'always'],
    'header-max-length': [2, 'always', 100],
  },
};

export default config;

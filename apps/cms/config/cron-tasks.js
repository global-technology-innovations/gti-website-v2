module.exports = {
  resendFormMail: {
    task: ({ strapi }) => require('../src/utils/submissions').resendUnsent(strapi),
    options: { rule: '*/10 * * * *' },
  },
  deleteOldSubmissions: {
    task: ({ strapi }) => require('../src/utils/submissions').deleteExpired(strapi),
    options: { rule: '0 3 * * *' },
  },
};

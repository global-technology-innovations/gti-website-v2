module.exports = {
  retrySiteRebuild: {
    task: ({ strapi }) => strapi.siteRebuilder.retry(),
    options: { rule: '*/10 * * * *' },
  },
  resendFormMail: {
    task: ({ strapi }) => require('../src/utils/submissions').resendUnsent(strapi),
    options: { rule: '*/10 * * * *' },
  },
  deleteOldSubmissions: {
    task: ({ strapi }) => require('../src/utils/submissions').deleteExpired(strapi),
    options: { rule: '0 3 * * *' },
  },
};

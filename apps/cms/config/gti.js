// Налаштування самого проєкту: пошта з форм, ключ збірки сайту, перезбірка після публікації.
module.exports = ({ env }) => {
  const required = (name) => {
    const value = env(name);
    if (!value && env('NODE_ENV') === 'production') {
      throw new Error(`${name} is required in production.`);
    }
    return value;
  };

  return {
    mail: {
      apiKey: required('RESEND_API_KEY'),
      apiUrl: env('RESEND_API_URL', 'https://api.resend.com/emails'),
      from: env('MAIL_FROM', 'Global Technology Innovations <info@global-technology-innovations.com>'),
      to: env('FORMS_TO_EMAIL', 'info@global-technology-innovations.com')
        .split(',')
        .map((address) => address.trim())
        .filter(Boolean),
    },
    siteApiToken: required('SITE_API_TOKEN'),
    rebuild: {
      apiUrl: env('DO_API_URL', 'https://api.digitalocean.com'),
      token: env('DO_API_TOKEN'),
      appId: env('DO_SITE_APP_ID'),
      delayMs: env.int('SITE_REBUILD_DELAY_MS', 30000),
    },
  };
};

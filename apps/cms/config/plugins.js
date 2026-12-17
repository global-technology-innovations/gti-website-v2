const MEGABYTE = 1024 * 1024;

module.exports = ({ env }) => {
  const bucket = env('SPACES_BUCKET');

  if (!bucket && env('NODE_ENV') === 'production') {
    throw new Error('SPACES_BUCKET is required in production: files on the container disk disappear on every deploy.');
  }

  return {
    upload: {
      config: {
        sizeLimit: 100 * MEGABYTE,
        // Лише те, що показують усі браузери. HEIC з iPhone і MOV треба спершу перетворити.
        security: {
          allowedTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif', 'video/mp4', 'video/webm'],
        },
        ...(bucket && {
          provider: 'aws-s3',
          providerOptions: {
            baseUrl: env('SPACES_CDN_URL'),
            s3Options: {
              credentials: {
                accessKeyId: env('SPACES_KEY'),
                secretAccessKey: env('SPACES_SECRET'),
              },
              endpoint: env('SPACES_ENDPOINT'),
              region: env('SPACES_REGION', 'fra1'),
              // Нові контрольні суми AWS не всі S3-сумісні сховища приймають: файли понад 5 МБ не завантажувалися.
              requestChecksumCalculation: 'WHEN_REQUIRED',
              responseChecksumValidation: 'WHEN_REQUIRED',
              params: { ACL: 'public-read', Bucket: bucket },
            },
          },
        }),
      },
    },
  };
};

const required = ['MONGO_URI', 'CLIENT_ORIGIN', 'ADMIN_USERNAME', 'ADMIN_PASSWORD', 'JWT_SECRET'];
const missing = required.filter((key) => !process.env[key]);
if (missing.length) {
  throw new Error(`Missing environment variables: ${missing.join(', ')}`);
}

const examples = { JWT_SECRET: 'replace-with-a-long-random-string', ADMIN_PASSWORD: 'change-me' };
for (const [key, value] of Object.entries(examples)) {
  if (process.env[key] === value) throw new Error(`Change ${key} in .env: the example value is public`);
}

export const env = {
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGO_URI,
  clientOrigin: process.env.CLIENT_ORIGIN,
  adminUsername: process.env.ADMIN_USERNAME,
  adminPassword: process.env.ADMIN_PASSWORD,
  jwtSecret: process.env.JWT_SECRET,
};

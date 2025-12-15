export const loadEnvConfig = () => ({
  port: process.env.PORT || 4000,
  mongoUri: process.env.MONGO_URI,
  storagePath: process.env.STORAGE_PATH || './uploads',
});

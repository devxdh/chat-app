const loadEnv = (envName: string, defaultValue?: string): string => {
  const value = process.env[envName];

  if (!value) {
    if (defaultValue) return defaultValue;

    throw new Error(`[ENV] ${envName} is not loaded!`);
  }

  return value;
}

export const ENV = {
  PORT: loadEnv("PORT"),
  DB_URL: loadEnv("DATABASE_URL"),
  JWT_SECRET: loadEnv("JWT_SECRET"),
  JWT_EXPIRY: loadEnv("JWT_EXPIRY", "15m"),
  REDIS_URL: loadEnv("REDIS_URL", "redis://localhost:6379"),
};
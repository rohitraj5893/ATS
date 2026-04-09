import dotenv from 'dotenv';
dotenv.config();

const env = {
  PORT: process.env.PORT || 5000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  MONGODB_URI: process.env.MONGODB_URI,
  JWT_SECRET: process.env.JWT_SECRET,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  OPENROUTER_API_KEY: process.env.OPENROUTER_API_KEY,
  OPENROUTER_MODEL: process.env.OPENROUTER_MODEL || 'qwen/qwen3.6-plus:free',
  CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:5173',
  MAX_FILE_SIZE: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024,
};

export function validateEnv() {
  const required = ['MONGODB_URI', 'JWT_SECRET'];
  const missing = required.filter((key) => !env[key]);
  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(', ')}\nCopy .env.example to .env and fill in the values.`
    );
  }
  if (!env.OPENROUTER_API_KEY) {
    console.warn('⚠️  OPENROUTER_API_KEY not set — AI analysis will use smart local fallback mode.');
    console.warn('   For enhanced AI analysis, get a free key at: https://openrouter.ai/keys');
  } else {
    console.log(`✅ AI configured: ${env.OPENROUTER_MODEL}`);
  }
}

export default env;

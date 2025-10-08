require('dotenv').config();

const config = {
  databaseUrl: process.env.DATABASE_URL,
  openaiApiKey: process.env.OPENAI_API_KEY,
  copyleaksApiKey: process.env.COPYLEAKS_API_KEY,
  jwtSecret: process.env.JWT_SECRET_KEY,
  encryptionKey: Buffer.from(process.env.ENCRYPTION_KEY, 'hex'),
  mlModelPath: process.env.ML_MODEL_PATH,
  n8nWebhookUrl: process.env.N8N_WEBHOOK_URL,
};

module.exports = config;
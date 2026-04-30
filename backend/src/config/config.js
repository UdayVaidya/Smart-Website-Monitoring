import "dotenv/config";

export const Config = {
  port: process.env.PORT || 5000,
  databaseUrl: process.env.MONGODB_URI,
  redis: {
    host: process.env.REDIS_HOST || "127.0.0.1",
    port: process.env.REDIS_PORT || 6379,
    password: process.env.REDIS_PASSWORD || "",
  },
  frontendUrl: process.env.FRONTEND_URL || "http://localhost:5173",
  env: process.env.DEVELOPMENT_ENV || "development",
  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  },
  google: {
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackUrl: process.env.GOOGLE_CALLBACK_URL,
    refreshToken: process.env.GOOGLE_REFRESH_TOKEN,
    emailUser: process.env.EMAIL_USER,
  },
  monitor: {
    cron: process.env.MONITOR_CRON || "*/1 * * * *",
    timeoutMs: parseInt(process.env.REQUEST_TIMEOUT_MS || "5000", 10),
  },
  alerts: {
    slackWebhook: process.env.SLACK_WEBHOOK_URL,
    discordWebhook: process.env.DISCORD_WEBHOOK_URL,
    telegramBotToken: process.env.TELEGRAM_BOT_TOKEN,
    telegramChatId: process.env.TELEGRAM_CHAT_ID,
  },
  ai: {
    apiUrl: process.env.AI_API_URL,
    apiKey: process.env.AI_API_KEY,
    model: process.env.AI_MODEL || "gpt-4o-mini",
  },
};
import axios from "axios";
import { Config } from "../config/config.js";

export async function deliverWebhookAlerts(message) {
  const deliveries = [];
  const { slackWebhook, discordWebhook, telegramBotToken, telegramChatId } = Config.alerts;

  if (slackWebhook) {
    deliveries.push(axios.post(slackWebhook, { text: message }));
  }

  if (discordWebhook) {
    deliveries.push(axios.post(discordWebhook, { content: message }));
  }

  if (telegramBotToken && telegramChatId) {
    deliveries.push(
      axios.post(`https://api.telegram.org/bot${telegramBotToken}/sendMessage`, {
        chat_id: telegramChatId,
        text: message,
      })
    );
  }

  if (deliveries.length === 0) return;

  const results = await Promise.allSettled(deliveries);
  results.forEach((result) => {
    if (result.status === "rejected") {
      console.error("Alert delivery failed:", result.reason.message);
    }
  });
}

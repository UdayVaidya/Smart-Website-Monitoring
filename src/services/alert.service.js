import axios from "axios";

export async function deliverWebhookAlerts(message) {
  const deliveries = [];

  if (process.env.SLACK_WEBHOOK_URL) {
    deliveries.push(axios.post(process.env.SLACK_WEBHOOK_URL, { text: message }));
  }

  if (process.env.DISCORD_WEBHOOK_URL) {
    deliveries.push(axios.post(process.env.DISCORD_WEBHOOK_URL, { content: message }));
  }

  if (process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID) {
    deliveries.push(
      axios.post(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
        chat_id: process.env.TELEGRAM_CHAT_ID,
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

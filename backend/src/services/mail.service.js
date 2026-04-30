import { google } from "googleapis";
import { Config } from "../config/config.js";

const { clientId, clientSecret, refreshToken, emailUser } = Config.google;

const oAuth2Client = new google.auth.OAuth2(clientId, clientSecret);
oAuth2Client.setCredentials({
    refresh_token: refreshToken
})
const gmail = google.gmail({ version: "v1", auth: oAuth2Client });

export const sendMail = async ({ to, subject, html }) => {
    const message = [
        "MIME-Version: 1.0",
        "Content-Type: text/html; charset=utf-8",
        `From: "Project Name" <${emailUser || "me"}>`,
        `To: ${to}`,
        `Subject: ${subject}`,
        "",
        html,
    ].join("\r\n");

    const encodedMessage = Buffer.from(message)
        .toString("base64")
        .replace(/\+/g, "-")
        .replace(/\//g, "_");

    await gmail.users.messages.send({
        userId: "me",
        requestBody: {
            raw: encodedMessage,
        },
    });
}
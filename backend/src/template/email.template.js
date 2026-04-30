import { Config } from "../config/config.js";

export const verificationEmail = ({ name, token }) => {
    return `
    <h1>Verify Your Email</h1>
    <p>Hi ${name},</p>
    <p>Thank you for registering for Project Name's website monitoring service. To complete your registration and enable monitoring, please verify your email address by clicking the link below:</p>
    <a href="${Config.frontendUrl}/verify-email?token=${token}">Verify Email</a>
    <p>If you did not create this account, please ignore this email.</p>
    <p>Best regards,<br>Project Name</p>
    `;
}

export const incidentEmail = ({ name, url, incident }) => {
    return `
    <h1>Incident Detected</h1>
    <p>Hi ${name},</p>
    <p>We have detected an incident with your website ${url}.</p>
    <p>${incident}</p>
    <p>Best regards,<br>Project Name</p>
    `;
}
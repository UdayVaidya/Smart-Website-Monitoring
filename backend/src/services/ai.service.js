import { ChatOpenAI } from "@langchain/openai";
import { Config } from "../config/config.js";
import { SystemMessage, HumanMessage } from "langchain"
const model = new ChatOpenAI({
    openAIApiKey: Config.ai.apiKey,
    configuration: {
        baseURL: Config.ai.apiUrl, // Allows using local or alternative AI providers
    },
    modelName: Config.ai.model || "gpt-4o-mini",
    temperature: 0.3,
});


export async function generateIncidentSummary(monitor, logs) {
    if (!Config.ai.apiKey) {
        throw new Error("AI API Key is missing. Skipping AI summary.");
    }

    const sys = new SystemMessage("You are an expert DevOps and SRE assistant. Your task is to analyze website monitoring logs and provide a concise, high-level summary of the site's health and any recent incidents. Focus on root causes (e.g., DNS failure, 5xx errors, high latency). Do not use introductory phrases like 'Based on the logs'. Keep it under 60 words.")
    const human = new HumanMessage("Monitor Name: " + monitor.name + "\nTarget URL: " + monitor.url + "\nRecent Logs (last 20 checks):\n" + JSON.stringify(logs, null, 2))

    const chain = [sys, human]

    try {
        const summary = await model.invoke(chain);

        return summary.content.trim();
    } catch (error) {
        console.error("LangChain Summary Generation Error:", error.message);
        throw error;
    }
}


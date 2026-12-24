import { randomBytes } from "node:crypto";
import path from "node:path";

// All three providers offer an OpenAI-compatible API, so one client serves them all.
const aiProviders: Record<string, { baseURL: string; model: string; reasoningEffort?: "low" | "medium" | "high" }> = {
    openai: { baseURL: "https://api.openai.com/v1", model: "gpt-6-luna" },
    gemini: { baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/", model: "gemini-3.5-flash-lite", reasoningEffort: "medium" },
    anthropic: { baseURL: "https://api.anthropic.com/v1/", model: "claude-haiku-5-5" }
};

const providerName = process.env.AI_PROVIDER || "openai";
const provider = aiProviders[providerName];
if (!provider) {
    throw new Error(`AI_PROVIDER must be one of: ${Object.keys(aiProviders).join(", ")}`);
}

if (!process.env.JWT_SECRET) {
    console.warn("JWT_SECRET is not set. Using a random one, so logins end when the server restarts.");
}

export const config = {
    port: Number(process.env.PORT || 4000),
    timeZone: "Asia/Jerusalem",
    imagesDir: path.resolve("images"),
    pageSize: 9,
    jwtSecret: process.env.JWT_SECRET || randomBytes(32).toString("hex"),
    db: {
        host: process.env.DB_HOST || "localhost",
        port: Number(process.env.DB_PORT || 3307),
        user: process.env.DB_USER || "vacations_app",
        password: process.env.DB_PASSWORD || "vacations_local",
        database: process.env.DB_NAME || "vacations"
    },
    ai: {
        apiKey: process.env.AI_API_KEY || "",
        baseURL: process.env.AI_BASE_URL || provider.baseURL,
        model: process.env.AI_MODEL || provider.model,
        reasoningEffort: provider.reasoningEffort
    }
};

/** Today's date as YYYY-MM-DD in the system's time zone. */
export function today(): string {
    return new Intl.DateTimeFormat("en-CA", { timeZone: config.timeZone, dateStyle: "short" }).format(new Date());
}

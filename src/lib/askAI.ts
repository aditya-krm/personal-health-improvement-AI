import { OPENAI_API_KEY } from "@/constants/keys";
import OpenAI from "openai";

const client = new OpenAI({
    apiKey: OPENAI_API_KEY,
});

interface AskAIOptions {
    /** System prompt to set the AI's behavior */
    systemPrompt: string;
    /** User message / query */
    userMessage: string;
    /** Model to use (default: gpt-4o-mini) */
    model?: string;
    /** Temperature (default: 0.3 for consistent structured output) */
    temperature?: number;
    /** If true, parses the response as JSON */
    json?: boolean;
}

interface AskAIResult<T = string> {
    success: boolean;
    data: T | null;
    error: string | null;
}

/**
 * Reusable utility to call OpenAI using the official SDK.
 *
 * Usage:
 * ```ts
 * const result = await askAI<NutritionAPIResponse>({
 *   systemPrompt: "You are a nutrition analyst...",
 *   userMessage: "100g oats with milk",
 *   json: true,
 * });
 * ```
 */
export async function askAI<T = string>(options: AskAIOptions): Promise<AskAIResult<T>> {
    const {
        systemPrompt,
        userMessage,
        model = "gpt-4o-mini",
        temperature = 0.3,
        json = false,
    } = options;

    if (!OPENAI_API_KEY) {
        return {
            success: false,
            data: null,
            error: "OpenAI API key not configured. Set OPENAI_API_KEY in @/constants/keys",
        };
    }

    try {
        const input = `${systemPrompt}\n\n${userMessage}`;

        const response = await client.responses.create({
            model,
            input,
            temperature,
            ...(json && { text: { format: { type: "json_object" } } }),
        });

        const content = response.output_text;

        if (json) {
            try {
                const parsed = JSON.parse(content) as T;
                return { success: true, data: parsed, error: null };
            } catch {
                return {
                    success: false,
                    data: null,
                    error: `Failed to parse AI response as JSON: ${content}`,
                };
            }
        }

        return { success: true, data: content as T, error: null };
    } catch (err) {
        return {
            success: false,
            data: null,
            error: `OpenAI error: ${err instanceof Error ? err.message : String(err)}`,
        };
    }
}

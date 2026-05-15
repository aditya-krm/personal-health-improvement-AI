import type { NutritionAPIResponse } from "../types/nutrition";
import { askAI } from "./askAI";

const NUTRITION_SYSTEM_PROMPT = `You are a precise nutrition analyst. The user will describe what they ate in natural language. Your job is to:

1. Break the input into individual food items
2. Estimate the nutritional content of each item
3. Return a structured JSON response

Rules:
- Be realistic with portion sizes. If the user specifies a quantity, use it. If not, assume a standard serving.
- All macro values should be in grams (integers).
- Calories should be in kcal (integers).
- If unsure about a food item, make your best estimate based on common preparations.

You MUST respond with this exact JSON structure:
{
  "input": "<original user input>",
  "items": [
    {
      "name": "<food name>",
      "quantity": "<amount as string, e.g. 100g, 1 cup, 2 tbsp>",
      "calories": <number>,
      "protein": <number>,
      "carbs": <number>,
      "fat": <number>,
      "fiber": <number>
    }
  ],
  "totals": {
    "calories": <sum of all items>,
    "protein": <sum>,
    "carbs": <sum>,
    "fat": <sum>,
    "fiber": <sum>
  }
}`;

/**
 * Analyze a natural-language food description and return structured nutrition data.
 *
 * Example: analyzeFood("100g oats with 100ml milk + chocolate peanut butter")
 */
export async function analyzeFood(input: string): Promise<NutritionAPIResponse | null> {
    const result = await askAI<NutritionAPIResponse>({
        systemPrompt: NUTRITION_SYSTEM_PROMPT,
        userMessage: input,
        json: true,
    });

    if (!result.success || !result.data) {
        console.error("[analyzeFood]", result.error);
        return null;
    }

    return result.data;
}

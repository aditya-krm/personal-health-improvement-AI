/**
 * Schema for a single food item returned by the LLM API.
 *
 * Example input: "1 100g of oats with 100ml milk + chocolate peanut butter"
 * The AI breaks it into individual items and estimates nutrition for each.
 */
export interface NutritionItem {
    /** What the AI identified, e.g. "Oats" */
    name: string;
    /** Quantity as parsed, e.g. "100g" */
    quantity: string;
    /** Macros */
    calories: number;
    protein: number; // grams
    carbs: number; // grams
    fat: number; // grams
    fiber: number; // grams
}

/**
 * Full response schema from the LLM nutrition API.
 *
 * The API receives the raw user input string and returns this structure.
 */
export interface NutritionAPIResponse {
    /** Original input echoed back */
    input: string;
    /** Parsed items with individual nutrition data */
    items: NutritionItem[];
    /** Totals across all items in this meal */
    totals: {
        calories: number;
        protein: number;
        carbs: number;
        fat: number;
        fiber: number;
    };
}

/**
 * A logged meal entry stored in app state.
 */
export interface MealEntry {
    id: string;
    /** Raw user input, e.g. "100g oats with milk + peanut butter" */
    rawInput: string;
    /** Parsed items from AI */
    items: NutritionItem[];
    /** Total calories for this meal */
    totalCalories: number;
    /** Total macros */
    totalProtein: number;
    totalCarbs: number;
    totalFat: number;
    totalFiber: number;
    /** When it was logged */
    loggedAt: Date;
}

/**
 * Daily nutrition goals.
 */
export interface NutritionGoals {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
}

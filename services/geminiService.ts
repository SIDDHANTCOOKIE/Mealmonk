import { GoogleGenAI, Type, Schema } from "@google/genai";
import { UserProfile, DailyPlan } from "../types";
import messMenu from "../data/messmenu.json";

// Schema for structured output
const mealItemSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    name: { type: Type.STRING, description: "Name of the meal selected from the menu" },
    calories: { type: Type.NUMBER, description: "Calories in kcal" },
    protein: { type: Type.NUMBER, description: "Protein in grams" },
    carbs: { type: Type.NUMBER, description: "Carbohydrates in grams" },
    fats: { type: Type.NUMBER, description: "Fats in grams" },
    portion: { type: Type.STRING, description: "Specific portion size (e.g. '2 bowls', '3 pcs')" },
    ingredients: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "List of main ingredients"
    },
    aiReasoning: { type: Type.STRING, description: "Why this selection/portion fits the goal" }
  },
  required: ["name", "calories", "protein", "carbs", "fats", "portion"]
};

const dailyPlanSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    breakfast: mealItemSchema,
    lunch: mealItemSchema,
    dinner: mealItemSchema,
    snacks: {
      type: Type.ARRAY,
      items: mealItemSchema
    },
    totalCalories: { type: Type.NUMBER },
    totalProtein: { type: Type.NUMBER }
  },
  required: ["breakfast", "lunch", "dinner", "snacks", "totalCalories", "totalProtein"]
};

export const generateMealPlan = async (user: UserProfile): Promise<DailyPlan | null> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.error("API Key missing");
    return null;
  }

  try {
    const ai = new GoogleGenAI({ apiKey });

    // Get current day of week (e.g., "Monday")
    const today = new Date().toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();
    const todaysMenu = messMenu[today as keyof typeof messMenu] || messMenu['monday']; // Fallback to Monday if something fails

    const prompt = `
      You are an expert nutritionist optimizing a student's diet based on a FIXED UNIVERSITY MESS MENU.
      
      USER PROFILE:
      - Goal: ${user.goal}
      - Target Calories: ${user.targetCalories} kcal
      - Protein Target: ${user.macros.protein}g
      - Diet Type: ${user.dietaryType} (STRICTLY FOLLOW THIS)
      - Diet Preferences: ${user.dietaryPreferences.join(', ') || 'None'}
      - Allergies: ${user.allergies.join(', ') || 'None'}

      TODAY'S AVAILABLE MESS MENU (${today}):
      ${JSON.stringify(todaysMenu, null, 2)}

      TASK:
      Create a meal plan for today using ONLY the items available in the menu above.
      - Select the best combination of items for the user's goal (e.g., if cutting, avoid fried items or reduce portions; if bulking, maximize protein sources like eggs/paneer/chicken).
      - Specify precise portion sizes (e.g., "2 Roti", "1.5 cups Rice") to hit the calorie/macro targets.
      - If the menu is limited, suggest the "best possible" choice from the available options.
      - IMPORTANT: If the user is VEGETARIAN, do NOT select eggs or meat. If EGGETARIAN, eggs are okay but no meat.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: dailyPlanSchema,
        temperature: 0.7,
      }
    });

    if (response.text) {
      const plan = JSON.parse(response.text) as DailyPlan;
      plan.date = new Date().toISOString();
      return plan;
    }

    return null;

  } catch (error) {
    console.error("Gemini API Error:", error);
    return null;
  }
};

export const getQuickInsight = async (user: UserProfile, currentCalories: number): Promise<string> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) return "AI insights unavailable.";

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `User goal: ${user.goal}. Target: ${user.targetCalories}. Consumed today: ${currentCalories}. Give a one-sentence motivating insight in the style of a futuristic health interface.`,
    });
    return response.text || "Stay on track.";
  } catch (e) {
    return "System operational.";
  }
}
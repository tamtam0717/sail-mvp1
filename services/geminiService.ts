import { GoogleGenAI, Type } from "@google/genai";
import { PlayerState, AIResponse } from "../types";
import { MAP_DATA, SYSTEM_PROMPT } from "../constants";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateTurnResult = async (
  player: PlayerState,
  userInput: string
): Promise<AIResponse> => {
  const modelId = "gemini-2.5-flash"; // Using flash for speed/cost effectiveness for a game loop

  // Construct the context for the AI
  const context = JSON.stringify({
    mapData: MAP_DATA,
    currentPlayerState: {
      hp: player.hp,
      san: player.san,
      currentAreaId: player.currentAreaId,
      items: player.items,
      statusLabels: player.statusLabels,
      turn: player.turn,
      maxTurns: player.maxTurns,
      time: player.currentTime
    },
    userAction: userInput
  });

  const prompt = `
    ${SYSTEM_PROMPT}

    ---
    Input Context:
    ${context}
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        // Defining schema helps ensure consistent output structure
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            description: { type: Type.STRING },
            hpChange: { type: Type.INTEGER },
            sanChange: { type: Type.INTEGER },
            newStatus: { 
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            newItems: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            timePassed: { type: Type.STRING },
            finished: { type: Type.BOOLEAN },
            death: { type: Type.BOOLEAN },
            escaped: { type: Type.BOOLEAN },
            result: {
              type: Type.OBJECT,
              properties: {
                score: { type: Type.STRING },
                endingTitle: { type: Type.STRING },
                endingDescription: { type: Type.STRING },
                scoreReason: { type: Type.STRING }
              }
            }
          },
          required: ["description", "hpChange", "sanChange", "newStatus", "newItems", "timePassed", "finished", "death", "escaped"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");

    const jsonResponse = JSON.parse(text) as AIResponse;
    return jsonResponse;

  } catch (error) {
    console.error("Gemini API Error:", error);
    // Fallback error response to prevent game crash
    return {
      description: "意識が朦朧として、何が起きたか分からない……（通信エラーが発生しました。もう一度試してください）",
      hpChange: 0,
      sanChange: 0,
      newStatus: player.statusLabels,
      newItems: player.items,
      timePassed: "???",
      finished: false,
      death: false,
      escaped: false
    };
  }
};

export const generateSceneImage = async (description: string): Promise<string | null> => {
  const modelId = "gemini-2.5-flash-image";
  const prompt = `
    Generate a colored pencil sketch style illustration based on this scene description:
    "${description}"
    
    Style requirements:
    - Colored pencil sketch texture
    - Hand-drawn aesthetic
    - Atmospheric and slightly rough
    - No text in the image
    - Survival adventure theme
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
    });

    // Iterate through parts to find the image
    const candidates = response.candidates;
    if (candidates && candidates.length > 0) {
      const parts = candidates[0].content.parts;
      for (const part of parts) {
        if (part.inlineData && part.inlineData.data) {
          return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        }
      }
    }
    return null;
  } catch (error) {
    console.warn("Image generation failed:", error);
    return null; // Fail gracefully without crashing game
  }
};
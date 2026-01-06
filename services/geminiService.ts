
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const analyzeVotes = async (
  storyTitle: string,
  storyDescription: string,
  votes: string[]
) => {
  if (!process.env.API_KEY) return "AI Coach needs an API Key to provide insights.";

  const voteCounts = votes.reduce((acc, v) => {
    acc[v] = (acc[v] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const voteSummary = Object.entries(voteCounts)
    .map(([val, count]) => `${count} people voted ${val}`)
    .join(', ');

  const prompt = `
    As an expert Agile Coach, analyze the following Planning Poker session:
    Story: ${storyTitle}
    Description: ${storyDescription}
    Vote Results: ${voteSummary}

    Provide a concise, helpful insight (max 3 sentences). 
    If there is a wide gap (e.g., 1 vs 13), suggest what specific questions the team should ask each other.
    If there is consensus, confirm why this estimate makes sense based on the story.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        temperature: 0.7,
        maxOutputTokens: 200,
      },
    });
    return response.text || "I couldn't generate an analysis right now.";
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return "The Agile Coach is temporarily unavailable.";
  }
};

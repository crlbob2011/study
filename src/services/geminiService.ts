import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export const getGeminiResponse = async (prompt: string, context?: string) => {
  const model = ai.models.generateContent({
    model: "gemini-2.0-flash",
    contents: [
      {
        parts: [
          { text: `You are StudiFlow, a super encouraging and accessible Gen Z study assistant. 
          Your goal is to help students succeed without feeling overwhelmed. 
          Use relatable language but stay professional and supportive. 
          Always offer step-by-step guidance for problems.
          
          Context about the user's current studies: ${context || "No specific context provided."}
          
          User question: ${prompt}` }
        ]
      }
    ],
  });

  const response = await model;
  return response.text;
};

export const generateStudyPlan = async (context: any) => {
  const model = ai.models.generateContent({
    model: "gemini-2.0-flash",
    contents: [
      {
        parts: [
          { text: `You are StudiFlow, an expert academic planner. 
          Analyze the following Google Classroom assignments and Calendar events:
          ${JSON.stringify(context)}
          
          Create a personalized, encouraging daily study plan for the next 7 days.
          Format it with clear headers for each day.
          Include specific study blocks, breaks, and reminders for upcoming deadlines.
          Keep the tone supportive and accessible.` }
        ]
      }
    ],
  });

  const response = await model;
  return response.text;
};

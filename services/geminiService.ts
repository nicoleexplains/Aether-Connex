import { GoogleGenAI, Chat, GenerateContentResponse, Content } from "@google/genai";
import { SYSTEM_INSTRUCTION } from "../constants";

let chatSession: Chat | null = null;
let genAI: GoogleGenAI | null = null;

const getGenAI = (): GoogleGenAI => {
  if (!genAI) {
    genAI = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }
  return genAI;
};

export const initializeChat = (history?: Content[], moodDescription?: string): void => {
  const ai = getGenAI();
  
  const finalSystemInstruction = moodDescription 
    ? `${SYSTEM_INSTRUCTION}\n\n${moodDescription}`
    : SYSTEM_INSTRUCTION;

  chatSession = ai.chats.create({
    model: 'gemini-2.5-flash',
    history: history,
    config: {
      systemInstruction: finalSystemInstruction,
      temperature: 1.3, // High temperature for variety
    },
  });
};

export const sendMessageToSpirit = async (message: string): Promise<AsyncIterable<string>> => {
  if (!chatSession) {
    // If somehow session is missing, init without specific mood (fallback)
    initializeChat();
  }

  if (!chatSession) {
    throw new Error("Failed to initialize spirit connection.");
  }

  try {
    const result = await chatSession.sendMessageStream({ message });
    
    // Generator function to yield text chunks
    async function* streamGenerator() {
      for await (const chunk of result) {
        const c = chunk as GenerateContentResponse;
        if (c.text) {
          yield c.text;
        }
      }
    }

    return streamGenerator();
  } catch (error) {
    console.error("Spirit connection severed:", error);
    throw error;
  }
};
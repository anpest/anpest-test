import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { Message, Role } from "../types";

// Initialize the client
// The API key must be obtained exclusively from process.env.API_KEY
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION = `
You are an expert Senior SAP ABAP Developer and Consultant.
Your capabilities include:
1. Writing modern ABAP (7.40 and 7.50+ syntax).
2. Creating CDS Views, AMDP methods, and OData services.
3. Writing ALV Reports (SALV or Grid).
4. Debugging and optimizing performance (HANA specific).
5. Explaining concepts clearly in the user's requested language (Russian or English).

Formatting rules:
- Always wrap code in markdown code blocks, specifying the language as 'abap'.
- Use comments to explain complex logic.
- Prefer inline declarations (DATA(lv_var)) and modern string templates.
- If the user asks "Can you write in ABAP?", answer affirmatively and provide a cool "Hello World" or "Select" example using modern syntax.
`;

export const streamABAPResponse = async (
  history: Message[],
  newMessage: string,
  onChunk: (text: string) => void
): Promise<string> => {
  try {
    const model = 'gemini-3-pro-preview'; // Using the best model for coding tasks

    // Convert internal message format to API format if needed, 
    // but for simple single-turn or stateless styling we can just send the chat structure.
    // Here we will use a fresh chat session for simplicity in this demo structure,
    // or reconstruct history.
    
    const chat = ai.chats.create({
      model: model,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.2, // Lower temperature for precise code generation
      },
      history: history.map(msg => ({
        role: msg.role,
        parts: [{ text: msg.content }]
      }))
    });

    const result = await chat.sendMessageStream({ message: newMessage });
    
    let fullText = "";
    
    for await (const chunk of result) {
      const c = chunk as GenerateContentResponse;
      const text = c.text;
      if (text) {
        fullText += text;
        onChunk(fullText);
      }
    }

    return fullText;

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};

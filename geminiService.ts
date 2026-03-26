import { GoogleGenAI, Type } from "@google/genai";
import { ChatMessage, KnowledgeSnippet } from "./types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const modifyDocumentFunctionDeclaration = {
  name: 'modify_document',
  parameters: {
    type: Type.OBJECT,
    description: 'Update or modify the document content based on user instructions.',
    properties: {
      new_html: {
        type: Type.STRING,
        description: 'The updated HTML content for the document.',
      },
      reason: {
        type: Type.STRING,
        description: 'A brief explanation of what was changed.',
      }
    },
    required: ['new_html'],
  },
};

export const generateWritingAssistance = async (
  prompt: string,
  documentHtml: string,
  knowledge: KnowledgeSnippet[],
  history: ChatMessage[]
) => {
  const knowledgeContext = knowledge.length > 0 
    ? `Knowledge Base / References:\n${knowledge.map(k => `Title: ${k.title}\nContent: ${k.content}`).join('\n---\n')}`
    : "No additional knowledge provided.";

  const systemInstruction = `You are Inky, a helpful writing assistant. 
  Your goal is to help the user write, edit, and improve their documents.
  
  CURRENT DOCUMENT (HTML):
  ${documentHtml}

  KNOWLEDGE CONTEXT:
  ${knowledgeContext}

  YOUR BEHAVIOR:
  - Be creative, professional, and supportive.
  - Use the knowledge context to provide accurate information when the user asks.
  - You can DIRECTLY MODIFY the document by calling the 'modify_document' function. 
  - When modifying the document, maintain the user's style and preserve existing formatting.

  EXAMPLES:
  - User: "Write a summary of this" -> Call modify_document to append a summary.
  - User: "Make this more professional" -> Call modify_document with rewritten content.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: [
        ...history.map(m => ({ role: m.role, parts: [{ text: m.text }] })),
        { role: 'user', parts: [{ text: prompt }] }
      ],
      config: {
        systemInstruction,
        temperature: 0.7,
        tools: [{ functionDeclarations: [modifyDocumentFunctionDeclaration] }],
      },
    });

    return {
      text: response.text || "",
      functionCalls: response.functionCalls || []
    };
  } catch (error) {
    console.error("Gemini Error:", error);
    return { text: "I'm sorry, I encountered an error. How can I help you?", functionCalls: [] };
  }
};
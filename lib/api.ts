import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, Session, Settings, ChatMessage } from '../types';

// Initialize Gemini Client
// The API Key is securely injected by the environment in Google AI Studio
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// --- Helper Functions ---

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

async function fileToPart(file: File | Blob): Promise<{ inlineData: { data: string, mimeType: string } }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      const base64String = result.split(',')[1];
      resolve({
        inlineData: {
          data: base64String,
          mimeType: file.type || 'application/octet-stream'
        }
      });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/**
 * Real API Implementation for Triage Analysis
 */
export const combineMultimodal = async (
  session: Session,
  settings: Settings
): Promise<AnalysisResult> => {
  // 1. Prepare Request Parts
  const parts: any[] = [];

  // System Context & Data
  const systemPrompt = `
    You are an expert medical triage assistant. Analyze the following patient data.
    Output MUST be valid JSON adhering to the specified schema.
    
    PATIENT DATA:
    - Symptoms: ${session.symptoms.text}
    - Reported Pain: ${session.symptoms.painLevel}/10
    - Duration: ${session.symptoms.duration} ${session.symptoms.durationUnit}
    - Body Parts: ${session.symptoms.bodyParts.join(', ')}
    - Tags: ${session.symptoms.tags.join(', ')}
    - Voice Note: ${session.voice.transcription || "None"}
    
    TASK:
    1. Identify top 3 possible conditions with probabilities.
    2. Assess severity (0-100) and triage level (green/yellow/red).
    3. List red flags if any.
    4. Provide reasoning and recommendations.
    5. Be educational, safety-first, and non-diagnostic.
  `;
  parts.push({ text: systemPrompt });

  // Attach Image if present
  if (session.image.file) {
    try {
      const imgPart = await fileToPart(session.image.file);
      parts.push(imgPart);
    } catch (e) {
      console.warn("Failed to process image for API", e);
    }
  }

  // Attach Audio if present and not fully transcribed (or as supplement)
  if (session.voice.blob) {
    try {
      const audioPart = await fileToPart(session.voice.blob);
      parts.push(audioPart);
    } catch (e) {
      console.warn("Failed to process audio for API", e);
    }
  }

  // 2. Configure Model & Schema
  let modelName = 'gemini-2.5-flash-lite'; // Default Fast Mode
  let thinkingConfig = undefined;

  if (settings.aiModelMode === 'thinking') {
    modelName = 'gemini-3-pro-preview'; // Thinking Mode
    thinkingConfig = { thinkingBudget: 32768 };
  }

  // JSON Schema for structured output
  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      topConditions: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            probability: { type: Type.NUMBER, description: "Float between 0.0 and 1.0" }
          }
        }
      },
      severityScore: { type: Type.INTEGER, description: "0-100" },
      triageLevel: { type: Type.STRING, enum: ["green", "yellow", "red"] },
      redFlags: { type: Type.ARRAY, items: { type: Type.STRING } },
      reasoningBullets: { type: Type.ARRAY, items: { type: Type.STRING } },
      recommendations: { type: Type.ARRAY, items: { type: Type.STRING } }
    },
    required: ["topConditions", "severityScore", "triageLevel", "reasoningBullets", "recommendations"]
  };

  try {
    // 3. Call Gemini API
    if (!process.env.API_KEY) throw new Error("No API Key");

    const response = await ai.models.generateContent({
      model: modelName,
      contents: { parts },
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        thinkingConfig: thinkingConfig,
      }
    });

    const outputText = response.text;
    if (!outputText) throw new Error("Empty response from AI");

    const data = JSON.parse(outputText);

    // Return structured result
    return {
      id: crypto.randomUUID(),
      timestamp: Date.now(),
      topConditions: data.topConditions || [],
      severityScore: data.severityScore || 0,
      triageLevel: data.triageLevel || 'green',
      redFlags: data.redFlags || [],
      reasoningBullets: data.reasoningBullets || [],
      recommendations: data.recommendations || [],
      // Keep existing overlay logic or add placeholder as Gemini standard JSON doesn't return coords easily without specific tools
      visualOverlays: [] 
    };

  } catch (error) {
    console.error("Gemini API Error (Falling back to mock):", error);
    // FALLBACK TO DETERMINISTIC MOCK
    return fallbackMockAnalysis(session);
  }
};

/**
 * Real API Implementation for Chat
 */
export const sendChatMessage = async (
  history: ChatMessage[],
  newMessage: string,
  settings: Settings
): Promise<ChatMessage> => {
  try {
    if (!process.env.API_KEY) throw new Error("No API Key");

    const modelName = settings.aiModelMode === 'fast' ? 'gemini-2.5-flash-lite' : 'gemini-3-pro-preview';
    
    // Construct simplified history for the model (User/Model turns)
    // We limit context to last 10 messages to save tokens if needed, but Gemini handles large context well.
    let promptText = `You are a helpful medical triage assistant. Answer the user's question safely. Do not diagnose.\n\n`;
    
    history.forEach(msg => {
       promptText += `${msg.role === 'user' ? 'User' : 'Assistant'}: ${msg.text}\n`;
    });
    promptText += `User: ${newMessage}\nAssistant:`;

    const response = await ai.models.generateContent({
      model: modelName,
      contents: promptText,
    });

    return {
      id: crypto.randomUUID(),
      role: 'model',
      text: response.text || "I'm sorry, I couldn't generate a response.",
      timestamp: Date.now()
    };

  } catch (error) {
    console.error("Chat API Error:", error);
    await delay(1000);
    return {
      id: crypto.randomUUID(),
      role: 'model',
      text: "I'm having trouble connecting to the network. Please check your connection or API key.",
      timestamp: Date.now()
    };
  }
};

/**
 * Real API Implementation for Audio Transcription
 */
export const transcribeAudio = async (blob: Blob, settings: Settings): Promise<{ transcription: string }> => {
  try {
    if (!process.env.API_KEY) throw new Error("No API Key");

    const audioPart = await fileToPart(blob);
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          audioPart,
          { text: "Transcribe this audio exactly. Do not add any commentary." }
        ]
      }
    });

    return { transcription: response.text?.trim() || "" };

  } catch (error) {
    console.error("Transcription API Error:", error);
    await delay(800);
    return { transcription: "Error: Could not transcribe audio. (Check API Key)" };
  }
};

/**
 * Fallback Mock Function (Original Logic)
 * Used when API fails or key is missing.
 */
async function fallbackMockAnalysis(session: Session): Promise<AnalysisResult> {
  await delay(1500);
  const text = (session.symptoms.text + " " + session.voice.transcription).toLowerCase();
  
  let result: AnalysisResult = {
    id: crypto.randomUUID(),
    timestamp: Date.now(),
    topConditions: [],
    severityScore: 0,
    triageLevel: 'green',
    redFlags: [],
    reasoningBullets: ["(Offline Mode) Analysis generated using local heuristics."],
    recommendations: ["Consult a doctor."]
  };

  if (text.includes('rash') || text.includes('skin') || session.image.file) {
    result = {
      ...result,
      topConditions: [
        { name: "Contact Dermatitis", probability: 0.70 },
        { name: "Eczema", probability: 0.20 }
      ],
      severityScore: 25,
      triageLevel: 'green',
      reasoningBullets: ["Localized skin issue detected (Offline Mock)."],
      visualOverlays: [{ id: '1', label: 'Redness', confidence: 0.88, x: 0.2, y: 0.3, w: 0.4, h: 0.4 }]
    };
  } else if (text.includes('chest') || text.includes('breath')) {
    result = {
      ...result,
      topConditions: [{ name: "Potential Cardiac/Resp Issue", probability: 0.60 }],
      severityScore: 85,
      triageLevel: 'red',
      redFlags: ["Chest pain/Breathlessness keywords detected"],
      recommendations: ["Call Emergency Services immediately."]
    };
  } else {
    result = {
      ...result,
      topConditions: [{ name: "Viral Syndrome", probability: 0.50 }],
      severityScore: 15,
      triageLevel: 'green'
    };
  }
  return result;
}

export const analyzeImage = async (file: File, annotations: any[], settings: Settings) => {
  return {}; 
};

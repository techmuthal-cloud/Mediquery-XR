export interface SymptomData {
  text: string;
  painLevel: number; // 1-10
  duration: string;
  durationUnit: 'hours' | 'days' | 'weeks' | 'months';
  tags: string[];
  bodyParts: string[];
}

export interface Annotation {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  label?: string;
}

export interface ImageData {
  file: File | null;
  previewUrl: string | null;
  annotations: Annotation[];
}

export interface VoiceData {
  blob: Blob | null;
  transcription: string;
  isRecording: boolean;
}

export interface AnalysisResult {
  id: string;
  timestamp: number;
  topConditions: Array<{ name: string; probability: number }>;
  severityScore: number; // 0-100
  triageLevel: 'green' | 'yellow' | 'red';
  redFlags: string[];
  reasoningBullets: string[];
  recommendations: string[];
  visualOverlays?: Array<{
    id: string;
    label: string;
    confidence: number;
    x: number;
    y: number;
    w: number;
    h: number;
  }>;
}

export interface Session {
  id: string;
  symptoms: SymptomData;
  image: ImageData;
  voice: VoiceData;
  result: AnalysisResult | null;
  createdAt: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
  isThinking?: boolean;
}

export interface Settings {
  aiModelMode: 'fast' | 'thinking'; // 'fast' = Flash Lite, 'thinking' = Gemini 3 Pro (Thinking)
  darkMode: boolean;
  language: string;
  localProcessing: boolean;
}

export type ScreenName = 'home' | 'input' | 'image' | 'voice' | 'processing' | 'result' | 'history' | 'settings' | 'visual_analysis' | 'export' | 'chat';

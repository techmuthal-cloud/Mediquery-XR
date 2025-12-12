import { Session } from '../types';

export const SAMPLE_SESSIONS: Session[] = [
  {
    id: 'demo-1',
    createdAt: Date.now() - 86400000 * 2,
    symptoms: {
      text: "Persistent dry cough and mild fever",
      painLevel: 3,
      duration: "4",
      durationUnit: "days",
      tags: ["Fever", "Cough"],
      bodyParts: ["Chest"]
    },
    image: { file: null, previewUrl: null, annotations: [] },
    voice: { blob: null, transcription: "", isRecording: false },
    result: {
      id: 'res-1',
      timestamp: Date.now() - 86400000 * 2,
      topConditions: [
        { name: "Viral Upper Respiratory Infection", probability: 0.85 },
        { name: "Seasonal Allergies", probability: 0.10 }
      ],
      severityScore: 35,
      triageLevel: 'green',
      redFlags: [],
      reasoningBullets: [
        "Symptom cluster consistent with viral etiology",
        "Absence of dyspnea or high fever lowers urgency"
      ],
      recommendations: ["Rest and hydration", "Monitor temperature", "OTC antipyretics if needed"]
    }
  },
  {
    id: 'demo-2',
    createdAt: Date.now() - 86400000 * 5,
    symptoms: {
      text: "Sharp pain in right lower abdomen",
      painLevel: 8,
      duration: "6",
      durationUnit: "hours",
      tags: ["Abdominal Pain", "Nausea"],
      bodyParts: ["Abdomen"]
    },
    image: { file: null, previewUrl: null, annotations: [] },
    voice: { blob: null, transcription: "", isRecording: false },
    result: {
      id: 'res-2',
      timestamp: Date.now() - 86400000 * 5,
      topConditions: [
        { name: "Appendicitis", probability: 0.75 },
        { name: "Kidney Stone", probability: 0.15 }
      ],
      severityScore: 85,
      triageLevel: 'red',
      redFlags: ["High intensity localized pain", "Rapid onset"],
      reasoningBullets: [
        "Location (RLQ) is classic for appendicitis",
        "High pain score necessitates immediate evaluation"
      ],
      recommendations: ["Seek immediate emergency care", "Do not eat or drink", "Avoid pain medication until examined"]
    }
  }
];

export const DEMO_RASH_IMAGE = "https://picsum.photos/400/400?grayscale"; // Placeholder

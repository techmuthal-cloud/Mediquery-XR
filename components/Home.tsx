import React from 'react';
import { SAMPLE_SESSIONS, DEMO_RASH_IMAGE } from '../data/sampleData';
import { Session, ScreenName } from '../types';

interface Props {
  onStart: () => void;
  onDemoLoad: (s: Session, startScreen: ScreenName) => void;
}

const Home: React.FC<Props> = ({ onStart, onDemoLoad }) => {
  const loadDemo = (type: 'rash' | 'back' | 'voice') => {
    let demoSession: Session = JSON.parse(JSON.stringify(SAMPLE_SESSIONS[0])); // Clone
    demoSession.id = crypto.randomUUID();
    demoSession.createdAt = Date.now();
    demoSession.result = null; // Clear result to trigger analysis

    if (type === 'rash') {
      demoSession.symptoms.text = "Itchy red rash appearing on arm";
      demoSession.image.previewUrl = DEMO_RASH_IMAGE;
      // Navigate to Image screen for visual flow
      onDemoLoad(demoSession, 'image');
    } else if (type === 'back') {
      demoSession = JSON.parse(JSON.stringify(SAMPLE_SESSIONS[1]));
      demoSession.id = crypto.randomUUID();
      demoSession.createdAt = Date.now();
      demoSession.result = null;
      // Navigate to Input screen for body map verification
      onDemoLoad(demoSession, 'input');
    } else {
        demoSession.symptoms.text = "";
        demoSession.voice.transcription = "I've been feeling dizzy and nauseous all morning.";
        // Navigate to Voice screen for audio review
        onDemoLoad(demoSession, 'voice');
    }
  };

  return (
    <div className="space-y-12 animate-fade-in pt-8">
      <div className="text-center space-y-4">
        <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight">
          AI-Powered <span className="text-blue-600">Triage Support</span>
        </h1>
        <p className="text-lg text-slate-600 max-w-xl mx-auto">
          Experimental educational tool using multimodal AI to analyze symptoms, images, and voice for rapid triage assessment.
        </p>
        <button 
          onClick={onStart}
          className="bg-blue-600 text-white font-bold py-4 px-10 rounded-full shadow-lg hover:bg-blue-700 hover:scale-105 transition-all text-lg"
        >
          Start Triage
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="col-span-full text-center">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wide">Quick Demos</h3>
        </div>
        
        <button onClick={() => loadDemo('rash')} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:border-blue-400 transition-all text-left group">
          <div className="text-3xl mb-3 group-hover:scale-110 transition-transform">📸</div>
          <h4 className="font-bold text-slate-800">Image Triage</h4>
          <p className="text-sm text-slate-500 mt-1">Review pre-loaded rash image and analyze.</p>
        </button>

        <button onClick={() => loadDemo('back')} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:border-blue-400 transition-all text-left group">
           <div className="text-3xl mb-3 group-hover:scale-110 transition-transform">🤕</div>
          <h4 className="font-bold text-slate-800">Acute Pain</h4>
          <p className="text-sm text-slate-500 mt-1">Review body map and pain inputs.</p>
        </button>

        <button onClick={() => loadDemo('voice')} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:border-blue-400 transition-all text-left group">
           <div className="text-3xl mb-3 group-hover:scale-110 transition-transform">🎤</div>
          <h4 className="font-bold text-slate-800">Voice Input</h4>
          <p className="text-sm text-slate-500 mt-1">Review speech-to-text transcript.</p>
        </button>
      </div>

      <div className="border-t border-slate-200 pt-8 text-center text-slate-500 text-sm">
        <p>Built with React + Tailwind + Mock Gemini API</p>
      </div>
    </div>
  );
};

export default Home;
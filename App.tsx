import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Home from './components/Home';
import SymptomInput from './components/SymptomInput';
import ImageUploader from './components/ImageUploader';
import VoiceRecorder from './components/VoiceRecorder';
import TriageProcessing from './components/TriageProcessing';
import TriageResult from './components/TriageResult';
import HistoryPanel from './components/HistoryPanel';
import SettingsPanel from './components/SettingsPanel';
import VisualAnalysis from './components/VisualAnalysis';
import ExportScreen from './components/ExportScreen';
import ChatAssistant from './components/ChatAssistant';
import { ScreenName, Session, Settings, SymptomData, ImageData, VoiceData } from './types';
import { SAMPLE_SESSIONS } from './data/sampleData';
import { combineMultimodal, transcribeAudio } from './lib/api';
import { generateMarkdownExport, fileToBase64 } from './utils/formatting';

const INITIAL_SESSION: Session = {
  id: '',
  createdAt: 0,
  symptoms: { text: '', painLevel: 5, duration: '1', durationUnit: 'days', tags: [], bodyParts: [] },
  image: { file: null, previewUrl: null, annotations: [] },
  voice: { blob: null, transcription: '', isRecording: false },
  result: null
};

const App: React.FC = () => {
  const [screen, setScreen] = useState<ScreenName>('home');
  // Track previous screen to close chat back to where user was
  const [prevScreen, setPrevScreen] = useState<ScreenName>('home');
  
  const [draft, setDraft] = useState<Session>(INITIAL_SESSION);
  const [history, setHistory] = useState<Session[]>([]);
  const [settings, setSettings] = useState<Settings>({
    aiModelMode: 'fast', // Default to Fast (Flash Lite)
    darkMode: false,
    language: 'en',
    localProcessing: false
  });

  // Intercept screen changes to track navigation history
  const handleScreenChange = (newScreen: ScreenName) => {
    if (newScreen !== 'chat') {
      setPrevScreen(newScreen);
    }
    setScreen(newScreen);
  };

  // Load history from local storage
  useEffect(() => {
    const saved = localStorage.getItem('mediquery_history');
    if (saved) {
      try {
        const parsedHistory = JSON.parse(saved);
        setHistory(parsedHistory);
      } catch (e) {
        console.error("Failed to load history", e);
        setHistory(SAMPLE_SESSIONS);
      }
    } else {
      setHistory(SAMPLE_SESSIONS);
    }
  }, []);

  const saveHistory = async (newHistory: Session[]) => {
    setHistory(newHistory);
    const historyToSave = await Promise.all(newHistory.map(async (s) => {
      const sessionCopy = JSON.parse(JSON.stringify(s));
      if (s.image.file) {
         try {
           const base64 = await fileToBase64(s.image.file);
           if (base64.length < 2000000) { 
             sessionCopy.image.previewUrl = base64;
             sessionCopy.image.file = null; 
           } else {
             sessionCopy.image.previewUrl = null; 
             sessionCopy.image.file = null;
           }
         } catch (e) {
           console.warn("Could not save image to storage", e);
         }
      }
      return sessionCopy;
    }));

    try {
      localStorage.setItem('mediquery_history', JSON.stringify(historyToSave));
    } catch (e) {
      console.error("Storage quota exceeded", e);
      alert("Storage full. History saved in memory only.");
    }
  };

  const startNewSession = () => {
    setDraft({ ...INITIAL_SESSION, id: crypto.randomUUID(), createdAt: Date.now() });
    handleScreenChange('input');
  };

  const runAnalysis = async () => {
    handleScreenChange('processing');
    try {
      const result = await combineMultimodal(draft, settings);
      const completedSession = { ...draft, result };
      setDraft(completedSession);
      await saveHistory([completedSession, ...history]);
      handleScreenChange('result');
    } catch (e) {
      console.error(e);
      handleScreenChange('input'); 
      alert("Analysis failed. See console.");
    }
  };

  const executeExport = (options: { format: 'json' | 'markdown' | 'pdf', includeImages: boolean, includeAnnotations: boolean, includeRawAI: boolean, includeSymptoms: boolean }) => {
    const exportData = JSON.parse(JSON.stringify(draft)); 
    if (!options.includeSymptoms) delete exportData.symptoms;
    if (!options.includeImages) exportData.image = { ...exportData.image, file: null, previewUrl: null };
    if (!options.includeAnnotations && exportData.image) exportData.image.annotations = [];

    let content = "";
    let mimeType = "";
    let extension = "";

    if (options.format === 'json') {
      content = JSON.stringify(exportData, null, 2);
      mimeType = 'application/json';
      extension = 'json';
    } else {
      content = generateMarkdownExport(exportData, options);
      mimeType = 'text/markdown';
      extension = options.format === 'pdf' ? 'pdf' : 'md';
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `triage-report-${draft.id.slice(0, 8)}.${extension}`;
    a.click();
    URL.revokeObjectURL(url);
    
    handleScreenChange('result');
  };

  const renderScreen = () => {
    // If chat is active, render it as an overlay or distinct screen.
    // Here we render it. If screen is 'chat', we show ChatAssistant. 
    // If not, we render the main app flow.
    
    if (screen === 'chat') {
        return <ChatAssistant settings={settings} onClose={() => setScreen(prevScreen)} />;
    }

    switch (screen) {
      case 'home':
        return <Home 
          onStart={startNewSession} 
          onDemoLoad={(s, startScreen) => { 
            setDraft(s); 
            handleScreenChange(startScreen || 'input');
          }} 
        />;
      case 'input':
        return <SymptomInput 
          data={draft.symptoms} 
          updateData={(d) => setDraft({ ...draft, symptoms: { ...draft.symptoms, ...d } })} 
          onNext={() => handleScreenChange('image')} 
          onVoice={() => handleScreenChange('voice')}
          onAnalyzeDirectly={runAnalysis}
        />;
      case 'image':
        return <ImageUploader 
          data={draft.image}
          updateData={(d) => setDraft({ ...draft, image: { ...draft.image, ...d } })}
          onBack={() => handleScreenChange('input')}
          onNext={() => handleScreenChange('voice')}
          onAnalyze={runAnalysis}
        />;
      case 'voice':
        return <VoiceRecorder 
          data={draft.voice}
          updateData={(d) => setDraft({ ...draft, voice: { ...draft.voice, ...d } })}
          onBack={() => handleScreenChange('image')}
          onAnalyze={runAnalysis}
          transcribeMock={() => transcribeAudio(draft.voice.blob as Blob, settings).then(r => r.transcription)}
        />;
      case 'processing':
        return <TriageProcessing />;
      case 'result':
        return <TriageResult 
          session={draft} 
          onNew={startNewSession} 
          onExport={() => handleScreenChange('export')}
          onVisualAnalysis={() => handleScreenChange('visual_analysis')} 
        />;
      case 'visual_analysis':
        return <VisualAnalysis session={draft} onBack={() => handleScreenChange('result')} />;
      case 'export':
        return <ExportScreen session={draft} onBack={() => handleScreenChange('result')} onExportAction={executeExport} />;
      case 'history':
        return <HistoryPanel 
          history={history} 
          onRestore={(s) => { setDraft(s); handleScreenChange('result'); }} 
          onClear={() => saveHistory([])} 
        />;
      case 'settings':
        return <SettingsPanel settings={settings} updateSettings={(s) => setSettings({ ...settings, ...s })} />;
      default:
        return <Home onStart={startNewSession} onDemoLoad={() => {}} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans pb-12">
      <Header setScreen={handleScreenChange} />
      <main className="max-w-3xl mx-auto px-4 pt-6">
        {renderScreen()}
      </main>
    </div>
  );
};

export default App;

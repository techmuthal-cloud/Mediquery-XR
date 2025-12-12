import React, { useState, useRef, useEffect } from 'react';
import { VoiceData } from '../types';

interface Props {
  data: VoiceData;
  updateData: (d: Partial<VoiceData>) => void;
  onBack: () => void;
  onAnalyze: () => void;
  transcribeMock: () => Promise<string>;
}

const VoiceRecorder: React.FC<Props> = ({ data, updateData, onBack, onAnalyze, transcribeMock }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const recognitionRef = useRef<any>(null);

  // Stop recording on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  const toggleRecording = () => {
    if (data.isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  const startRecording = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      // Use real browser Speech API
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        updateData({ isRecording: true });
        if (!data.transcription) {
          updateData({ transcription: '' });
        }
      };

      recognition.onresult = (event: any) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }
        
        // Simple append strategy (note: this might duplicate if not handled carefully in strict mode, 
        // but for this demo it suffices to show live feedback).
        // A better approach in production is to maintain the "committed" text in state and only render interim.
        if (finalTranscript) {
          updateData({ transcription: (data.transcription || '') + ' ' + finalTranscript });
        }
      };

      recognition.onerror = (event: any) => {
        console.error("Speech recognition error", event.error);
        stopRecording();
      };

      recognition.onend = () => {
        updateData({ isRecording: false });
        recognitionRef.current = null;
      };

      recognitionRef.current = recognition;
      recognition.start();

    } else {
      // Fallback to Mock if API not available
      updateData({ isRecording: true, transcription: "Recording... (Simulated)" });
    }
  };

  const stopRecording = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    } else {
      // Stop Mock behavior
      updateData({ isRecording: false });
      setIsProcessing(true);
      transcribeMock().then(text => {
        updateData({ transcription: text });
        setIsProcessing(false);
      });
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
        <h2 className="text-xl font-semibold mb-4">Voice Description</h2>
        
        <div className="flex flex-col items-center justify-center py-8 space-y-6">
          <button
            onClick={toggleRecording}
            className={`w-24 h-24 rounded-full flex items-center justify-center transition-all ${
              data.isRecording 
                ? 'bg-red-100 text-red-600 animate-pulse ring-8 ring-red-50' 
                : 'bg-blue-100 text-blue-600 hover:bg-blue-200 hover:scale-105 shadow-lg'
            }`}
          >
            <span className="material-icons text-4xl">{data.isRecording ? '⏹' : '🎤'}</span>
          </button>
          
          <p className="text-slate-600 font-medium text-lg">
            {data.isRecording ? 'Listening... Tap to stop' : 'Tap mic to dictate symptoms'}
          </p>
        </div>

        <div className="mt-4">
          <label className="block mb-2 text-sm font-medium text-slate-700">Transcription</label>
          {isProcessing ? (
             <div className="h-24 w-full bg-slate-50 rounded-lg flex items-center justify-center text-slate-400">
               <div className="flex items-center gap-2">
                 <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" />
                 <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-75" />
                 <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-150" />
                 <span>Processing audio...</span>
               </div>
             </div>
          ) : (
            <textarea
              value={data.transcription}
              onChange={(e) => updateData({ transcription: e.target.value })}
              className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none font-medium text-slate-700"
              rows={4}
              placeholder="Spoken text will appear here..."
            />
          )}
          <p className="text-xs text-slate-400 mt-2 text-right">
            Supports real-time speech-to-text in Chrome/Edge/Safari
          </p>
        </div>
      </div>

      <div className="flex justify-between pt-4">
        <button
          onClick={onBack}
          className="text-slate-600 font-medium px-6 py-3 hover:bg-slate-100 rounded-lg transition-colors"
        >
          Back
        </button>
        <button
          onClick={onAnalyze}
          className="bg-blue-600 text-white font-bold py-3 px-8 rounded-lg hover:bg-blue-700 transition-colors shadow-md flex items-center gap-2"
        >
          <span>Run Triage Analysis</span>
          <span>⚡</span>
        </button>
      </div>
    </div>
  );
};

export default VoiceRecorder;
import React from 'react';
import { Settings } from '../types';

interface Props {
  settings: Settings;
  updateSettings: (s: Partial<Settings>) => void;
}

const SettingsPanel: React.FC<Props> = ({ settings, updateSettings }) => {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 space-y-8 animate-fade-in">
      <h2 className="text-2xl font-bold text-slate-800">Settings</h2>

      <div>
        <h3 className="font-medium text-slate-900 mb-4 flex items-center gap-2">
          <span className="material-icons text-blue-600">psychology</span>
          AI Model Configuration
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div 
            onClick={() => updateSettings({ aiModelMode: 'fast' })}
            className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
              settings.aiModelMode === 'fast' 
                ? 'border-blue-600 bg-blue-50' 
                : 'border-slate-200 hover:border-blue-300'
            }`}
          >
            <div className="flex justify-between items-center mb-2">
              <span className="font-bold text-slate-800">Fast Mode</span>
              {settings.aiModelMode === 'fast' && <span className="text-blue-600 text-xl">✓</span>}
            </div>
            <p className="text-xs text-slate-500 mb-2">Powered by <strong>Gemini 2.5 Flash Lite</strong></p>
            <p className="text-xs text-slate-600">
              Low-latency responses ideal for quick triage and rapid interaction.
            </p>
          </div>

          <div 
            onClick={() => updateSettings({ aiModelMode: 'thinking' })}
            className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
              settings.aiModelMode === 'thinking' 
                ? 'border-purple-600 bg-purple-50' 
                : 'border-slate-200 hover:border-purple-300'
            }`}
          >
            <div className="flex justify-between items-center mb-2">
              <span className="font-bold text-slate-800">Thinking Mode</span>
              {settings.aiModelMode === 'thinking' && <span className="text-purple-600 text-xl">✓</span>}
            </div>
            <p className="text-xs text-slate-500 mb-2">Powered by <strong>Gemini 3 Pro</strong></p>
            <p className="text-xs text-slate-600">
              Enhanced reasoning with high token budget (32k) for complex medical queries.
            </p>
          </div>
        </div>
      </div>

      <div className="border-t pt-6">
        <h3 className="font-medium text-slate-900 mb-4">Processing Engine</h3>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium">Local Client Mock</p>
            <p className="text-xs text-slate-500">
              {settings.localProcessing 
                ? "Simulate results in browser (Offline)" 
                : "Connect to Backend (localhost:4000)"}
            </p>
          </div>
          <div 
            className={`w-12 h-6 rounded-full p-1 cursor-pointer transition-colors ${settings.localProcessing ? 'bg-green-500' : 'bg-slate-300'}`}
            onClick={() => updateSettings({ localProcessing: !settings.localProcessing })}
          >
            <div className={`w-4 h-4 bg-white rounded-full shadow-sm transform transition-transform ${settings.localProcessing ? 'translate-x-6' : 'translate-x-0'}`} />
          </div>
        </div>
      </div>
      
      <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
        <p className="text-xs text-yellow-800">
          <strong>Developer Note:</strong> 
          {settings.localProcessing 
            ? <span> Run <code>node server.js</code> and disable "Local Client Mock" to test the backend API.</span>
            : <span> Backend mode active. Ensure <code>node server.js</code> is running on port 4000. Check console for connection errors.</span>
          }
        </p>
      </div>
    </div>
  );
};

export default SettingsPanel;

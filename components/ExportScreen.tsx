import React, { useState } from 'react';
import { Session } from '../types';
import { generateMarkdownExport } from '../utils/formatting';

interface Props {
  session: Session;
  onBack: () => void;
  onExportAction: (options: { format: 'json' | 'markdown' | 'pdf', includeImages: boolean, includeAnnotations: boolean, includeRawAI: boolean, includeSymptoms: boolean }) => void;
}

const ExportScreen: React.FC<Props> = ({ session, onBack, onExportAction }) => {
  const [format, setFormat] = useState<'markdown' | 'json' | 'pdf'>('markdown');
  const [includeImages, setIncludeImages] = useState(true);
  const [includeAnnotations, setIncludeAnnotations] = useState(true);
  const [includeRawAI, setIncludeRawAI] = useState(false);
  const [includeSymptoms, setIncludeSymptoms] = useState(true);

  // Generate a preview string based on current settings
  const getPreviewText = () => {
    const options = { includeImages, includeAnnotations, includeRawAI, includeSymptoms };
    
    if (format === 'json') {
      const data = { ...session };
      if (!includeSymptoms) delete (data as any).symptoms;
      if (!includeImages) {
        data.image = { ...data.image, previewUrl: '[REMOVED]', file: null };
      }
      if (!includeAnnotations && data.image) {
        data.image.annotations = [];
      }
      return JSON.stringify(data, null, 2);
    } else {
      // For PDF/Markdown preview
      return generateMarkdownExport(session, options);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
       <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-slate-100">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Export Triage Report</h2>
          <p className="text-sm text-slate-500">Configure format and data privacy options</p>
        </div>
        <button 
          onClick={onBack}
          className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg"
        >
          Cancel
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Settings Panel */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 space-y-6">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-3">Format</label>
            <div className="space-y-2">
              <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-slate-50 transition-colors">
                <input 
                  type="radio" 
                  name="format" 
                  checked={format === 'markdown'} 
                  onChange={() => setFormat('markdown')}
                  className="text-blue-600 focus:ring-blue-500"
                />
                <div>
                  <span className="block font-medium text-slate-800">Markdown (.md)</span>
                </div>
              </label>
              <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-slate-50 transition-colors">
                <input 
                  type="radio" 
                  name="format" 
                  checked={format === 'json'} 
                  onChange={() => setFormat('json')}
                  className="text-blue-600 focus:ring-blue-500"
                />
                <div>
                   <span className="block font-medium text-slate-800">JSON Data (.json)</span>
                </div>
              </label>
              <label className="flex items-center gap-3 p-3 border rounded-lg cursor-pointer hover:bg-slate-50 transition-colors">
                <input 
                  type="radio" 
                  name="format" 
                  checked={format === 'pdf'} 
                  onChange={() => setFormat('pdf')}
                  className="text-blue-600 focus:ring-blue-500"
                />
                <div>
                   <span className="block font-medium text-slate-800">PDF Document (.pdf)</span>
                </div>
              </label>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-6 space-y-3">
             <label className="block text-sm font-bold text-slate-700 mb-3">Data to Include</label>
             
             <label className="flex items-center gap-2 cursor-pointer text-sm text-slate-700">
                <input type="checkbox" checked={includeSymptoms} onChange={e => setIncludeSymptoms(e.target.checked)} className="rounded text-blue-600" />
                Symptom Details
             </label>

             <label className="flex items-center gap-2 cursor-pointer text-sm text-slate-700">
                <input type="checkbox" checked={includeImages} onChange={e => setIncludeImages(e.target.checked)} className="rounded text-blue-600" />
                Images / Video Media
             </label>

             <label className="flex items-center gap-2 cursor-pointer text-sm text-slate-700">
                <input type="checkbox" checked={includeAnnotations} onChange={e => setIncludeAnnotations(e.target.checked)} className="rounded text-blue-600" />
                User Annotations
             </label>

             <label className="flex items-center gap-2 cursor-pointer text-sm text-slate-700">
                <input type="checkbox" checked={includeRawAI} onChange={e => setIncludeRawAI(e.target.checked)} className="rounded text-blue-600" />
                Raw AI Reasoning
             </label>
          </div>

          <button 
            onClick={() => onExportAction({ format, includeImages, includeAnnotations, includeRawAI, includeSymptoms })}
            className="w-full bg-blue-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors shadow-md mt-4"
          >
            Download Report
          </button>
        </div>

        {/* Preview Panel */}
        <div className="md:col-span-2 bg-slate-50 rounded-xl border border-slate-200 flex flex-col overflow-hidden h-[500px]">
          <div className="bg-slate-100 p-3 border-b border-slate-200 flex justify-between items-center">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">File Preview</span>
            <span className="text-xs font-mono text-slate-400">{format.toUpperCase()}</span>
          </div>
          <div className="flex-1 overflow-auto p-4">
             <pre className="text-xs font-mono text-slate-700 whitespace-pre-wrap">
               {getPreviewText()}
             </pre>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExportScreen;
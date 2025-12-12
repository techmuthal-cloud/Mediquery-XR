import React from 'react';
import { Session } from '../types';
import { getTriageColor, getTriageBadge } from '../utils/formatting';

interface Props {
  session: Session;
  onNew: () => void;
  onExport: () => void;
  onVisualAnalysis: () => void;
}

const TriageResult: React.FC<Props> = ({ session, onNew, onExport, onVisualAnalysis }) => {
  const { result, image } = session;

  if (!result) return null;

  return (
    <div className="space-y-6 animate-fade-in pb-20">
      {/* Top Status Card */}
      <div className={`p-6 rounded-xl border-2 ${getTriageColor(result.triageLevel)} shadow-sm`}>
        <div className="flex justify-between items-start">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider opacity-80">Assessment Status</span>
            <h2 className="text-2xl font-bold mt-1">{getTriageBadge(result.triageLevel)}</h2>
          </div>
          <div className="bg-white/50 rounded-lg px-3 py-1 text-sm font-bold">
            Score: {result.severityScore}/100
          </div>
        </div>
        <p className="mt-4 text-sm opacity-90">
          Based on the analysis of provided symptoms and images. This is not a diagnosis.
        </p>
      </div>

      {/* Red Flags Alert */}
      {result.redFlags.length > 0 && (
        <div className="bg-red-50 border border-red-200 p-4 rounded-xl">
          <h3 className="text-red-800 font-bold flex items-center gap-2 mb-2">
            <span>🚨</span> Potential Red Flags
          </h3>
          <ul className="list-disc list-inside text-sm text-red-700 space-y-1">
            {result.redFlags.map((flag, i) => <li key={i}>{flag}</li>)}
          </ul>
        </div>
      )}

      {/* Top Conditions */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
        <h3 className="text-lg font-bold text-slate-800 mb-4">Possible Conditions</h3>
        <div className="space-y-4">
          {result.topConditions.map((condition, idx) => (
            <div key={idx}>
              <div className="flex justify-between text-sm mb-1">
                <span className="font-medium text-slate-700">{condition.name}</span>
                <span className="text-slate-500">{(condition.probability * 100).toFixed(0)}% match</span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-2.5">
                <div 
                  className="bg-blue-600 h-2.5 rounded-full" 
                  style={{ width: `${condition.probability * 100}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Visual Findings Link */}
      {image.previewUrl && (
        <div className="bg-slate-900 rounded-xl p-4 flex items-center justify-between text-white shadow-md cursor-pointer hover:bg-slate-800 transition-colors" onClick={onVisualAnalysis}>
           <div className="flex items-center gap-4">
             <div className="w-12 h-12 bg-white/10 rounded-lg flex items-center justify-center">
               <span className="text-2xl">🔍</span>
             </div>
             <div>
               <h3 className="font-bold">Visual Analysis Available</h3>
               <p className="text-xs text-slate-300">View detailed image inspection & overlays</p>
             </div>
           </div>
           <button className="px-4 py-2 bg-blue-600 rounded-lg text-sm font-bold hover:bg-blue-500">
             View Details
           </button>
        </div>
      )}

      {/* Recommendations */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
        <h3 className="text-lg font-bold text-slate-800 mb-4">Recommended Actions</h3>
        <ul className="space-y-3">
          {result.recommendations.map((rec, i) => (
            <li key={i} className="flex gap-3 text-slate-700 text-sm">
              <span className="text-blue-500 font-bold">•</span>
              {rec}
            </li>
          ))}
        </ul>
      </div>

      {/* Reasoning */}
      <div className="bg-slate-50 p-6 rounded-xl border border-slate-200">
        <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wide mb-3">AI Reasoning</h3>
        <ul className="space-y-2">
          {result.reasoningBullets.map((bullet, i) => (
            <li key={i} className="text-sm text-slate-600 italic">"{bullet}"</li>
          ))}
        </ul>
      </div>

      {/* Action Buttons */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-slate-200 flex gap-4 max-w-4xl mx-auto z-40">
        <button 
          onClick={onNew}
          className="flex-1 py-3 px-4 rounded-lg border border-slate-300 font-medium text-slate-700 hover:bg-slate-50"
        >
          New Triage
        </button>
        <button 
          onClick={onExport}
          className="flex-1 py-3 px-4 rounded-lg bg-blue-600 font-bold text-white hover:bg-blue-700 shadow-md"
        >
          Export Report
        </button>
      </div>
    </div>
  );
};

export default TriageResult;
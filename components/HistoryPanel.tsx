import React from 'react';
import { Session } from '../types';
import { formatDate, getTriageColor } from '../utils/formatting';

interface Props {
  history: Session[];
  onRestore: (session: Session) => void;
  onClear: () => void;
}

const HistoryPanel: React.FC<Props> = ({ history, onRestore, onClear }) => {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800">Past Sessions</h2>
        {history.length > 0 && (
          <button onClick={onClear} className="text-sm text-red-600 hover:underline">
            Clear History
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl border border-dashed border-slate-300">
          <p className="text-slate-500">No history found.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {history.map(session => (
            <div 
              key={session.id} 
              className="bg-white p-4 rounded-lg shadow-sm border border-slate-200 hover:border-blue-300 transition-colors cursor-pointer"
              onClick={() => onRestore(session)}
            >
              <div className="flex justify-between items-start mb-2">
                <span className="text-xs font-mono text-slate-400">{formatDate(session.createdAt)}</span>
                {session.result && (
                  <span className={`text-xs px-2 py-0.5 rounded-full border ${getTriageColor(session.result.triageLevel)}`}>
                    {session.result.triageLevel.toUpperCase()}
                  </span>
                )}
              </div>
              <h3 className="font-semibold text-slate-800 truncate mb-1">
                {session.symptoms.text || "No description"}
              </h3>
              <p className="text-xs text-slate-500">
                {session.result?.topConditions[0]?.name || "Not analyzed"}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default HistoryPanel;
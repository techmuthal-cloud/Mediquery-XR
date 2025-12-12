import React, { useState } from 'react';
import { SymptomData } from '../types';
import BodyMapSelector from './BodyMapSelector';

interface Props {
  data: SymptomData;
  updateData: (d: Partial<SymptomData>) => void;
  onNext: () => void;
  onVoice: () => void;
  onAnalyzeDirectly: () => void;
}

const COMMON_TAGS = ["Fever", "Rash", "Cough", "Bleeding", "Pain", "Nausea", "Dizziness"];

const SymptomInput: React.FC<Props> = ({ data, updateData, onNext, onVoice, onAnalyzeDirectly }) => {
  const [error, setError] = useState<string | null>(null);

  const validateAndNext = () => {
    if (!data.text.trim()) {
      setError("Please describe your symptoms before proceeding.");
      return;
    }
    setError(null);
    onNext();
  };

  const validateAndAnalyze = () => {
    if (!data.text.trim()) {
      setError("Please describe your symptoms first.");
      return;
    }
    setError(null);
    onAnalyzeDirectly();
  };

  const toggleTag = (tag: string) => {
    const newTags = data.tags.includes(tag)
      ? data.tags.filter(t => t !== tag)
      : [...data.tags, tag];
    updateData({ tags: newTags });
  };

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column: Text Input */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 h-fit">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-slate-800">Describe Symptoms</h2>
             <button 
               onClick={onVoice} 
               className="text-xs text-blue-600 hover:text-blue-800 flex items-center gap-1 font-bold bg-blue-50 px-3 py-1.5 rounded-full transition-colors"
             >
               <span className="material-icons text-sm">mic</span> Dictate
             </button>
          </div>
          
          <label className="block mb-2 text-sm font-bold text-slate-700">What are you feeling?</label>
          <textarea
            value={data.text}
            onChange={(e) => updateData({ text: e.target.value })}
            placeholder="e.g., 'red rash on left forearm for 3 days, itching'"
            className={`w-full p-4 border rounded-xl h-40 focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all resize-none text-slate-700 leading-relaxed ${
              error ? 'border-red-500 bg-red-50' : 'border-slate-200 bg-slate-50 focus:bg-white'
            }`}
            aria-invalid={!!error}
          />
          {error && <p className="text-red-600 text-sm mt-2 flex items-center gap-1"><span className="material-icons text-sm">error</span>{error}</p>}

          <div className="mt-8 grid grid-cols-1 gap-6">
            <div>
              <label className="block mb-2 text-sm font-bold text-slate-700">Pain Intensity</label>
              <div className="flex items-center gap-4">
                 <input
                  type="range"
                  min="1"
                  max="10"
                  value={data.painLevel}
                  onChange={(e) => updateData({ painLevel: parseInt(e.target.value) })}
                  className="flex-1 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white shadow-sm ${
                  data.painLevel < 4 ? 'bg-green-500' : data.painLevel < 8 ? 'bg-yellow-500' : 'bg-red-500'
                }`}>
                  {data.painLevel}
                </div>
              </div>
              <div className="flex justify-between text-xs text-slate-400 mt-1 px-1">
                <span>Mild</span>
                <span>Moderate</span>
                <span>Severe</span>
              </div>
            </div>

            <div>
              <label className="block mb-2 text-sm font-bold text-slate-700">Duration</label>
              <div className="flex gap-2">
                <input
                  type="number"
                  min="1"
                  value={data.duration}
                  onChange={(e) => updateData({ duration: e.target.value })}
                  className="w-24 p-2.5 border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-blue-500 outline-none"
                />
                <select
                  value={data.durationUnit}
                  onChange={(e) => updateData({ durationUnit: e.target.value as any })}
                  className="flex-1 p-2.5 border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  <option value="hours">Hours</option>
                  <option value="days">Days</option>
                  <option value="weeks">Weeks</option>
                  <option value="months">Months</option>
                </select>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-slate-100">
            <label className="block mb-3 text-sm font-bold text-slate-700">Quick Tags</label>
            <div className="flex flex-wrap gap-2">
              {COMMON_TAGS.map(tag => (
                <button
                  key={tag}
                  onClick={() => toggleTag(tag)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    data.tags.includes(tag)
                      ? 'bg-blue-600 text-white shadow-md transform scale-105'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {data.tags.includes(tag) ? '✓ ' : '+ '}{tag}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Body Map */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 h-fit">
          <h2 className="text-xl font-semibold mb-4 text-slate-800 text-center">Body Map</h2>
          <BodyMapSelector 
            selectedParts={data.bodyParts}
            onChange={(parts) => updateData({ bodyParts: parts })}
          />
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 pt-4 sticky bottom-4 z-10 bg-slate-50/90 backdrop-blur-sm p-4 -mx-4 border-t border-slate-200">
        <button
          onClick={validateAndNext}
          className="flex-1 bg-white border-2 border-blue-600 text-blue-700 font-bold py-3 px-6 rounded-xl hover:bg-blue-50 transition-colors shadow-sm"
        >
          Add Images
        </button>
        <button
          onClick={validateAndAnalyze}
          className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold py-3 px-6 rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all shadow-lg transform hover:-translate-y-0.5"
        >
          Analyze Symptoms
        </button>
      </div>
    </div>
  );
};

export default SymptomInput;
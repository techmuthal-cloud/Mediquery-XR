import React, { useState } from 'react';

interface Props {
  selectedParts: string[];
  onChange: (parts: string[]) => void;
}

const BodyMapSelector: React.FC<Props> = ({ selectedParts, onChange }) => {
  const [view, setView] = useState<'front' | 'back'>('front');

  const togglePart = (part: string) => {
    if (selectedParts.includes(part)) {
      onChange(selectedParts.filter(p => p !== part));
    } else {
      onChange([...selectedParts, part]);
    }
  };

  const isSelected = (part: string) => selectedParts.includes(part);

  // Helper to determine fill color
  const getFill = (part: string) => isSelected(part) ? "#3b82f6" : "#e2e8f0"; // Blue-500 vs Slate-200
  const getHover = "hover:brightness-95 cursor-pointer transition-all duration-200";

  return (
    <div className="flex flex-col items-center w-full max-w-sm mx-auto">
      {/* View Toggle */}
      <div className="flex bg-slate-100 p-1 rounded-lg mb-4 w-full">
        <button
          onClick={() => setView('front')}
          className={`flex-1 py-1.5 text-sm font-bold rounded-md transition-all ${
            view === 'front' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          Front View
        </button>
        <button
          onClick={() => setView('back')}
          className={`flex-1 py-1.5 text-sm font-bold rounded-md transition-all ${
            view === 'back' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          Back View
        </button>
      </div>

      <div className="relative w-full aspect-[3/4] max-h-[350px] bg-white border border-slate-100 rounded-2xl shadow-inner flex items-center justify-center p-4">
        <svg viewBox="0 0 200 400" className="h-full drop-shadow-md">
          {view === 'front' ? (
            <g>
              {/* Head */}
              <path
                d="M100 20 C 85 20, 75 35, 75 55 C 75 75, 85 85, 100 85 C 115 85, 125 75, 125 55 C 125 35, 115 20, 100 20 Z"
                fill={getFill('Head')}
                className={getHover}
                onClick={() => togglePart('Head')}
              />
              {/* Chest */}
              <path
                d="M70 90 L 130 90 L 125 160 L 75 160 Z"
                fill={getFill('Chest')}
                className={getHover}
                onClick={() => togglePart('Chest')}
              />
              {/* Abdomen */}
              <path
                d="M75 165 L 125 165 L 120 220 L 80 220 Z"
                fill={getFill('Abdomen')}
                className={getHover}
                onClick={() => togglePart('Abdomen')}
              />
              {/* Left Arm */}
              <path
                d="M135 95 L 155 100 L 165 180 L 145 185 L 135 150 Z"
                fill={getFill('Left Arm')}
                className={getHover}
                onClick={() => togglePart('Left Arm')}
              />
              {/* Right Arm */}
              <path
                d="M65 95 L 45 100 L 35 180 L 55 185 L 65 150 Z"
                fill={getFill('Right Arm')}
                className={getHover}
                onClick={() => togglePart('Right Arm')}
              />
              {/* Legs (Upper) */}
              <path
                d="M80 225 L 120 225 L 130 300 L 70 300 Z"
                fill={getFill('Legs')}
                className={getHover}
                onClick={() => togglePart('Legs')}
              />
               {/* Legs (Lower) */}
               <path
                d="M70 305 L 130 305 L 125 380 L 75 380 Z"
                fill={getFill('Legs')}
                className={getHover}
                onClick={() => togglePart('Legs')}
              />
            </g>
          ) : (
            <g>
               {/* Head Back */}
              <path
                d="M100 20 C 85 20, 75 35, 75 55 C 75 75, 85 85, 100 85 C 115 85, 125 75, 125 55 C 125 35, 115 20, 100 20 Z"
                fill={getFill('Head')}
                className={getHover}
                onClick={() => togglePart('Head')}
              />
              {/* Upper Back */}
              <path
                d="M70 90 L 130 90 L 125 160 L 75 160 Z"
                fill={getFill('Upper Back')}
                className={getHover}
                onClick={() => togglePart('Upper Back')}
              />
              {/* Lower Back */}
              <path
                d="M75 165 L 125 165 L 120 220 L 80 220 Z"
                fill={getFill('Lower Back')}
                className={getHover}
                onClick={() => togglePart('Lower Back')}
              />
               {/* Left Arm Back */}
               <path
                d="M45 100 L 65 95 L 65 150 L 55 185 L 35 180 Z"
                fill={getFill('Left Arm')}
                className={getHover}
                onClick={() => togglePart('Left Arm')}
              />
              {/* Right Arm Back */}
              <path
                d="M155 100 L 135 95 L 135 150 L 145 185 L 165 180 Z"
                fill={getFill('Right Arm')}
                className={getHover}
                onClick={() => togglePart('Right Arm')}
              />
              {/* Glutes/Legs */}
              <path
                d="M80 225 L 120 225 L 130 300 L 70 300 Z"
                fill={getFill('Glutes/Legs')}
                className={getHover}
                onClick={() => togglePart('Glutes/Legs')}
              />
              <path
                d="M70 305 L 130 305 L 125 380 L 75 380 Z"
                fill={getFill('Glutes/Legs')}
                className={getHover}
                onClick={() => togglePart('Glutes/Legs')}
              />
            </g>
          )}
        </svg>

        {/* Floating label indicator */}
        <div className="absolute top-4 right-4 text-right">
          <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold mb-1">Selected</div>
          <div className="flex flex-col items-end gap-1">
            {selectedParts.length === 0 && <span className="text-xs text-slate-300 italic">None</span>}
            {selectedParts.slice(0, 5).map(p => (
              <span key={p} className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-100">
                {p}
              </span>
            ))}
            {selectedParts.length > 5 && <span className="text-xs text-slate-400">+{selectedParts.length - 5} more</span>}
          </div>
        </div>
      </div>
      
      <p className="text-xs text-slate-400 mt-3 text-center w-full">
        Tap regions to select multiple locations. Use the toggle for back view.
      </p>
    </div>
  );
};

export default BodyMapSelector;
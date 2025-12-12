import React, { useState, useRef, useEffect } from 'react';
import { Session } from '../types';

interface Props {
  session: Session;
  onBack: () => void;
}

const VisualAnalysis: React.FC<Props> = ({ session, onBack }) => {
  const [zoom, setZoom] = useState(1);
  const [showOverlays, setShowOverlays] = useState(true);
  const [showAnnotations, setShowAnnotations] = useState(true);
  const [selectedOverlayId, setSelectedOverlayId] = useState<string | null>(null);
  
  const imgRef = useRef<HTMLImageElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const { image, result } = session;
  const overlays = result?.visualOverlays || [];
  const userAnnotations = image.annotations || [];

  const handleZoomIn = () => setZoom(prev => Math.min(prev + 0.5, 4));
  const handleZoomOut = () => setZoom(prev => Math.max(prev - 0.5, 1));

  if (!image.previewUrl) {
    return (
      <div className="flex flex-col items-center justify-center h-64 space-y-4">
        <p className="text-slate-500">No image available for analysis.</p>
        <button onClick={onBack} className="text-blue-600 hover:underline">Go Back</button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in h-[calc(100vh-100px)] flex flex-col">
      <div className="flex justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-slate-100">
        <h2 className="text-xl font-bold text-slate-800">Visual Analysis Details</h2>
        <div className="flex gap-2">
          <button 
            onClick={onBack}
            className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg"
          >
            Close
          </button>
        </div>
      </div>

      <div className="flex-1 flex gap-6 min-h-0">
        {/* Main Image Viewer */}
        <div className="flex-1 bg-black rounded-xl overflow-hidden relative border border-slate-800 flex items-center justify-center">
          <div 
            ref={containerRef}
            className="relative overflow-auto w-full h-full flex items-center justify-center"
          >
            <div 
              style={{ 
                transform: `scale(${zoom})`, 
                transition: 'transform 0.2s ease-out',
                position: 'relative'
              }}
            >
              <img 
                ref={imgRef}
                src={image.previewUrl} 
                alt="Analyzed Symptom" 
                className="max-w-full max-h-full object-contain"
              />
              
              {/* AI Overlays Layer */}
              {showOverlays && overlays.map(overlay => (
                <div
                  key={overlay.id}
                  className={`absolute border-2 transition-all cursor-pointer ${selectedOverlayId === overlay.id ? 'border-yellow-400 bg-yellow-400/20 z-10' : 'border-blue-500 bg-blue-500/10'}`}
                  style={{
                    left: `${overlay.x * 100}%`,
                    top: `${overlay.y * 100}%`,
                    width: `${overlay.w * 100}%`,
                    height: `${overlay.h * 100}%`
                  }}
                  onClick={() => setSelectedOverlayId(overlay.id)}
                  title={`${overlay.label} (${(overlay.confidence * 100).toFixed(0)}%)`}
                >
                  <span className="absolute -top-6 left-0 bg-blue-600 text-white text-xs px-1.5 py-0.5 rounded shadow-sm whitespace-nowrap">
                    {overlay.label}
                  </span>
                </div>
              ))}

              {/* User Annotations Layer */}
              {showAnnotations && userAnnotations.map(ann => (
                 <div
                  key={ann.id}
                  className="absolute border-2 border-dashed border-red-500 bg-red-500/10 pointer-events-none"
                  style={{
                    left: `${ann.x}px`,
                    top: `${ann.y}px`,
                    width: `${ann.w}px`,
                    height: `${ann.h}px`
                  }}
                />
              ))}
            </div>
          </div>

          {/* Viewer Controls */}
          <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2 bg-slate-900/80 p-2 rounded-lg text-white">
             <button onClick={handleZoomOut} className="w-8 h-8 flex items-center justify-center hover:bg-white/20 rounded">
               -
             </button>
             <span className="flex items-center justify-center px-2 text-sm font-mono">
               {(zoom * 100).toFixed(0)}%
             </span>
             <button onClick={handleZoomIn} className="w-8 h-8 flex items-center justify-center hover:bg-white/20 rounded">
               +
             </button>
          </div>
        </div>

        {/* Sidebar Controls */}
        <div className="w-80 bg-white rounded-xl shadow-sm border border-slate-100 flex flex-col overflow-hidden">
          <div className="p-4 border-b border-slate-100 bg-slate-50">
            <h3 className="font-bold text-slate-700">Display Options</h3>
          </div>
          
          <div className="p-4 space-y-4">
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-sm font-medium text-slate-700">AI Detections</span>
              <input 
                type="checkbox" 
                checked={showOverlays} 
                onChange={(e) => setShowOverlays(e.target.checked)}
                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
              />
            </label>
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-sm font-medium text-slate-700">My Annotations</span>
              <input 
                type="checkbox" 
                checked={showAnnotations} 
                onChange={(e) => setShowAnnotations(e.target.checked)}
                className="w-4 h-4 text-red-600 rounded focus:ring-red-500"
              />
            </label>
          </div>

          <div className="p-4 border-t border-slate-100 flex-1 overflow-auto">
             <h3 className="font-bold text-slate-700 mb-3">Detected Findings</h3>
             {overlays.length === 0 ? (
               <p className="text-sm text-slate-500 italic">No specific regions detected by AI.</p>
             ) : (
               <div className="space-y-2">
                 {overlays.map(overlay => (
                   <div 
                     key={overlay.id}
                     onClick={() => setSelectedOverlayId(overlay.id)}
                     className={`p-3 rounded-lg border text-sm cursor-pointer transition-colors ${selectedOverlayId === overlay.id ? 'bg-blue-50 border-blue-300' : 'bg-white border-slate-200 hover:border-blue-300'}`}
                   >
                     <div className="flex justify-between items-center mb-1">
                       <span className="font-semibold text-slate-800">{overlay.label}</span>
                       <span className="text-xs font-mono bg-slate-100 px-1.5 py-0.5 rounded text-slate-600">
                         {(overlay.confidence * 100).toFixed(0)}%
                       </span>
                     </div>
                     <p className="text-xs text-slate-500">
                       Region: [{(overlay.x * 100).toFixed(0)}, {(overlay.y * 100).toFixed(0)}]
                     </p>
                   </div>
                 ))}
               </div>
             )}

             {userAnnotations.length > 0 && (
               <>
                <h3 className="font-bold text-slate-700 mt-6 mb-3">Manual Annotations</h3>
                <div className="space-y-2">
                   {userAnnotations.map((ann, idx) => (
                     <div key={ann.id} className="p-3 rounded-lg border border-slate-200 bg-slate-50 text-sm">
                        <span className="font-medium text-slate-700">Area {idx + 1}</span>
                        <p className="text-xs text-slate-500">User defined region</p>
                     </div>
                   ))}
                </div>
               </>
             )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default VisualAnalysis;

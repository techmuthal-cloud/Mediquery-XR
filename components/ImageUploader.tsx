import React, { useRef, useState, useEffect } from 'react';
import { ImageData, Annotation } from '../types';

interface Props {
  data: ImageData;
  updateData: (d: Partial<ImageData>) => void;
  onBack: () => void;
  onNext: () => void;
  onAnalyze: () => void;
}

const ImageUploader: React.FC<Props> = ({ data, updateData, onBack, onNext, onAnalyze }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [startPos, setStartPos] = useState({ x: 0, y: 0 });
  
  const isVideo = data.file?.type.startsWith('video/');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const url = URL.createObjectURL(file);
      updateData({ file, previewUrl: url, annotations: [] });
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!canvasRef.current || isVideo) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setStartPos({ x, y });
    setIsDrawing(true);
  };

  const handleMouseUp = (e: React.MouseEvent) => {
    if (!isDrawing || !canvasRef.current || isVideo) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Create new annotation
    const newAnnotation: Annotation = {
      id: crypto.randomUUID(),
      x: Math.min(startPos.x, x),
      y: Math.min(startPos.y, y),
      w: Math.abs(x - startPos.x),
      h: Math.abs(y - startPos.y)
    };
    
    // Only add if it has significant size
    if (newAnnotation.w > 5 && newAnnotation.h > 5) {
      updateData({ annotations: [...data.annotations, newAnnotation] });
    }
    setIsDrawing(false);
  };

  // Draw canvas loop (Only for Images)
  useEffect(() => {
    if (isVideo || !data.previewUrl) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.src = data.previewUrl;
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      // Draw image
      ctx.drawImage(img, 0, 0);
      
      // Draw annotations
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 3;
      data.annotations.forEach(ann => {
        ctx.strokeRect(ann.x, ann.y, ann.w, ann.h);
        ctx.fillStyle = 'rgba(239, 68, 68, 0.2)';
        ctx.fillRect(ann.x, ann.y, ann.w, ann.h);
      });
    };
  }, [data.previewUrl, data.annotations, isVideo]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
        <h2 className="text-xl font-semibold mb-4">Visual Evidence</h2>
        
        {!data.previewUrl ? (
          <div 
            className="border-2 border-dashed border-slate-300 rounded-xl p-10 text-center hover:bg-slate-50 transition-colors cursor-pointer"
            onClick={() => fileInputRef.current?.click()}
          >
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/*,video/mp4" 
              onChange={handleFileChange}
            />
            <div className="text-4xl mb-3">📷 📹</div>
            <p className="font-medium text-slate-700">Click to upload photo or video</p>
            <p className="text-sm text-slate-500 mt-1">Supports JPG, PNG, MP4</p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="relative overflow-hidden rounded-lg border border-slate-200 bg-black flex justify-center">
              {isVideo ? (
                <div className="relative w-full">
                  <video 
                    src={data.previewUrl} 
                    controls 
                    className="max-w-full max-h-[400px] mx-auto" 
                  />
                  <div className="absolute top-2 right-2 bg-blue-600/80 text-white text-xs px-2 py-1 rounded">
                    Video Mode
                  </div>
                </div>
              ) : (
                <>
                  <canvas
                    ref={canvasRef}
                    className="max-w-full h-auto cursor-crosshair touch-none"
                    onMouseDown={handleMouseDown}
                    onMouseUp={handleMouseUp}
                  />
                  <div className="absolute top-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded pointer-events-none">
                    Draw to annotate
                  </div>
                </>
              )}
            </div>
            
            <div className="flex justify-between items-center">
              <p className="text-sm text-slate-500">
                {isVideo ? 'Video loaded' : `${data.annotations.length} annotation${data.annotations.length !== 1 ? 's' : ''} added`}
              </p>
              <button 
                onClick={() => updateData({ file: null, previewUrl: null, annotations: [] })}
                className="text-sm text-red-600 hover:underline"
              >
                Remove {isVideo ? 'Video' : 'Image'}
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-4 pt-4">
        <button
          onClick={onBack}
          className="flex-1 text-slate-600 font-medium px-6 py-3 hover:bg-slate-100 rounded-lg transition-colors border border-transparent"
        >
          Back
        </button>
        {data.previewUrl && (
          <button
            onClick={onAnalyze}
            className="flex-1 bg-indigo-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-indigo-700 transition-colors shadow-md"
          >
            Analyze {isVideo ? 'Media' : 'Image'}
          </button>
        )}
        <button
          onClick={onNext}
          className="flex-1 bg-white text-blue-600 border border-blue-200 font-bold py-3 px-6 rounded-lg hover:bg-blue-50 transition-colors shadow-sm"
        >
          {data.previewUrl ? 'Next: Voice' : 'Skip to Voice'}
        </button>
      </div>
    </div>
  );
};

export default ImageUploader;
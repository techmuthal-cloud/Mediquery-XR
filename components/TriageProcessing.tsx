import React, { useEffect, useState } from 'react';

const steps = [
  "Analyzing reported symptoms...",
  "Processing visual evidence...",
  "Correlating with medical knowledge...",
  "Generating safety recommendations..."
];

const TriageProcessing: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStep(prev => (prev < steps.length - 1 ? prev + 1 : prev));
    }, 800);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed inset-0 bg-white/95 z-50 flex flex-col items-center justify-center p-4 animate-fade-in" role="dialog" aria-label="Processing Triage">
      <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mb-8"></div>
      
      <h2 className="text-2xl font-bold text-slate-800 mb-2">Analyzing Data</h2>
      
      <div className="w-full max-w-md bg-slate-100 rounded-full h-2 mb-6 overflow-hidden">
        <div 
          className="bg-blue-600 h-full transition-all duration-500 ease-out"
          style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
        />
      </div>

      <div className="h-8 text-center" aria-live="polite">
        <p className="text-slate-600 font-medium animate-pulse">
          {steps[currentStep]}
        </p>
      </div>

      <p className="absolute bottom-8 text-xs text-slate-400">
        MediQuery XR • Secure Mock Environment
      </p>
    </div>
  );
};

export default TriageProcessing;
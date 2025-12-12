import React from 'react';
import { ScreenName } from '../types';

interface HeaderProps {
  setScreen: (s: ScreenName) => void;
}

const Header: React.FC<HeaderProps> = ({ setScreen }) => {
  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-4xl mx-auto px-4 py-3 flex justify-between items-center">
        <div 
          className="flex items-center gap-2 cursor-pointer" 
          onClick={() => setScreen('home')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && setScreen('home')}
        >
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">
            M
          </div>
          <div>
            <h1 className="font-bold text-gray-900 leading-tight">MediQuery XR</h1>
            <p className="text-xs text-gray-500 tracking-wide">AI TRIAGE DEMO</p>
          </div>
        </div>

        <nav className="flex items-center gap-2 md:gap-4">
          <button 
            onClick={() => setScreen('chat')}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-700 rounded-full text-sm font-bold hover:bg-blue-100 transition-colors"
          >
            <span className="material-icons text-sm">chat</span>
            <span className="hidden sm:inline">AI Chat</span>
          </button>
          <div className="w-px h-6 bg-slate-200 mx-1 hidden sm:block"></div>
          <button 
            onClick={() => setScreen('history')}
            className="text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors hidden sm:block"
          >
            History
          </button>
          <button 
            onClick={() => setScreen('settings')}
            className="text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors"
          >
            Settings
          </button>
        </nav>
      </div>
      
      {/* Disclaimer Banner */}
      <div className="bg-blue-50 border-b border-blue-100 text-center py-1.5 px-4" role="alert">
        <p className="text-xs text-blue-800 font-medium">
          ⚠️ Educational Demo Only. Not a medical diagnosis. Call 911 for emergencies.
        </p>
      </div>
    </header>
  );
};

export default Header;

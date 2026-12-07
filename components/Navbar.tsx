
import React from 'react';
import Logo from './Logo';

interface NavbarProps {
  activeTab: 'home' | 'library';
  setActiveTab: (tab: 'home' | 'library') => void;
}

const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab }) => {
  return (
    <nav className="sticky top-0 z-50 bg-black/80 backdrop-blur-md border-b border-white/5 px-6 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3 cursor-pointer group" onClick={() => setActiveTab('home')}>
          <Logo className="w-9 h-9 transition-transform group-hover:rotate-12" />
          <span className="text-2xl font-outfit font-black tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-200 to-slate-500 italic">
            MOTIVEAI
          </span>
        </div>
        
        <div className="hidden md:flex items-center gap-8 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">
          <button 
            onClick={() => setActiveTab('home')}
            className={`hover:text-white transition-all ${activeTab === 'home' ? 'text-red-500 border-b-2 border-red-500 pb-1' : ''}`}
          >
            Studio
          </button>
          <button 
            onClick={() => setActiveTab('library')}
            className={`hover:text-white transition-all ${activeTab === 'library' ? 'text-red-500 border-b-2 border-red-500 pb-1' : ''}`}
          >
            Voices
          </button>
        </div>

        <div className="flex items-center gap-4">
          {/* Action features removed as requested */}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;


import React from 'react';

interface FooterProps {
  setView: (view: 'main' | 'privacy' | 'terms' | 'about') => void;
}

const Footer: React.FC<FooterProps> = ({ setView }) => {
  return (
    <footer className="mt-auto border-t border-white/5 bg-black/40 backdrop-blur-md py-12 px-6">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="flex flex-col items-center md:items-start gap-2">
          <span className="text-xl font-outfit font-black tracking-tighter text-white italic">
            MOTIVEAI
          </span>
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-600">
            Neural Cinema Engine v4.5
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-8 text-[10px] font-black uppercase tracking-[0.2em]">
          <button onClick={() => setView('about')} className="text-slate-500 hover:text-[#FFD700] transition-colors">About</button>
          <button onClick={() => setView('privacy')} className="text-slate-500 hover:text-[#FFD700] transition-colors">Privacy</button>
          <button onClick={() => setView('terms')} className="text-slate-500 hover:text-[#FFD700] transition-colors">Terms</button>
          <a href="mailto:spacyia@outlook.com" className="text-slate-500 hover:text-[#FFD700] transition-colors">Contact</a>
        </div>

        <p className="text-[9px] font-bold text-slate-700 uppercase tracking-widest text-center md:text-right">
          © {new Date().getFullYear()} MotiveAI Production. <br/>All Neural Weights Reserved.
        </p>
      </div>
    </footer>
  );
};

export default Footer;

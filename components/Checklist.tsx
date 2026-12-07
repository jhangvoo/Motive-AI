
import React, { useEffect, useState } from 'react';

interface ChecklistItemProps {
  label: string;
  isComplete: boolean;
  isSelected: boolean;
  onClick: () => void;
}

const ChecklistItem: React.FC<ChecklistItemProps> = ({ label, isComplete, isSelected, onClick }) => {
  const [showSparkle, setShowSparkle] = useState(false);

  useEffect(() => {
    if (isComplete) {
      setShowSparkle(true);
      const timer = setTimeout(() => setShowSparkle(false), 1000);
      return () => clearTimeout(timer);
    }
  }, [isComplete]);

  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className={`w-full flex items-center gap-3 px-3 py-2.5 transition-all duration-200 group pointer-events-auto relative z-10 text-left ${
        isSelected 
          ? 'bg-[#FFD700] text-[#000000] shadow-sm' 
          : 'bg-transparent text-[#EEEEEE] hover:bg-[#333333]'
      }`}
    >
      <div className="relative shrink-0">
        <div className={`w-5 h-5 rounded-sm border transition-all duration-300 flex items-center justify-center ${
          isComplete 
            ? (isSelected ? 'bg-[#000000] border-[#000000]' : 'bg-[#dc2626] border-[#dc2626]') 
            : 'border-[#555555] bg-black/40'
        }`}>
          {isComplete && (
            <svg 
              className={`w-3.5 h-3.5 ${isSelected ? 'text-[#FFD700]' : 'text-white'}`} 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="4" 
              strokeLinecap="round" 
              strokeLinejoin="round"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          )}
        </div>
      </div>
      
      <span className={`text-[11px] font-bold uppercase tracking-wider transition-all duration-200 ${
        isSelected ? 'italic' : isComplete ? 'text-[#EEEEEE]' : 'text-slate-400'
      }`}>
        {label}
      </span>
    </button>
  );
};

interface ChecklistProps {
  steps: {
    script: boolean;
    voice: boolean;
    visual: boolean;
    motion: boolean;
  };
  selectedStep: string;
  onSelectStep: (step: string) => void;
}

const Checklist: React.FC<ChecklistProps> = ({ steps, selectedStep, onSelectStep }) => {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <div className="bg-[#1E1E1E] border border-[#555555] rounded-[8px] overflow-hidden shadow-xl relative z-[100] pointer-events-auto min-w-[180px] max-w-[300px] mx-auto lg:mx-0">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-4 py-3 bg-[#111111] group border-b border-[#333333]"
      >
        <h4 className={`text-[10px] font-black uppercase tracking-[0.3em] transition-colors ${selectedStep === 'Production Status' ? 'text-[#FFD700]' : 'text-slate-400'}`}>
          Production Status
        </h4>
        <div className={`transition-transform duration-300 ${isOpen ? 'rotate-180' : 'rotate-0'}`}>
          <svg className="w-3.5 h-3.5 text-slate-500 group-hover:text-[#FFD700]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </button>

      <div className={`transition-all duration-300 overflow-y-auto ${isOpen ? 'max-h-[300px] opacity-100' : 'max-h-0 opacity-0'}`}>
        <ChecklistItem 
          label="Narrative Drafted" 
          isComplete={steps.script} 
          isSelected={selectedStep === 'Narrative Drafted'}
          onClick={() => onSelectStep('Narrative Drafted')}
        />
        <ChecklistItem 
          label="Neural Voice Synced" 
          isComplete={steps.voice} 
          isSelected={selectedStep === 'Neural Voice Synced'}
          onClick={() => onSelectStep('Neural Voice Synced')}
        />
        <ChecklistItem 
          label="Neural Parody Rendered" 
          isComplete={steps.visual} 
          isSelected={selectedStep === 'Neural Parody Rendered'}
          onClick={() => onSelectStep('Neural Parody Rendered')}
        />
        <ChecklistItem 
          label="Motion Design" 
          isComplete={steps.motion} 
          isSelected={selectedStep === 'Motion Design'}
          onClick={() => onSelectStep('Motion Design')}
        />
      </div>
    </div>
  );
};

export default Checklist;

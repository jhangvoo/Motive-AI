
import React, { useEffect, useState } from 'react';

const SplashScreen: React.FC = () => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    // Faster splash to improve perceived speed
    const timer = setTimeout(() => {
      setIsVisible(false);
    }, 1800);
    return () => clearTimeout(timer);
  }, []);

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-[100] bg-black flex items-center justify-center overflow-hidden animate-out fade-out duration-1000 fill-mode-forwards">
      <div className="absolute inset-0 bg-gradient-to-tr from-black via-slate-950 to-red-950 opacity-80" />
      <div className="relative z-10 flex flex-col items-center gap-12">
        <div className="relative w-24 h-24">
          <div className="absolute inset-0 border-2 border-red-600/20 rounded-full" />
          <div className="absolute inset-0 border-t-2 border-red-600 rounded-full animate-spin duration-1000" />
          <div className="absolute inset-4 border-b-2 border-orange-500/50 rounded-full animate-spin-reverse duration-1500" />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-2 h-2 bg-white rounded-full shadow-[0_0_15px_#fff] animate-ping" />
          </div>
        </div>
        <div className="flex flex-col items-center gap-2">
           <div className="h-0.5 w-48 bg-white/10 rounded-full overflow-hidden">
             <div className="h-full bg-gradient-to-r from-red-600 to-orange-500 animate-progress-load" />
           </div>
           <span className="text-[10px] font-black text-slate-500 uppercase tracking-[1em] animate-pulse">
             Directing Neural Engine
           </span>
        </div>
      </div>
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes spin-reverse {
          from { transform: rotate(360deg); }
          to { transform: rotate(0deg); }
        }
        .animate-spin-reverse {
          animation: spin-reverse linear infinite;
        }
        @keyframes progress-load {
          0% { width: 0%; transform: translateX(-100%); }
          50% { width: 70%; transform: translateX(0); }
          100% { width: 100%; transform: translateX(100%); }
        }
        .animate-progress-load {
          animation: progress-load 2s ease-in-out infinite;
        }
      `}} />
    </div>
  );
};

export default SplashScreen;

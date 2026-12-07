
import React from 'react';

interface AudioWaveformProps {
  isPlaying: boolean;
  speed?: number;
  isPaused?: boolean;
}

const AudioWaveform: React.FC<AudioWaveformProps> = ({ isPlaying, speed = 1, isPaused = false }) => {
  const bars = Array.from({ length: 32 });
  
  // Base duration is 0.6s. Higher speed = lower duration.
  const duration = 0.6 / speed;
  
  return (
    <div className="flex items-end justify-center gap-0.5 h-10 w-full">
      {bars.map((_, i) => (
        <div
          key={i}
          className={`w-1 rounded-full transition-all duration-300 ${
            isPlaying ? 'bg-gradient-to-t from-red-600 to-orange-500 animate-waveform-pulse' : 'h-1.5 bg-slate-800'
          }`}
          style={{
            height: isPlaying ? `${20 + Math.random() * 80}%` : '6px',
            animationDelay: `${i * 0.04}s`,
            animationDuration: `${duration}s`,
            animationPlayState: isPaused ? 'paused' : 'running'
          } as React.CSSProperties}
        />
      ))}
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes waveform-pulse {
          0%, 100% { transform: scaleY(1); }
          50% { transform: scaleY(1.3); }
        }
        .animate-waveform-pulse {
          animation-name: waveform-pulse;
          animation-timing-function: ease-in-out;
          animation-iteration-count: infinite;
        }
      `}} />
    </div>
  );
};

export default AudioWaveform;

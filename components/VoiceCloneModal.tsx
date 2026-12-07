
import React, { useState, useRef, useEffect } from 'react';
import { GenerationSettings } from '../types';
import { GoogleGenAI, Type } from "@google/genai";

interface VoiceCloneModalProps {
  onClose: () => void;
  onSuccess: (name: string, recording: Blob, baseVoice: string, settings: GenerationSettings) => void;
}

const VoiceCloneModal: React.FC<VoiceCloneModalProps> = ({ onClose, onSuccess }) => {
  const [cloneName, setCloneName] = useState('');
  const [selectedBase, setSelectedBase] = useState('Puck');
  const [settings, setSettings] = useState<GenerationSettings>({
    speed: 1.0,
    pitch: 1.0,
    intensity: 80,
    emphasis: true
  });
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [status, setStatus] = useState<'idle' | 'recording' | 'processing' | 'analyzing' | 'success'>('idle');
  const [error, setError] = useState<string | null>(null);
  const [uploadedBlob, setUploadedBlob] = useState<Blob | null>(null);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const baseVoices = [
    { name: 'Puck', label: 'Male (Titan)', icon: '⚡' },
    { name: 'Fenrir', label: 'Male (Warlord)', icon: '☢️' },
    { name: 'Kore', label: 'Soft (Wisdom)', icon: '🧘' },
    { name: 'Zephyr', label: 'Female (Spark)', icon: '✨' },
    { name: 'Charon', label: 'Female (Sarge)', icon: '🎖️' }
  ];

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, []);

  const blobToBase64 = (blob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = (reader.result as string).split(',')[1];
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  };

  const analyzeAudioSignature = async (blob: Blob) => {
    setStatus('analyzing');
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const base64Audio = await blobToBase64(blob);
      
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: blob.type || 'audio/wav',
                data: base64Audio
              }
            },
            {
              text: `Analyze this voice sample. Recommend the best matching base voice from this list: [Puck, Fenrir, Kore, Zephyr, Charon]. 
              Also provide recommended speed (0.5 to 2.0) and pitch (0.5 to 2.0) settings to mimic it.
              Return JSON: { "recommendedBase": "VoiceName", "speed": 1.0, "pitch": 1.0, "analysis": "brief description" }`
            }
          ]
        },
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              recommendedBase: { type: Type.STRING },
              speed: { type: Type.NUMBER },
              pitch: { type: Type.NUMBER },
              analysis: { type: Type.STRING }
            },
            required: ["recommendedBase", "speed", "pitch"]
          }
        }
      });

      const data = JSON.parse(response.text || '{}');
      if (data.recommendedBase) {
        setSelectedBase(data.recommendedBase);
        setSettings(prev => ({
          ...prev,
          speed: data.speed || 1.0,
          pitch: data.pitch || 1.0
        }));
      }
      setUploadedBlob(blob);
      setStatus('idle');
    } catch (err) {
      console.error("Analysis failed", err);
      setUploadedBlob(blob); // Still allow if analysis fails
      setStatus('idle');
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!cloneName.trim()) {
        setCloneName(file.name.split('.')[0]);
      }
      analyzeAudioSignature(file);
    }
  };

  const handleStartAttempt = () => {
    if (!cloneName.trim()) {
      setError('A name is required to log the clone.');
      return;
    }
    startRecording();
  };

  const startRecording = async () => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        setUploadedBlob(audioBlob);
        setStatus('idle');
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setStatus('recording');
      setRecordingTime(0);
      
      timerRef.current = window.setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);

    } catch (err) {
      setError('Stage mic access denied. Enable permissions in browser.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) window.clearInterval(timerRef.current);
    }
  };

  const handleFinalize = () => {
    if (!uploadedBlob) {
      setError('Neural sample missing. Record or upload a file.');
      return;
    }
    setStatus('processing');
    setTimeout(() => {
      setStatus('success');
      setTimeout(() => {
        onSuccess(cloneName, uploadedBlob, selectedBase, settings);
        onClose();
      }, 1500);
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/95 backdrop-blur-md animate-in fade-in duration-300">
      <div className="bg-slate-950 border border-white/10 w-full max-w-xl rounded-[2.5rem] overflow-hidden shadow-2xl relative">
        <div className="absolute inset-0 bg-gradient-to-br from-red-600/5 via-transparent to-transparent opacity-50" />
        
        <div className="p-8 md:p-12 space-y-6 relative z-10 max-h-[90vh] overflow-y-auto no-scrollbar">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-outfit font-black text-white italic uppercase tracking-tighter">Neural Lab</h2>
              <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mt-1">Voice Cloning & Matrix Alignment</p>
            </div>
            <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors p-2">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
            </button>
          </div>

          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-300 uppercase tracking-widest block ml-2">Clone Identity</label>
                <input
                  type="text"
                  value={cloneName}
                  onChange={(e) => {
                    setCloneName(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="e.g. Master Narrator"
                  className={`w-full bg-black/60 border ${error ? 'border-red-600/50' : 'border-white/20'} rounded-2xl px-6 py-4 text-white font-medium outline-none focus:border-red-600 transition-all placeholder:text-slate-500`}
                  disabled={status === 'processing' || status === 'analyzing'}
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-300 uppercase tracking-widest block ml-2">Neural Blueprint Match</label>
                <select
                  value={selectedBase}
                  onChange={(e) => setSelectedBase(e.target.value)}
                  className="w-full bg-black/60 border border-white/20 rounded-2xl px-6 py-4 text-white font-medium outline-none focus:border-red-600 appearance-none transition-all"
                  disabled={status === 'processing' || status === 'analyzing'}
                >
                  {baseVoices.map(bv => (
                    <option key={bv.name} value={bv.name} className="bg-slate-900">{bv.icon} {bv.label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="bg-white/5 p-6 rounded-3xl border border-white/10 space-y-6">
               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div className="space-y-3">
                   <div className="flex justify-between items-center">
                     <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Neural Pitch Map</span>
                     <span className="text-[9px] font-black text-red-500">{settings.pitch.toFixed(1)}x</span>
                   </div>
                   <input 
                     type="range" min="0.5" max="2.0" step="0.1" 
                     value={settings.pitch}
                     onChange={(e) => setSettings({...settings, pitch: parseFloat(e.target.value)})}
                     className="w-full accent-red-600 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer"
                   />
                 </div>
                 <div className="space-y-3">
                   <div className="flex justify-between items-center">
                     <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Synthesis Speed</span>
                     <span className="text-[9px] font-black text-red-500">{settings.speed.toFixed(1)}x</span>
                   </div>
                   <input 
                     type="range" min="0.5" max="2.0" step="0.1" 
                     value={settings.speed}
                     onChange={(e) => setSettings({...settings, speed: parseFloat(e.target.value)})}
                     className="w-full accent-red-600 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer"
                   />
                 </div>
               </div>
            </div>

            {error && (
              <div className="p-4 bg-red-600/10 border border-red-600/20 rounded-2xl text-red-500 text-[10px] font-black uppercase tracking-widest animate-in slide-in-from-top-1 text-center">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Record Option */}
              <div className={`bg-black/40 rounded-3xl p-6 flex flex-col items-center justify-center border transition-all ${status === 'recording' ? 'border-red-600 shadow-[0_0_20px_rgba(220,38,38,0.2)]' : 'border-white/10'} min-h-[200px]`}>
                {status === 'recording' ? (
                  <div className="flex flex-col items-center gap-6">
                    <div className="flex items-center gap-4">
                      <div className="w-3 h-3 bg-red-600 rounded-full animate-ping shadow-[0_0_15px_#dc2626]" />
                      <span className="text-3xl font-black text-white italic tracking-tighter">{recordingTime}S</span>
                    </div>
                    <button onClick={stopRecording} className="px-8 py-3 bg-white text-black font-black uppercase text-[9px] tracking-widest rounded-full hover:bg-slate-200 transition-colors">FINISH CAPTURE</button>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-4">
                    <button onClick={handleStartAttempt} className={`w-14 h-14 rounded-full flex items-center justify-center transition-all ${!cloneName.trim() ? 'bg-slate-900 opacity-50' : 'bg-red-600 hover:bg-red-500 shadow-lg active:scale-95'}`}>
                      <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0A5 5 0 015 8a1 1 0 00-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z" clipRule="evenodd"></path></svg>
                    </button>
                    <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest">Live Capture</p>
                  </div>
                )}
              </div>

              {/* Upload Option */}
              <div className={`bg-black/40 rounded-3xl p-6 flex flex-col items-center justify-center border transition-all ${status === 'analyzing' ? 'border-blue-500' : 'border-white/10'} min-h-[200px]`}>
                {status === 'analyzing' ? (
                  <div className="flex flex-col items-center gap-4">
                    <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
                    <p className="text-[9px] font-black text-blue-400 uppercase tracking-widest">Analyzing Waves...</p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-4">
                    <button onClick={() => fileInputRef.current?.click()} className="w-14 h-14 rounded-full bg-slate-800 flex items-center justify-center text-white hover:bg-slate-700 transition-all shadow-lg active:scale-95">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                    </button>
                    <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest">Upload Waveform</p>
                    <input ref={fileInputRef} type="file" accept="audio/*" onChange={handleFileUpload} className="hidden" />
                  </div>
                )}
              </div>
            </div>

            {uploadedBlob && status === 'idle' && (
              <div className="bg-green-500/10 border border-green-500/20 p-4 rounded-2xl flex items-center justify-between animate-in slide-in-from-bottom-2">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                  <span className="text-[9px] font-black text-green-500 uppercase tracking-widest">Neural Sample Ready</span>
                </div>
                <button onClick={() => setUploadedBlob(null)} className="text-green-500/50 hover:text-green-500 text-[9px] font-black uppercase tracking-widest">Discard</button>
              </div>
            )}

            {status === 'processing' ? (
              <div className="bg-red-600/20 border border-red-600/30 p-8 rounded-3xl flex flex-col items-center gap-4 animate-in zoom-in-95">
                <div className="w-10 h-10 border-4 border-red-600 border-t-transparent rounded-full animate-spin" />
                <p className="text-[10px] font-black text-red-500 uppercase tracking-widest">Synthesizing Neural Map...</p>
              </div>
            ) : status === 'success' ? (
              <div className="bg-[#FFD700]/20 border border-[#FFD700]/30 p-8 rounded-3xl flex flex-col items-center gap-4 animate-in zoom-in-95">
                <div className="w-12 h-12 bg-[#FFD700] rounded-full flex items-center justify-center text-black shadow-lg">
                  <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M5 13l4 4L19 7"></path></svg>
                </div>
                <p className="text-xl font-black text-[#FFD700] italic uppercase tracking-tighter">Clone Finalized</p>
              </div>
            ) : (
              <button
                onClick={handleFinalize}
                disabled={!uploadedBlob || !cloneName.trim() || status === 'analyzing'}
                className="w-full py-6 rounded-3xl bg-red-600 text-white font-black text-lg tracking-[0.3em] hover:bg-red-500 shadow-2xl transition-all disabled:opacity-30 disabled:grayscale active:scale-95 uppercase"
              >
                Log to Production
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default VoiceCloneModal;

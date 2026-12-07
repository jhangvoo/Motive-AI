import React, { useState, useRef } from 'react';
import { GoogleGenAI } from "@google/genai";

declare global {
  interface Window {
    aistudio?: {
      hasSelectedApiKey: () => Promise<boolean>;
      openSelectKey: () => Promise<void>;
    };
  }
}

const FaceSwap: React.FC = () => {
  const [sourceImage, setSourceImage] = useState<File | null>(null);
  const [targetImage, setTargetImage] = useState<File | null>(null);
  const [sourcePreview, setSourcePreview] = useState<string | null>(null);
  const [targetPreview, setTargetPreview] = useState<string | null>(null);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sourceInputRef = useRef<HTMLInputElement>(null);
  const targetInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'source' | 'target') => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      if (type === 'source') {
        setSourceImage(file);
        setSourcePreview(reader.result as string);
      } else {
        setTargetImage(file);
        setTargetPreview(reader.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSwap = async () => {
    if (!sourceImage || !targetImage) {
      setError("Please upload both source face and target image.");
      return;
    }

    setIsProcessing(true);
    setError(null);
    setResultImage(null);

    try {
      // 1. Check browser cache (sessionStorage) for existing result
      const cacheKey = `fs_cache_free_${sourceImage.name}_${targetImage.name}_${sourceImage.size}_${targetImage.size}`;
      const cachedResult = sessionStorage.getItem(cacheKey);
      if (cachedResult) {
        setResultImage(cachedResult);
        setIsProcessing(false);
        return;
      }

      // 2. Optimize images in the backend (Local processing using Sharp)
      const formData = new FormData();
      formData.append('source', sourceImage);
      formData.append('target', targetImage);

      const optResponse = await fetch('/api/optimize-images', {
        method: 'POST',
        body: formData,
      });

      if (!optResponse.ok) {
        throw new Error('Local image optimization failed.');
      }

      const { source, target, mimeType } = await optResponse.json();

      // 3. Neural Face Swap using Gemini 2.5 Flash Image (Free Tier)
      // This model is available for free in AI Studio and does not require a paid key selection.
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const prompt = `FREE NEURAL FACE SWAP: 
      Image 1: 'SOURCE IDENTITY'
      Image 2: 'TARGET SCENE'
      
      Perform a realistic face swap. Replace the face in the 'TARGET SCENE' with the identity from the 'SOURCE IDENTITY'.
      
      INSTRUCTIONS:
      - Use advanced blending to match skin tones and lighting.
      - Align the face perfectly with the target's pose and expression.
      - Ensure a seamless transition between the new face and the original head/hair.
      - Maintain the professional quality of the original scene.
      
      Output ONLY the final image.`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [
            { inlineData: { data: source, mimeType } },
            { inlineData: { data: target, mimeType } },
            { text: prompt }
          ]
        }
      });

      const imagePart = response.candidates?.[0]?.content.parts.find(p => !!p.inlineData);
      if (imagePart?.inlineData) {
        const base64 = `data:${mimeType};base64,${imagePart.inlineData.data}`;
        setResultImage(base64);
        // Store in session cache
        try {
          sessionStorage.setItem(cacheKey, base64);
        } catch (e) {
          console.warn("Session storage full, skipping cache.");
        }
      } else {
        throw new Error("Neural engine failed to generate the swapped image.");
      }

    } catch (err: any) {
      console.error('Face Swap Error:', err);
      setError(err.message || "An error occurred during processing.");
    } finally {
      setIsProcessing(false);
    }
  };

  const downloadResult = () => {
    if (!resultImage) return;
    const link = document.createElement('a');
    link.href = resultImage;
    link.download = 'MotiveAI_FaceSwap_Result.jpg';
    link.click();
  };

  return (
    <div className="space-y-12 animate-in fade-in zoom-in-95 duration-700">
      <div className="flex items-center justify-between border-b border-white/5 pb-8">
        <h3 className="text-3xl font-black text-white italic tracking-tighter uppercase flex items-center gap-6">
          <div className="w-10 h-1 bg-[#FFD700]" /> Neural Face Matrix
        </h3>
        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">InsightFace Engine: Active</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Source Upload */}
        <div className="space-y-4">
          <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-2">Source Face (The Identity)</label>
          <div 
            onClick={() => sourceInputRef.current?.click()}
            className={`aspect-square rounded-3xl border-2 border-dashed transition-all cursor-pointer flex flex-col items-center justify-center gap-4 overflow-hidden relative group ${sourcePreview ? 'border-[#FFD700]' : 'border-white/10 hover:border-white/30 bg-black/40'}`}
          >
            {sourcePreview ? (
              <>
                <img src={sourcePreview} className="w-full h-full object-cover" alt="Source" />
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <span className="text-[10px] font-black text-white uppercase tracking-widest">Change Face</span>
                </div>
              </>
            ) : (
              <>
                <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center text-2xl">👤</div>
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Upload Face</span>
              </>
            )}
            <input ref={sourceInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleFileChange(e, 'source')} />
          </div>
        </div>

        {/* Target Upload */}
        <div className="space-y-4">
          <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-2">Target Image (The Scene)</label>
          <div 
            onClick={() => targetInputRef.current?.click()}
            className={`aspect-square rounded-3xl border-2 border-dashed transition-all cursor-pointer flex flex-col items-center justify-center gap-4 overflow-hidden relative group ${targetPreview ? 'border-[#FFD700]' : 'border-white/10 hover:border-white/30 bg-black/40'}`}
          >
            {targetPreview ? (
              <>
                <img src={targetPreview} className="w-full h-full object-cover" alt="Target" />
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <span className="text-[10px] font-black text-white uppercase tracking-widest">Change Scene</span>
                </div>
              </>
            ) : (
              <>
                <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center text-2xl">🎬</div>
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Upload Scene</span>
              </>
            )}
            <input ref={targetInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleFileChange(e, 'target')} />
          </div>
        </div>
      </div>

      <div className="flex flex-col items-center gap-6">
        <button 
          disabled={isProcessing || !sourceImage || !targetImage}
          onClick={handleSwap}
          className="w-full md:w-96 py-6 rounded-2xl bg-[#FFD700] text-black font-black text-lg uppercase tracking-widest hover:scale-105 transition-all disabled:opacity-50 disabled:scale-100 shadow-2xl relative overflow-hidden group"
        >
          <span className="relative z-10">{isProcessing ? 'Neural Processing...' : 'Execute Face Swap'}</span>
          <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
        </button>

        {error && (
          <div className="p-4 bg-red-950/40 border border-red-900/50 rounded-xl text-red-500 text-[10px] font-black uppercase tracking-widest animate-in shake">
            {error}
          </div>
        )}
      </div>

      {resultImage && (
        <div className="space-y-12 mt-12 border-t border-white/5 pt-12 animate-in slide-in-from-bottom-8 duration-700 flex flex-col items-center">
          <div className="w-full flex items-center justify-start mb-8">
            <h3 className="text-2xl font-black text-white italic uppercase tracking-widest flex items-center gap-4">
              <div className="w-8 h-1 bg-red-600"></div> Swapped Masterpiece
            </h3>
          </div>
          
          <div className="w-full max-w-2xl aspect-square rounded-[2.5rem] overflow-hidden border border-white/10 shadow-2xl bg-black/40 mb-8">
            <img src={resultImage} className="w-full h-full object-contain" alt="Result" />
          </div>

          <button 
            onClick={downloadResult}
            className="px-12 py-5 bg-[#FFD700] text-black rounded-2xl text-[12px] font-black uppercase tracking-widest hover:scale-105 transition-all shadow-[0_0_30px_rgba(255,215,0,0.2)]"
          >
            Download Swapped Image
          </button>
        </div>
      )}

      <div className="bg-black/20 p-6 rounded-2xl border border-white/5 space-y-4">
        <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Free Neural Processing Specs</h4>
        <ul className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <li className="flex flex-col gap-1">
            <span className="text-[8px] font-black text-slate-600 uppercase">Model</span>
            <span className="text-[10px] text-white font-bold">Gemini 2.5 (Free Tier)</span>
          </li>
          <li className="flex flex-col gap-1">
            <span className="text-[8px] font-black text-slate-600 uppercase">Processing</span>
            <span className="text-[10px] text-white font-bold">Local Sharp + Neural</span>
          </li>
          <li className="flex flex-col gap-1">
            <span className="text-[8px] font-black text-slate-600 uppercase">Blending</span>
            <span className="text-[10px] text-white font-bold">Seamless Identity</span>
          </li>
          <li className="flex flex-col gap-1">
            <span className="text-[8px] font-black text-slate-600 uppercase">Resolution</span>
            <span className="text-[10px] text-white font-bold">768px Optimized</span>
          </li>
        </ul>
      </div>
    </div>
  );
};

export default FaceSwap;


import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import * as d3 from 'd3';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AudioWaveform from './components/AudioWaveform';
import VoiceCloneModal from './components/VoiceCloneModal';
import SplashScreen from './components/SplashScreen';
import Checklist from './components/Checklist';
import FaceSwap from './components/FaceSwap';
import { VOICE_PROFILES } from './constants';
import { VoiceCategory, VoiceProfile, AppLanguage, GenerationSettings } from './types';
import { PRIVACY_POLICY, TERMS_OF_SERVICE, ABOUT_MOTIVEAI } from './services/legalContent';
import { 
  generateMotivationalVoice, 
  generate1MinProduction, 
  generateMovieImage, 
  generateGenericScript,
  generateNarrationScript,
  generateImageForLine,
  generateMotionPrompts,
  generateMemePrompts,
  generateCinematicPoster,
  generateTrendingTopics,
  TrendingTopic,
  ProductionMood
} from './services/geminiService';

type Mode = 'meme' | 'explain' | 'roast' | 'script' | 'poster' | 'faceswap';
type View = 'main' | 'privacy' | 'terms' | 'about';

interface ModeState {
  text: string;
  audioUrl: string | null;
  audioBlob: Blob | null;
  data?: any;
  voiceStatus: 'Draft' | 'Generating' | 'Ready';
  images?: (string | null)[];
  isImagesGenerating?: boolean;
  retryingIndices?: Set<number>;
  motionPrompts?: string;
  audioFormat?: 'wav' | 'mp3';
}

const PriceChart = ({ data }: { data: number[] }) => {
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (!svgRef.current || data.length === 0) return;
    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();
    const width = 300, height = 100, margin = { top: 10, right: 10, bottom: 20, left: 10 };
    const x = d3.scaleLinear().domain([0, data.length - 1]).range([margin.left, width - margin.right]);
    const y = d3.scaleLinear().domain([d3.min(data) || 0, d3.max(data) || 100]).range([height - margin.bottom, margin.top]);
    const line = d3.line<number>().x((_, i) => x(i)).y(d => y(d)).curve(d3.curveMonotoneX);
    const area = d3.area<number>().x((_, i) => x(i)).y0(height - margin.bottom).y1(d => y(d)).curve(d3.curveMonotoneX);
    const gradient = svg.append("defs").append("linearGradient").attr("id", "chart-gradient").attr("x1", "0%").attr("y1", "0%").attr("x2", "0%").attr("y2", "100%");
    gradient.append("stop").attr("offset", "0%").attr("stop-color", "#FFD700").attr("stop-opacity", 0.4);
    gradient.append("stop").attr("offset", "100%").attr("stop-color", "#FFD700").attr("stop-opacity", 0);
    svg.append("path").datum(data).attr("fill", "url(#chart-gradient)").attr("d", area);
    svg.append("path").datum(data).attr("fill", "none").attr("stroke", "#FFD700").attr("stroke-width", 3).attr("stroke-linecap", "round").attr("d", line).attr("stroke-dasharray", function() { return (this as any).getTotalLength(); }).attr("stroke-dashoffset", function() { return (this as any).getTotalLength(); }).transition().duration(2000).ease(d3.easeExpOut).attr("stroke-dashoffset", 0);
    svg.selectAll(".dot").data(data).enter().append("circle").attr("cx", (_, i) => x(i)).attr("cy", d => y(d)).attr("r", 0).attr("fill", "#FFFFFF").transition().delay((_, i) => i * 150).duration(500).attr("r", 3);
  }, [data]);

  return <svg ref={svgRef} width="100%" height="100" viewBox="0 0 300 100" preserveAspectRatio="none" className="overflow-visible" />;
};

const StockCard = ({ name }: { name: string }) => {
  const [chartData] = useState(() => Array.from({ length: 7 }, () => 40 + Math.random() * 60));
  const latestValue = chartData[chartData.length - 1].toFixed(2);
  const prevValue = chartData[chartData.length - 2];
  const change = (((chartData[chartData.length - 1] - prevValue) / prevValue) * 100).toFixed(1);
  const isPositive = parseFloat(change) >= 0;

  return (
    <div className="bg-[#1a1a1a] border border-white/10 rounded-2xl p-6 shadow-2xl space-y-4 animate-in fade-in slide-in-from-right-8 duration-700">
      <div className="flex items-center justify-between">
        <div className="flex flex-col">
          <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Hype Market Index</span>
          <h4 className="text-xl font-outfit font-black text-white italic truncate max-w-[150px]">{name}</h4>
        </div>
        <div className="text-right">
          <div className={`text-[10px] font-black uppercase tracking-widest ${isPositive ? 'text-green-500' : 'text-red-500'}`}>
            {isPositive ? '▲' : '▼'} {Math.abs(parseFloat(change))}%
          </div>
          <div className="text-2xl font-black text-white italic tracking-tighter">₿ {latestValue}</div>
        </div>
      </div>
      <div className="h-24 w-full bg-black/40 rounded-xl p-2 relative"><PriceChart data={chartData} /></div>
      <div className="flex justify-between items-center text-[8px] font-black text-slate-600 uppercase tracking-[0.2em]">
        <span>7D PERFORMANCE</span>
        <span className="text-[#FFD700]">LIVE SENTIMENT ENGINE</span>
      </div>
    </div>
  );
};

const StoryboardFrame = React.memo(({ index, image, text, onShare, large = false }: { 
  index: number, image: string | null, text: string, onShare: (img: string, text: string) => void, large?: boolean
}) => (
  <div className={`space-y-4 group animate-in fade-in duration-500 ${large ? 'max-w-md mx-auto' : ''}`}>
    <div className="relative aspect-[9/16] rounded-2xl overflow-hidden border border-white/10 bg-black/40 shadow-2xl">
       {!image ? (
         <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
            <div className="w-8 h-8 border-2 border-red-600 border-t-transparent rounded-full animate-spin"></div>
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Neural Render {index+1}</span>
         </div>
       ) : (
         <>
           <img src={image} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105" alt="AI Parody" loading="lazy" />
           <div className="absolute top-4 right-4 flex flex-col gap-2">
             <button onClick={() => onShare(image, text)} className="p-3 bg-black/60 backdrop-blur-md rounded-full text-[#FFD700] opacity-0 group-hover:opacity-100 transition-all border border-[#FFD700]/20 hover:bg-[#FFD700] hover:text-black hover:scale-110 active:scale-95 shadow-2xl">
               <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" /></svg>
             </button>
           </div>
         </>
       )}
    </div>
    {text && <div className="bg-black/20 p-4 rounded-xl border border-white/5"><p className="text-slate-400 text-sm font-medium leading-relaxed italic border-l-2 border-red-600/30 pl-4">{text}</p></div>}
  </div>
));

const TrendingTopicsGrid = ({ topics, onUse }: { topics: TrendingTopic[], onUse: (t: TrendingTopic) => void }) => (
  <div className="space-y-12 animate-in fade-in zoom-in-95 duration-700">
    <div className="flex items-center justify-between border-b border-white/5 pb-8">
       <h3 className="text-3xl font-black text-white italic tracking-tighter uppercase flex items-center gap-6"><div className="w-10 h-1 bg-[#FFD700]" /> Real-Time Trend Matrix</h3>
       <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Grounding: Enabled</span>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
      {topics.map((t, i) => (
        <div key={i} className="bg-[#111111] border border-[#333333] rounded-3xl p-6 flex flex-col justify-between group hover:border-[#FFD700]/50 transition-all shadow-xl relative overflow-hidden">
           <div className="absolute top-0 right-0 p-2 bg-[#FFD700] text-black text-[8px] font-black uppercase tracking-tighter italic opacity-0 group-hover:opacity-100 transition-opacity">Trending</div>
           <div className="space-y-3">
              <div className="text-[8px] font-black text-red-500 uppercase tracking-[0.2em]">{t.category}</div>
              <h4 className="text-lg font-black text-white italic tracking-tighter line-clamp-1">{t.title}</h4>
              <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider leading-relaxed line-clamp-2">{t.why_trending}</p>
              <div className="bg-white/5 p-2 rounded-lg border border-white/5">
                <span className="text-[8px] font-black text-slate-600 uppercase">Meme Hook:</span>
                <p className="text-[9px] text-slate-300 italic">"{t.meme_hook}"</p>
              </div>
           </div>
           <button 
             onClick={() => onUse(t)}
             className="mt-6 w-full py-2.5 rounded-xl bg-white/5 text-white text-[9px] font-black uppercase tracking-widest border border-white/10 group-hover:bg-[#FFD700] group-hover:text-black transition-all"
           >
             Activate Template
           </button>
        </div>
      ))}
    </div>
  </div>
);

const App: React.FC = () => {
  const [showSplash, setShowSplash] = useState(true);
  const [activeTab, setActiveTab] = useState<'home' | 'library'>('home');
  const [activeView, setActiveView] = useState<View>('main');
  const [activeMode, setActiveMode] = useState<Mode>('meme');
  const [selectedLanguage, setSelectedLanguage] = useState<AppLanguage>('english');
  const [mood, setMood] = useState<ProductionMood>('Roast');
  const [audioFormat, setAudioFormat] = useState<'wav' | 'mp3'>('mp3');
  const [inputText, setInputText] = useState('');
  const [descriptionText, setDescriptionText] = useState('');
  const [selectedProductionStep, setSelectedProductionStep] = useState<string>('Narrative Drafted');
  const [trendingTopics, setTrendingTopics] = useState<TrendingTopic[]>([]);
  
  // Audio Controls State
  const [playbackSpeed, setPlaybackSpeed] = useState(1.0);
  const [volume, setVolume] = useState(1.0);
  
  const [scriptState, setScriptState] = useState<ModeState>({ text: '', audioUrl: null, audioBlob: null, voiceStatus: 'Draft', images: [], retryingIndices: new Set(), audioFormat: 'mp3' });
  const [explainState, setExplainState] = useState<ModeState>({ text: '', audioUrl: null, audioBlob: null, data: null, voiceStatus: 'Draft', images: [], isImagesGenerating: false, retryingIndices: new Set(), audioFormat: 'mp3' });
  const [roastState, setRoastState] = useState<ModeState>({ text: '', audioUrl: null, audioBlob: null, data: null, voiceStatus: 'Draft', images: [], isImagesGenerating: false, retryingIndices: new Set(), audioFormat: 'mp3' });
  const [posterState, setPosterState] = useState<ModeState>({ text: '', audioUrl: null, audioBlob: null, voiceStatus: 'Draft', images: [], retryingIndices: new Set(), audioFormat: 'mp3' });
  const [memeState, setMemeState] = useState<{ urls: string[], isGenerating: boolean }>({ urls: [], isGenerating: false });
  const [directorState, setDirectorState] = useState<{ text: string }>({ text: '' });
  
  const [availableVoices, setAvailableVoices] = useState<VoiceProfile[]>(VOICE_PROFILES);
  const [selectedVoice, setSelectedVoice] = useState<VoiceProfile>(VOICE_PROFILES[0]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showCloneModal, setShowCloneModal] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 2000);
    return () => clearTimeout(timer);
  }, []);

  // Sync audio controls with the ref
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackSpeed;
      audioRef.current.volume = volume;
    }
  }, [playbackSpeed, volume, isPlaying]);

  const ensureApiKey = async () => {
    const aistudio = (window as any).aistudio;
    if (aistudio) {
      const hasKey = await aistudio.hasSelectedApiKey();
      if (!hasKey) await aistudio.openSelectKey();
    }
  };

  const handlePlay = useCallback(async (url: string) => {
    if (!audioRef.current) return;
    if (audioRef.current.src !== url) audioRef.current.src = url;
    try { 
      // Re-apply rates on play to handle some browser inconsistencies
      audioRef.current.playbackRate = playbackSpeed;
      audioRef.current.volume = volume;
      await audioRef.current.play(); 
      setIsPlaying(true); 
    } catch (e) { console.error(e); }
  }, [playbackSpeed, volume]);

  const handlePause = useCallback(() => { audioRef.current?.pause(); setIsPlaying(false); }, []);

  const handleReset = useCallback(() => {
    setInputText('');
    setDescriptionText('');
    setTrendingTopics([]);
    setScriptState({ text: '', audioUrl: null, audioBlob: null, voiceStatus: 'Draft', images: [], retryingIndices: new Set(), audioFormat: 'mp3' });
    setExplainState({ text: '', audioUrl: null, audioBlob: null, voiceStatus: 'Draft', data: null, images: [], isImagesGenerating: false, retryingIndices: new Set(), audioFormat: 'mp3' });
    setRoastState({ text: '', audioUrl: null, audioBlob: null, voiceStatus: 'Draft', data: null, images: [], isImagesGenerating: false, retryingIndices: new Set(), audioFormat: 'mp3' });
    setPosterState({ text: '', audioUrl: null, audioBlob: null, voiceStatus: 'Draft', images: [], retryingIndices: new Set(), audioFormat: 'mp3' });
    setMemeState({ urls: [], isGenerating: false });
    setDirectorState({ text: '' });
    setSelectedProductionStep('Narrative Drafted'); setError(null); setActiveView('main');
  }, []);

  const currentModeState = () => {
    if (activeMode === 'script') return scriptState;
    if (activeMode === 'explain') return explainState;
    if (activeMode === 'roast') return roastState;
    if (activeMode === 'poster') return posterState;
    return null;
  };

  const productionSteps = useMemo(() => {
    const state = currentModeState();
    return {
      script: !!(state?.text || memeState.urls.length > 0 || (activeMode === 'poster' && state?.images?.length)),
      voice: !!state?.audioUrl,
      visual: (state?.images?.some(img => !!img)) || (memeState.urls.length > 0),
      motion: !!directorState.text,
      voiceStatus: state?.voiceStatus || 'Draft'
    };
  }, [scriptState, explainState, roastState, posterState, memeState, directorState, activeMode]);

  const handleSynthesizeVoice = async () => {
    await ensureApiKey();
    const state = currentModeState();
    if (!state?.text) return;
    setIsSynthesizing(true);
    const updateStatus = (status: 'Draft' | 'Generating' | 'Ready') => {
      if (activeMode === 'script') setScriptState(s => ({ ...s, voiceStatus: status }));
      else if (activeMode === 'explain') setExplainState(s => ({ ...s, voiceStatus: status }));
      else if (activeMode === 'roast') setRoastState(s => ({ ...s, voiceStatus: status }));
      else if (activeMode === 'poster') setPosterState(s => ({ ...s, voiceStatus: status }));
    };
    updateStatus('Generating');
    try {
      const audioBlob = await generateMotivationalVoice(state.text, selectedVoice, audioFormat);
      const audioUrl = URL.createObjectURL(audioBlob);
      const newState: any = { ...state, audioUrl, audioBlob, voiceStatus: 'Ready', audioFormat };
      if (activeMode === 'script') setScriptState(newState);
      else if (activeMode === 'explain') setExplainState(newState);
      else if (activeMode === 'roast') setRoastState(newState);
      else if (activeMode === 'poster') setPosterState(newState);
      handlePlay(audioUrl); setSelectedProductionStep('Neural Voice Synced');
    } catch (err) { setError("Neural voice sync failed."); updateStatus('Draft'); } finally { setIsSynthesizing(false); }
  };

  const processImageBatch = async (targetName: string, prompts: string[], styleDirective: string = "", setFn: (updater: (prev: ModeState) => ModeState) => void) => {
    setFn(prev => ({ ...prev, isImagesGenerating: true }));
    for (let i = 0; i < prompts.length; i++) {
        try {
          const url = await generateImageForLine(targetName, prompts[i], styleDirective);
          setFn(prev => { const newImages = [...(prev.images || [])]; newImages[i] = url; return { ...prev, images: newImages }; });
        } catch (err) { console.error(`Render ${i+1} fail`); }
    }
    setFn(prev => ({ ...prev, isImagesGenerating: false }));
  };

  const handleTriggerVisuals = async () => {
    await ensureApiKey();
    const state = currentModeState();
    if (!state) return;
    setSelectedProductionStep('Neural Parody Rendered');
    let prompts: string[] = [], name = inputText || "MotiveAI";
    const style = state.data?.visualTheme || "";
    if (activeMode === 'script') {
       prompts = state.text.split(/[.!?]+/).filter(s => s.trim().length > 5).map(p => p.trim());
       setScriptState(prev => ({ ...prev, images: new Array(prompts.length).fill(null) }));
       processImageBatch(name, prompts, style, setScriptState);
    } else if (state.data?.segments) {
       prompts = state.data.segments.map((s: any) => s.visualPrompt);
       if (activeMode === 'explain') {
         setExplainState(prev => ({ ...prev, images: new Array(prompts.length).fill(null) }));
         processImageBatch(name, prompts, style, setExplainState);
       } else if (activeMode === 'roast') {
         setRoastState(prev => ({ ...prev, images: new Array(prompts.length).fill(null) }));
         processImageBatch(name, prompts, style, setRoastState);
       }
    }
  };

  const handleTriggerMotion = async () => {
    await ensureApiKey();
    const state = currentModeState();
    if (!state?.text) return;
    try {
      const motionText = await generateMotionPrompts(state.text);
      setDirectorState({ text: motionText });
      setSelectedProductionStep('Motion Design');
    } catch (err) { setError("Motion map generation failed."); }
  };

  const handleGenerate = async () => {
    const trimmedInput = inputText.toLowerCase().trim();
    if (!trimmedInput) { setError("Target name or title required."); return; }
    
    await ensureApiKey(); 
    setIsGenerating(true); 
    setError(null);
    setTrendingTopics([]);

    // Keyword: trend
    if (trimmedInput === 'trend') {
      try {
        const trends = await generateTrendingTopics(selectedLanguage);
        setTrendingTopics(trends);
        setSelectedProductionStep('Narrative Drafted');
      } catch (err: any) {
        setError("Failed to fetch trends.");
      } finally {
        setIsGenerating(false);
      }
      return;
    }

    try {
      if (activeMode === 'script') {
        const text = await generateNarrationScript(
          inputText, 
          'Explain', 
          mood, 
          selectedLanguage, 
          selectedVoice.name.split(' (')[0]
        );
        setScriptState({ text, audioUrl: null, audioBlob: null, voiceStatus: 'Draft', images: [], retryingIndices: new Set(), audioFormat: 'mp3' });
      } else if (activeMode === 'explain' || activeMode === 'roast') {
        const type = activeMode === 'explain' ? 'explain' : 'roast';
        const result = await generate1MinProduction(inputText, mood, type, selectedLanguage);
        const prompts = result.segments.map((s: any) => s.visualPrompt);
        const style = result.visualTheme || "";
        const newState = { 
          text: result.voiceScript, audioUrl: null, audioBlob: null, voiceStatus: result.voiceStatus as any, 
          data: result, images: new Array(prompts.length).fill(null), isImagesGenerating: true, retryingIndices: new Set(), audioFormat: 'mp3'
        };
        if (activeMode === 'explain') {
          setExplainState(newState); processImageBatch(inputText, prompts, style, setExplainState);
        } else {
          setRoastState(newState); processImageBatch(inputText, prompts, style, setRoastState);
        }
      } else if (activeMode === 'meme') {
        setMemeState({ urls: [], isGenerating: true });
        const prompts = await generateMemePrompts(inputText, mood);
        const urls: string[] = [];
        const memeStyle = "High-end digital painting caricature. Humorous and vibrant cinematic color palette.";
        for (const p of prompts) { try { const url = await generateMovieImage(p, memeStyle); urls.push(url); setMemeState(prev => ({ ...prev, urls: [...urls] })); } catch (e) {}}
        setMemeState({ urls, isGenerating: false });
      } else if (activeMode === 'poster') {
        setPosterState({ text: '', images: [null], isImagesGenerating: true, audioUrl: null, audioBlob: null, voiceStatus: 'Draft', retryingIndices: new Set(), audioFormat: 'mp3' });
        const posterUrl = await generateCinematicPoster(inputText, descriptionText || "A mysterious and epic story.");
        setPosterState(prev => ({ ...prev, images: [posterUrl], isImagesGenerating: false, text: `The Cinematic Poster for ${inputText} is ready for production.` }));
      }
      setSelectedProductionStep('Narrative Drafted');
    } catch (err: any) { setError(err.message || "Production failed."); } finally { setIsGenerating(false); }
  };

  const handleDownloadBundle = () => {
    const state = currentModeState();
    if (activeMode === 'meme') { memeState.urls.forEach((url, i) => { const l = document.createElement('a'); l.href = url; l.download = `MotiveAI_Meme_${i+1}.png`; l.click(); }); return; }
    if (state?.text) { const b = new Blob([state.text], { type: 'text/plain' }); const l = document.createElement('a'); l.href = URL.createObjectURL(b); l.download = `MotiveAI_Script.txt`; l.click(); }
    if (state?.audioUrl) { 
      const ext = state.audioFormat || 'mp3';
      const l = document.createElement('a'); l.href = state.audioUrl; l.download = `MotiveAI_Audio.${ext}`; l.click(); 
    }
    state?.images?.forEach((img, i) => { if (img) { const l = document.createElement('a'); l.href = img; l.download = `MotiveAI_Poster_${i+1}.png`; l.click(); } });
  };

  const handleShareFrame = async (imageUrl: string, text?: string) => {
    if (navigator.share) {
      try { const r = await fetch(imageUrl); const b = await r.blob(); const f = new File([b], 'meme.png', { type: 'image/png' }); await navigator.share({ title: 'MotiveAI', text: `Parody: ${text}`, files: [f] }); } catch (err) { console.error(err); }
    } else { const l = document.createElement('a'); l.href = imageUrl; l.download = `MotiveAI_Meme.png`; l.click(); }
  };

  const renderStoryboard = (state: ModeState) => {
    if (activeMode === 'poster') {
      return (
        <div className="space-y-12 mt-12 border-t border-white/5 pt-12 text-center">
           <h3 className="text-2xl font-black text-white italic uppercase tracking-widest flex items-center justify-center gap-4"><div className="w-8 h-1 bg-red-600"></div> Cinematic Masterpiece</h3>
           <StoryboardFrame index={0} image={state.images?.[0] || null} text="" onShare={handleShareFrame} large={true} />
        </div>
      );
    }
    let segments: any[] = activeMode === 'script' ? state.text.split(/[.!?]+/).filter(s => s.trim().length > 5).map(s => ({ text: s.trim() })) : (state.data?.segments || []);
    if (segments.length === 0 || (!state.images?.some(i => !!i) && !state.isImagesGenerating)) return null;
    return (
      <div className="space-y-12 mt-12 border-t border-white/5 pt-12">
        <div className="flex items-center justify-between">
          <h3 className="text-2xl font-black text-white italic uppercase tracking-widest flex items-center gap-4"><div className="w-8 h-1 bg-red-600"></div> Storyboard Matrix</h3>
          {state.isImagesGenerating && <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-red-600 animate-pulse"></div><span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Rendering</span></div>}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {segments.map((seg, i) => <StoryboardFrame key={i} index={i} image={state.images?.[i] || null} text={seg.text} onShare={handleShareFrame} />)}
        </div>
      </div>
    );
  };

  const state = currentModeState();

  return (
    <>
      <SplashScreen />
      <div className="min-h-screen flex flex-col bg-slate-950 bg-gradient-cinematic">
        {!showSplash && <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />}
        {showCloneModal && <VoiceCloneModal onClose={() => setShowCloneModal(false)} onSuccess={(name, blob, base, sets) => { setAvailableVoices([{ id: VoiceCategory.CLONED, name, description: `Clone of ${base}`, baseVoice: base, icon: '🎙️', tags: ['Cloned'], isCloned: true, settings: sets }, ...availableVoices]); }} />}
        
        {activeView !== 'main' ? (
          <main className="flex-1 max-w-4xl mx-auto py-20 px-6"><button onClick={() => setActiveView('main')} className="text-[10px] font-black text-[#FFD700] uppercase tracking-widest hover:text-white mb-12 flex items-center gap-2"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg> Back to Studio</button><div className="prose prose-invert prose-red max-w-none" dangerouslySetInnerHTML={{ __html: activeView === 'privacy' ? PRIVACY_POLICY : activeView === 'terms' ? TERMS_OF_SERVICE : ABOUT_MOTIVEAI }} /></main>
        ) : (
          <main className={`flex-1 max-w-7xl mx-auto w-full p-6 md:p-10 space-y-12 transition-all duration-700 ${showSplash ? 'opacity-0 scale-95' : 'opacity-100 scale-100'}`}>
            <div className="flex flex-col lg:flex-row items-start justify-between gap-10">
              {/* Feature Selection Sidebar */}
              <div className="w-full lg:w-64 space-y-4 shrink-0">
                <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest italic ml-2 mb-4">Select Feature</h3>
                <div className="flex flex-col gap-2">
                  {[
                    {id: 'poster', label: 'Movie Poster', icon: '📽️'},
                    {id: 'faceswap', label: 'Face Swap', icon: '🎭'},
                    {id: 'meme', label: 'Meme Posters', icon: '🖼️'}, 
                    {id: 'explain', label: '1-Min Explain', icon: '📽️'}, 
                    {id: 'roast', label: '1-Min Roast', icon: '🔥'},
                    {id: 'script', label: 'Draft Script', icon: '✍️'}
                  ].map(m => (
                    <button key={m.id} onClick={() => { setActiveMode(m.id as Mode); setError(null); }} className={`px-6 py-4 rounded-xl font-black text-[11px] uppercase tracking-widest transition-all text-left flex items-center gap-4 border ${activeMode === m.id ? 'bg-[#FFD700] border-[#FFD700] text-black shadow-lg scale-105' : 'bg-[#1E1E1E] border-[#555555] text-white hover:bg-white/5'}`}>
                      <span className="text-lg">{m.icon}</span> {m.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Main Interaction Area */}
              <div className="flex-1 w-full space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-[#1E1E1E] p-1.5 rounded-2xl border border-[#555555] flex justify-between">
                    {['Normal', 'Roast', 'Hard'].map(m => (
                      <button key={m} onClick={() => setMood(m as any)} className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${mood === m ? 'bg-white text-black shadow-md' : 'text-slate-500 hover:text-white'}`}>{m}</button>
                    ))}
                  </div>
                  <div className="bg-[#1E1E1E] p-1.5 rounded-2xl border border-[#555555] flex justify-between">
                    {['English', 'Hindi', 'Hinglish'].map(l => (
                      <button key={l} onClick={() => setSelectedLanguage(l.toLowerCase() as AppLanguage)} className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${selectedLanguage === l.toLowerCase() ? 'bg-red-600 text-white shadow-md' : 'text-slate-500 hover:text-white'}`}>{l}</button>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                   {activeMode === 'faceswap' ? (
                     <FaceSwap />
                   ) : (
                     <>
                       <div className="relative group">
                        <input 
                          type="text"
                          value={inputText} 
                          onChange={(e) => setInputText(e.target.value)} 
                          placeholder={activeMode === 'poster' ? "Film Title..." : "Movie title or 'trend' for daily topics..."} 
                          className="w-full bg-[#111111] border border-[#555555] rounded-3xl px-8 py-6 text-xl font-outfit font-bold text-white outline-none focus:border-red-600 shadow-2xl transition-all placeholder:text-slate-700" 
                        />
                        <div className="absolute top-1/2 -translate-y-1/2 right-8 text-[10px] font-black text-slate-800 uppercase tracking-widest pointer-events-none group-focus-within:text-red-900 transition-colors">Neural Target</div>
                      </div>

                      {activeMode === 'poster' && (
                        <div className="relative group animate-in slide-in-from-top-4">
                          <textarea 
                            value={descriptionText} 
                            onChange={(e) => setDescriptionText(e.target.value)} 
                            placeholder="Describe the poster vibe, scene, or plot elements..." 
                            className="w-full h-32 bg-[#111111] border border-[#555555] rounded-3xl p-8 text-lg font-outfit font-medium text-white outline-none focus:border-red-600 shadow-2xl transition-all placeholder:text-slate-700" 
                          />
                          <div className="absolute top-8 right-8 text-[10px] font-black text-slate-800 uppercase tracking-widest pointer-events-none group-focus-within:text-red-900 transition-colors">Visual Vibe</div>
                        </div>
                      )}

                      {activeMode !== 'poster' && (
                        <div className="relative group">
                          <textarea 
                            value={inputText.length > 0 ? "Analyzing: " + inputText : ""} 
                            readOnly
                            placeholder="Neural metadata will populate here..." 
                            className="w-full h-12 bg-[#111111]/50 border border-[#333333] rounded-2xl px-8 py-3 text-xs font-mono text-slate-500 outline-none" 
                          />
                        </div>
                      )}

                      <button disabled={isGenerating} onClick={handleGenerate} className="w-full py-7 rounded-3xl bg-red-600 text-white font-black text-2xl tracking-[0.4em] hover:bg-red-500 shadow-2xl transition-all disabled:opacity-50 active:scale-95 group overflow-hidden relative">
                        <div className="relative z-10 uppercase">{isGenerating ? 'Synthesizing Production...' : `Initialize ${activeMode}`}</div>
                        <div className="absolute inset-0 bg-gradient-to-r from-orange-500/0 via-white/10 to-orange-500/0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                      </button>
                    </>
                   )}
                </div>

                {error && <div className="p-5 bg-red-950/40 border border-red-900/50 rounded-2xl text-red-500 text-[11px] font-black uppercase text-center tracking-widest shadow-lg animate-in shake">{error}</div>}

                {trendingTopics.length > 0 && (
                  <TrendingTopicsGrid 
                    topics={trendingTopics} 
                    onUse={(t) => {
                      setInputText(t.title);
                      setActiveMode(t.recommended_mode.toLowerCase() as Mode);
                      if (t.recommended_mode === 'Hard') setMood('Hard');
                      else if (t.recommended_mode === 'Roast') setMood('Roast');
                      else setMood('Normal');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  />
                )}

                {/* Render Results */}
                {state?.text && (
                  <div className="bg-[#111111] border border-[#333333] rounded-[2.5rem] p-8 md:p-14 space-y-12 shadow-2xl animate-in zoom-in-95 duration-500">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-white/5 pb-10">
                      <div className="flex-1">
                        <h2 className="text-4xl md:text-6xl font-black text-white italic tracking-tighter uppercase leading-tight">{state.data?.title || (activeMode === 'poster' ? inputText : 'Neural Draft')}</h2>
                        <div className="mt-4 flex flex-wrap items-center gap-4">
                           <span className={`text-[10px] font-black uppercase tracking-widest px-4 py-1.5 rounded-full border shadow-sm ${state.voiceStatus === 'Ready' ? 'bg-[#FFD700]/10 border-[#FFD700] text-[#FFD700]' : 'bg-slate-800 border-slate-700 text-slate-500'}`}>Neural Logic: {state.voiceStatus}</span>
                           {(state.data?.category || activeMode === 'poster') && <span className="text-[10px] font-black uppercase tracking-widest text-red-600 bg-red-600/10 px-4 py-1.5 rounded-full border border-red-600/20">{state.data?.category || 'Poster'} Profile</span>}
                        </div>
                      </div>
                      <button onClick={handleDownloadBundle} className="shrink-0 px-8 py-4 bg-white/5 text-white border border-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-white hover:text-black transition-all shadow-xl">Export Production Bundle</button>
                    </div>

                    {state.data && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="p-8 bg-red-600/5 rounded-[2rem] border border-red-600/20 space-y-5 shadow-inner">
                           <div className="flex items-center justify-between"><span className="text-[11px] font-black text-red-500 uppercase tracking-widest">Sentient Score</span><span className="text-3xl font-black text-white italic">#{state.data.rating}</span></div>
                           <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden shadow-inner"><div className="h-full bg-gradient-to-r from-red-600 to-orange-500 animate-pulse" style={{ width: `${Math.min(100, Math.max(0, parseFloat(state.data.rating) * 10))}%` }}></div></div>
                           <p className="text-[10px] text-slate-400 font-bold italic tracking-wider leading-relaxed border-t border-white/5 pt-4 uppercase">{state.data.visualTheme}</p>
                        </div>
                        <StockCard name={inputText} />
                      </div>
                    )}

                    {state.text && activeMode !== 'poster' && (
                      <div className="relative">
                        <p className="text-slate-200 text-xl md:text-2xl leading-relaxed font-medium italic border-l-[6px] border-red-600 pl-10 py-2 whitespace-pre-wrap">{state.text}</p>
                        <div className="absolute -left-3 top-0 w-1 h-full bg-red-600/20" />
                      </div>
                    )}

                    {activeMode !== 'poster' && (
                      <div className="flex flex-wrap gap-4 pt-4">
                        <button onClick={handleTriggerVisuals} className="px-10 py-5 bg-white/5 text-[#FFD700] rounded-2xl text-[11px] font-black uppercase tracking-widest border border-[#FFD700]/20 hover:bg-[#FFD700] hover:text-black transition-all shadow-lg active:scale-95">🔄 Re-render Visual Matrix</button>
                        <button onClick={handleTriggerMotion} className="px-10 py-5 bg-white/5 text-purple-400 rounded-2xl text-[11px] font-black uppercase tracking-widest border border-purple-400/20 hover:bg-purple-600 hover:text-white transition-all shadow-lg active:scale-95">🎥 Generate Motion Map</button>
                      </div>
                    )}

                    {renderStoryboard(state!)}
                    
                    {directorState.text && (
                      <div className="p-10 bg-black/40 rounded-[2rem] border border-purple-500/20 space-y-6 shadow-inner animate-in slide-in-from-bottom-4">
                        <h4 className="text-[11px] font-black text-purple-400 uppercase tracking-widest flex items-center gap-4"><div className="w-6 h-0.5 bg-purple-500" /> Director's Motion Design</h4>
                        <p className="text-slate-300 font-mono text-sm italic leading-loose tracking-wide">{directorState.text}</p>
                      </div>
                    )}
                  </div>
                )}

                {activeMode === 'meme' && (memeState.urls.length > 0 || memeState.isGenerating) && (
                  <div className="bg-[#111111] border border-[#333333] rounded-[2.5rem] p-12 space-y-12 shadow-2xl animate-in zoom-in-95 duration-500">
                    <h3 className="text-4xl font-black text-white italic tracking-tighter uppercase border-b border-white/5 pb-10 flex items-center gap-6"><div className="w-10 h-1 bg-red-600" /> Neural Parody Variants</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                       {memeState.isGenerating && memeState.urls.length < 3 && Array.from({ length: 3 - memeState.urls.length }).map((_, i) => <div key={i} className="aspect-[9/16] bg-black/40 border border-white/5 rounded-3xl flex flex-col items-center justify-center gap-6"><div className="w-10 h-10 border-[3px] border-red-600 border-t-transparent rounded-full animate-spin"></div><span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Synthesizing...</span></div>)}
                       {memeState.urls.map((url, i) => <StoryboardFrame key={i} index={i} image={url} text="" onShare={handleShareFrame} />)}
                    </div>
                  </div>
                )}
              </div>

              {/* Status & Voices Column */}
              <div className="w-full lg:w-80 space-y-8 shrink-0">
                 <section className="bg-[#1E1E1E] border border-[#555555] rounded-3xl p-8 shadow-2xl space-y-8 flex flex-col sticky top-28">
                   <Checklist steps={productionSteps} selectedStep={selectedProductionStep} onSelectStep={setSelectedProductionStep} />
                   
                   <div className="space-y-6">
                     <div className="flex items-center justify-between border-b border-white/5 pb-4"><h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest italic">Sonic Blueprint</h3><button onClick={() => setShowCloneModal(true)} className="text-[10px] font-black text-[#FFD700] uppercase tracking-widest hover:text-white transition-colors">Neural Lab</button></div>
                     <div className="space-y-2 overflow-y-auto max-h-[380px] pr-3 custom-scrollbar">
                        {availableVoices.map(v => <button key={v.id + v.name} onClick={() => setSelectedVoice(v)} className={`w-full p-4 rounded-2xl text-left flex items-center gap-4 border transition-all ${selectedVoice.name === v.name ? 'bg-[#FFD700] border-[#FFD700] text-black shadow-lg scale-[1.02]' : 'bg-black/40 border-white/5 text-white hover:bg-white/5'}`}><span className="text-2xl">{v.icon}</span><div className="flex flex-col"><span className="text-[11px] font-black uppercase tracking-wider">{v.name}</span><span className={`text-[8px] font-bold uppercase tracking-widest ${selectedVoice.name === v.name ? 'text-black/60' : 'text-slate-600'}`}>{v.isCloned ? 'Neural Clone' : v.tags[0]}</span></div></button>)}
                     </div>
                   </div>

                   {state?.text && activeMode !== 'poster' && (
                     <div className="space-y-6 pt-6 border-t border-white/5">
                       <div className="flex justify-center bg-black/40 p-2 rounded-2xl border border-white/5 w-fit mx-auto">
                          {['wav', 'mp3'].map(f => <button key={f} onClick={() => setAudioFormat(f as any)} className={`px-5 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${audioFormat === f ? 'bg-red-600 text-white shadow-md' : 'text-slate-600 hover:text-white'}`}>{f}</button>)}
                       </div>

                       {/* Audio Playback Controls */}
                       <div className="grid grid-cols-2 gap-4 px-2">
                         <div className="space-y-2">
                           <div className="flex justify-between items-center">
                             <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Speed</span>
                             <span className="text-[8px] font-black text-red-500">{playbackSpeed}x</span>
                           </div>
                           <input 
                             type="range" min="0.5" max="2.0" step="0.1" 
                             value={playbackSpeed}
                             onChange={(e) => setPlaybackSpeed(parseFloat(e.target.value))}
                             className="w-full accent-red-600 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer"
                           />
                         </div>
                         <div className="space-y-2">
                           <div className="flex justify-between items-center">
                             <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Volume</span>
                             <span className="text-[8px] font-black text-red-500">{Math.round(volume * 100)}%</span>
                           </div>
                           <input 
                             type="range" min="0" max="1" step="0.01" 
                             value={volume}
                             onChange={(e) => setVolume(parseFloat(e.target.value))}
                             className="w-full accent-red-600 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer"
                           />
                         </div>
                       </div>

                       <AudioWaveform isPlaying={isPlaying} speed={playbackSpeed} />
                       <button onClick={isPlaying ? handlePause : handleSynthesizeVoice} disabled={isSynthesizing} className={`w-full py-5 font-black uppercase text-[11px] tracking-widest rounded-2xl transition-all shadow-xl active:scale-95 ${state?.audioUrl ? 'bg-[#FFD700] text-black border-[#FFD700] shadow-[0_0_20px_rgba(255,215,0,0.3)]' : 'bg-white text-black hover:bg-slate-200'}`}>
                         {isSynthesizing ? 'Synchronizing Waves...' : isPlaying ? 'Deactivate Audio' : state?.audioUrl ? 'Play Neural Stream' : 'Synthesize Neural Voice'}
                       </button>
                     </div>
                   )}
                 </section>
              </div>
            </div>
          </main>
        )}
        {!showSplash && <Footer setView={setActiveView} />}
        <audio ref={audioRef} onEnded={() => setIsPlaying(false)} className="hidden" />
      </div>
    </>
  );
};

export default App;

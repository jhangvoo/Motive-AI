
export enum VoiceCategory {
  POWERFUL_MALE = 'POWERFUL_MALE',
  CALM_MALE = 'CALM_MALE',
  ENERGETIC_FEMALE = 'ENERGETIC_FEMALE',
  SOFT_FEMALE = 'SOFT_FEMALE',
  AGGRESSIVE_COACH = 'AGGRESSIVE_COACH',
  CINEMATIC_NARRATOR = 'CINEMATIC_NARRATOR',
  DOC_DOOM_HINGLISH = 'DOC_DOOM_HINGLISH',
  CLONED = 'CLONED'
}

export type AppLanguage = 'english' | 'hindi' | 'hinglish';

export interface VoiceProfile {
  id: VoiceCategory;
  name: string;
  description: string;
  baseVoice: string; // The Gemini TTS voice name (Kore, Puck, etc.)
  icon: string;
  tags: string[];
  isCloned?: boolean;
  clonedAudioBlob?: Blob;
  settings?: GenerationSettings;
}

export interface GenerationSettings {
  speed: number;
  pitch: number;
  intensity: number; // 0 to 100
  emphasis: boolean;
  lowLatency?: boolean;
  socialMode?: boolean;
}

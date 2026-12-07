
import { VoiceCategory, VoiceProfile } from './types';

export const VOICE_PROFILES: VoiceProfile[] = [
  // MALE VOICES
  {
    id: VoiceCategory.DOC_DOOM_HINGLISH,
    name: 'Doc Doom (Nuclear Warlord)',
    description: 'Deep, intense, commanding nuclear warlord tone. (Male)',
    baseVoice: 'Fenrir', 
    icon: '☢️',
    tags: ['Male', 'Intense', 'Commanding']
  },
  {
    id: VoiceCategory.POWERFUL_MALE,
    name: 'The Titan',
    description: 'Powerful, heroic male voice. (Male)',
    baseVoice: 'Puck', 
    icon: '⚡',
    tags: ['Male', 'Heroic', 'Powerful']
  },
  {
    id: VoiceCategory.CALM_MALE,
    name: 'Sage Mentor',
    description: 'Calm, wise, mentor-style male voice. (Male)',
    baseVoice: 'Kore', 
    icon: '🧘',
    tags: ['Male', 'Calm', 'Wise']
  },
  {
    id: VoiceCategory.CINEMATIC_NARRATOR,
    name: 'Epoch',
    description: 'Cinematic, dramatic, movie-trailer style male voice. (Male)',
    baseVoice: 'Fenrir', 
    icon: '📽️',
    tags: ['Male', 'Cinematic', 'Dramatic']
  },
  // FEMALE VOICES
  {
    id: VoiceCategory.ENERGETIC_FEMALE,
    name: 'Sparkly Coach',
    description: 'Energetic, motivating, upbeat female voice. (Female)',
    baseVoice: 'Zephyr', 
    icon: '✨',
    tags: ['Female', 'Energetic', 'Upbeat']
  },
  {
    id: VoiceCategory.SOFT_FEMALE,
    name: 'Gentle Soul',
    description: 'Soft, warm, emotionally soothing female voice. (Female)',
    baseVoice: 'Kore', 
    icon: '🌸',
    tags: ['Female', 'Soft', 'Warm']
  },
  {
    id: VoiceCategory.AGGRESSIVE_COACH,
    name: 'Sarge',
    description: 'Aggressive, sharp, commanding female voice. (Female)',
    baseVoice: 'Charon', 
    icon: '🎖️',
    tags: ['Female', 'Aggressive', 'Commanding']
  }
];

export const SCRIPT_TEMPLATES = [
  {
    title: 'Warlord Commands',
    text: "LISTEN UP! MotiveAI is here to revolutionize the frame. Stand up, conquer your script, and let the neural engine bleed pure cinema!"
  },
  {
    title: 'The Titan Breath',
    text: "Every frame is a battle. Every line is a weapon. Standing here, with MotiveAI, we rewrite the rules of the silver screen."
  },
  {
    title: 'Sage Wisdom',
    text: "The motive behind the art is what defines the artist. Use this tool with intention. Let the voice guide your vision into reality."
  },
  {
    title: 'The Eternal Echo',
    text: "In a world forged in silence, one voice rises to shatter the void. Witness the awakening of a new legend. Experience the power, feel the intensity, and embrace the future. MotiveAI: The story begins with you."
  }
];

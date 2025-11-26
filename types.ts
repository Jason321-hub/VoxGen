export enum VoiceOption {
  StandardMale = 'Fenrir',
  ProfessionalFemale = 'Kore',
  DeepNarrator = 'Charon',
  FriendlyConversationalist = 'Puck',
  ChildVoice = 'Zephyr',
}

export enum SpeakingStyle {
  Standard = 'Standard',
  FastPaced = 'Fast-Paced/Informative',
  SlowMeditative = 'Slow/Meditative',
  Dramatic = 'Dramatic/Storytelling',
}

export enum AudioFormat {
  WAV = 'WAV',
  MP3 = 'MP3',
  OGG = 'OGG',
}

export enum AppTheme {
  Amber = 'Amber',
  Ocean = 'Ocean',
  Midnight = 'Midnight',
  Forest = 'Forest'
}

export enum UILanguage {
  English = 'English',
  Spanish = 'Spanish',
  French = 'French',
  German = 'German'
}

export enum TranslationTarget {
  English = 'English',
  Spanish = 'Spanish',
  French = 'French',
  German = 'German',
  Italian = 'Italian',
  Japanese = 'Japanese',
  Chinese = 'Chinese',
  Hindi = 'Hindi'
}

export interface GenerationSettings {
  // Voice & Style
  voice: VoiceOption;
  style: SpeakingStyle;
  outputLanguage: string;
  format: AudioFormat;

  // Podcast Mode
  isPodcastMode: boolean;
  speaker1Voice: VoiceOption;
  speaker2Voice: VoiceOption;

  // Audio Mixing
  backgroundFiles: File[];
  backgroundVolume: number; // 0 to 1
  loopBackground: boolean;
  
  // Duration
  customDuration: number; // in seconds, 0 means "Match Speech"
}

export interface AppSettings {
  theme: AppTheme;
  uiLanguage: UILanguage;
}

export interface AudioResult {
  blob: Blob;
  url: string;
  duration?: number;
}
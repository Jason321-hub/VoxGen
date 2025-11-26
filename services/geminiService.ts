import { GoogleGenAI, Modality } from "@google/genai";
import { VoiceOption, SpeakingStyle, TranslationTarget } from '../types';
import { base64ToFloat32Array } from '../utils/audioUtils';

const API_KEY = process.env.API_KEY || '';

const ai = new GoogleGenAI({ apiKey: API_KEY });

interface GenerateAudioParams {
  text: string;
  voice: VoiceOption;
  style: SpeakingStyle;
  outputLanguage?: string;
  isPodcastMode?: boolean;
  speaker1Voice?: VoiceOption;
  speaker2Voice?: VoiceOption;
}

// Returns Raw PCM Data now, mixing happens in audioUtils
export const generateAudio = async ({ 
  text, 
  voice, 
  style, 
  outputLanguage,
  isPodcastMode,
  speaker1Voice,
  speaker2Voice
}: GenerateAudioParams): Promise<{ pcmData: Float32Array; sampleRate: number }> => {
  if (!API_KEY) {
    throw new Error("API Key is missing. Please check your environment configuration.");
  }

  let promptText = "";
  let config: any = {
    responseModalities: [Modality.AUDIO],
    speechConfig: {} // Will be populated below
  };

  // --- PODCAST MODE ---
  if (isPodcastMode && speaker1Voice && speaker2Voice) {
    // 1. Configure Dual Speakers
    config.speechConfig.multiSpeakerVoiceConfig = {
      speakerVoiceConfigs: [
        {
          speaker: 'Speaker 1',
          voiceConfig: { prebuiltVoiceConfig: { voiceName: speaker1Voice } }
        },
        {
          speaker: 'Speaker 2',
          voiceConfig: { prebuiltVoiceConfig: { voiceName: speaker2Voice } }
        }
      ]
    };

    // 2. Format Prompt for Podcast
    // We wrap the user text to ensure the model understands it's a dialogue
    promptText = `Generate a podcast audio conversation between Speaker 1 and Speaker 2.
    
    Style Direction: ${style}
    Language: ${outputLanguage || 'Auto-Detect'}
    
    Script:
    ${text}
    `;

  } else {
    // --- SINGLE SPEAKER MODE ---
    config.speechConfig.voiceConfig = {
      prebuiltVoiceConfig: { voiceName: voice }
    };

    // Construct prompt
    const instructions = [];
    if (outputLanguage && outputLanguage !== 'Auto-Detect') {
      instructions.push(`Read the text in ${outputLanguage}.`);
    }
    
    // Style Instructions
    switch (style) {
      case SpeakingStyle.FastPaced:
        instructions.push("Speak in a fast-paced, energetic manner.");
        break;
      case SpeakingStyle.SlowMeditative:
        instructions.push("Speak in a slow, calm, meditative manner.");
        break;
      case SpeakingStyle.Dramatic:
        instructions.push("Speak in a dramatic tone.");
        break;
    }

    if (instructions.length > 0) {
      promptText = `${instructions.join(' ')} \n\nText: "${text}"`;
    } else {
      promptText = text;
    }
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: promptText }] }],
      config: config,
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

    if (!base64Audio) {
      throw new Error("No audio data returned from the API.");
    }

    const pcmData = base64ToFloat32Array(base64Audio);
    // Gemini TTS Preview typically returns 24kHz
    return { pcmData, sampleRate: 24000 };

  } catch (error) {
    console.error("Gemini TTS Error:", error);
    throw error;
  }
};

export const translateText = async (text: string, targetLanguage: TranslationTarget): Promise<string> => {
   if (!API_KEY) throw new Error("API Key is missing");

   try {
     const response = await ai.models.generateContent({
       model: "gemini-2.5-flash",
       contents: `Translate the following text into ${targetLanguage}. Maintain the original tone and formatting. Only output the translated text, no preamble. \n\nText: ${text}`,
     });

     return response.text || text;
   } catch (error) {
     console.error("Translation Error:", error);
     throw error;
   }
};
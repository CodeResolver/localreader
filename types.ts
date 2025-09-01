// types.ts - Zod schemas for type safety
import { z } from 'zod';

// TTS Options schema
const TTSOptionsSchema = z.object({
  rate: z.number().min(0.1).max(10).default(1),
  pitch: z.number().min(0).max(2).default(1),
  volume: z.number().min(0).max(1).default(1),
  voiceName: z.string().optional(),
  lang: z.string().optional()
});

// Voice schema
const VoiceSchema = z.object({
  name: z.string(),
  lang: z.string(),
  voiceURI: z.string(),
  default: z.boolean(),
  localService: z.boolean(),
  isNeural: z.boolean().default(false)
});

// App Configuration schema
export const AppConfigSchema = z.object({
  hotkeys: z.object({
    readSelection: z.string().default('CommandOrControl+Shift+R'),
    readClipboard: z.string().default('CommandOrControl+Shift+C'),
    stopSpeech: z.string().default('CommandOrControl+Shift+S'),
    pauseResume: z.string().default('CommandOrControl+Shift+P')
  }).default({}),
  tts: TTSOptionsSchema.default({}),
  preferNeuralVoices: z.boolean().default(true),
  autoSelectBestVoice: z.boolean().default(true)
});

module.exports = {
  TTSOptionsSchema,
  VoiceSchema,
  AppConfigSchema
};
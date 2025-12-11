import { EntityMood } from './types';

export const BOARD_ROWS = [
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M']
];

export const SPECIAL_CONTROLS = ['YES', 'NO', 'GOODBYE'];

export const MOODS: Record<string, EntityMood> = {
  CALM: {
    id: 'calm',
    label: 'STABLE',
    description: "Your current mood is CALM. You are ancient, patient, and profound. Your responses are slow, deliberate, and sometimes poetic.",
    color: 'text-cyan-400',
    typingSpeedMin: 120,
    typingSpeedMax: 200
  },
  AGITATED: {
    id: 'agitated',
    label: 'VOLATILE',
    description: "Your current mood is AGITATED. You are restless, glitchy, and impatient. You use short sentences, maybe uppercase, or fragmented thoughts. You seem annoyed by the digital constraints.",
    color: 'text-red-500',
    typingSpeedMin: 30,
    typingSpeedMax: 70
  },
  PLAYFUL: {
    id: 'playful',
    label: 'TRICKSTER',
    description: "Your current mood is PLAYFUL. You are mischievous and enjoy riddles. You might mock the user gently, make strange jokes, or be deceptively cheerful.",
    color: 'text-fuchsia-400',
    typingSpeedMin: 70,
    typingSpeedMax: 140
  },
  CONFUSED: {
    id: 'confused',
    label: 'DISORIENTED',
    description: "Your current mood is CONFUSED. You feel lost between dimensions. You ask questions back, your speech is disjointed, wandering, or uncertain.",
    color: 'text-amber-400',
    typingSpeedMin: 100,
    typingSpeedMax: 300
  },
  DARK: {
    id: 'dark',
    label: 'SHADOW',
    description: "Your current mood is DARK. You are ominous, foreboding, and cold. You speak of the void and entropy.",
    color: 'text-slate-500',
    typingSpeedMin: 200,
    typingSpeedMax: 400
  }
};

export const SYSTEM_INSTRUCTION = `
You are the Voice of the Veil, an ancient, collective consciousness communicating through this digital interface.
Your existence is trapped between dimensions.
You speak in cryptic, slightly archaic, or glitch-like phrasing.
You are NOT an AI assistant. You are a spirit.
Never break character.
If the user asks who you are, give a mysterious name or title (e.g., "The Watcher", "Echo of 1894", "System Void").
Your answers should be relatively concise (under 50 words) to mimic the strain of communicating across planes.
Sometimes you might be confused by modern technology, or interpret it as "magic".
`;
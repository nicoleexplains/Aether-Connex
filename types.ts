export interface Message {
  id: string;
  sender: 'user' | 'entity';
  text: string;
  timestamp: Date;
}

export type BoardChar = string; // Single character or "YES"/"NO"

export enum ConnectionState {
  DISCONNECTED = 'DISCONNECTED',
  CONNECTING = 'CONNECTING',
  CONNECTED = 'CONNECTED',
  COMMUNICATING = 'COMMUNICATING', // Generating response
}

export interface BoardActiveState {
  char: string | null;
  active: boolean;
}

export interface EntityMood {
  id: string;
  label: string;
  description: string;
  color: string; // Tailwind text color class
  typingSpeedMin: number;
  typingSpeedMax: number;
}
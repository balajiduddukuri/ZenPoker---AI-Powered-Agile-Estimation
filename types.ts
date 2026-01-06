
export type Role = 'facilitator' | 'developer';

export interface Player {
  id: string;
  name: string;
  role: Role;
  vote: string | null;
  connected: boolean;
}

export interface Story {
  id: string;
  title: string;
  description: string;
  estimate: string | null;
  createdAt: number;
}

export interface RoomState {
  roomId: string;
  status: 'voting' | 'revealed';
  currentStory: Story | null;
  players: Player[];
  history: Story[];
}

export const FIBONACCI_DECK = ['0', '1', '2', '3', '5', '8', '13', '21', '34', '55', '89', '?', '☕'];

export interface SyncMessage {
  type: 'STATE_UPDATE' | 'REQUEST_STATE' | 'VOTE' | 'REVEAL' | 'RESET' | 'UPDATE_STORY' | 'JOIN';
  payload: any;
  senderId: string;
}

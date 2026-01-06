
import { SyncMessage, RoomState } from '../types';

const CHANNEL_NAME = 'zenpoker_sync_channel';

class SyncService {
  private channel: BroadcastChannel;
  private listeners: ((msg: SyncMessage) => void)[] = [];

  constructor() {
    this.channel = new BroadcastChannel(CHANNEL_NAME);
    this.channel.onmessage = (event) => {
      this.listeners.forEach(l => l(event.data));
    };
  }

  subscribe(callback: (msg: SyncMessage) => void) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter(l => l !== callback);
    };
  }

  publish(msg: SyncMessage) {
    this.channel.postMessage(msg);
  }

  // Helper for cross-tab sync during dev/demo
  broadcastState(state: RoomState, senderId: string) {
    this.publish({ type: 'STATE_UPDATE', payload: state, senderId });
  }
}

export const syncService = new SyncService();

import { API_ENDPOINTS, STORAGE_KEYS } from '@/utils/constants';
import { GameState } from '@/types/game';

export interface WebSocketMessage {
  type: 'GAME_STATE_UPDATE' | 'GAME_ACTION' | 'MATCH_FOUND' | 'GAME_ENDED' | 'ERROR';
  game_id?: string;
  player_id?: string;
  data?: any;
  timestamp: string;
}

export class GameWebSocketService {
  private socket: WebSocket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private eventHandlers = new Map<string, Function[]>();
  private isConnecting = false;

  connect() {
    if (this.socket?.readyState === WebSocket.OPEN || this.isConnecting) return;
    
    this.isConnecting = true;
    const token = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
    
    if (!token) {
      console.warn('No auth token found, cannot connect to WebSocket');
      this.isConnecting = false;
      return;
    }

    // Create WebSocket with token in query parameter for authentication
    const wsUrl = `${API_ENDPOINTS.WEBSOCKET}?token=${encodeURIComponent(token)}`;
    this.socket = new WebSocket(wsUrl);

    this.setupEventHandlers();
  }

  disconnect() {
    if (this.socket) {
      this.socket.close();
      this.socket = null;
    }
    this.isConnecting = false;
  }

  joinGame(gameId: string) {
    this.send('JOIN_GAME', { game_id: gameId });
  }

  leaveGame(gameId: string) {
    this.send('LEAVE_GAME', { game_id: gameId });
  }

  private send(type: string, payload: any) {
    if (this.socket?.readyState === WebSocket.OPEN) {
      const message = {
        type,
        payload,
        timestamp: new Date().toISOString(),
      };
      this.socket.send(JSON.stringify(message));
    } else {
      console.warn('WebSocket not connected, cannot send:', type);
    }
  }

  on(event: string, handler: Function) {
    if (!this.eventHandlers.has(event)) {
      this.eventHandlers.set(event, []);
    }
    this.eventHandlers.get(event)!.push(handler);
  }

  off(event: string, handler?: Function) {
    if (handler) {
      const handlers = this.eventHandlers.get(event);
      if (handlers) {
        const index = handlers.indexOf(handler);
        if (index > -1) {
          handlers.splice(index, 1);
        }
      }
    } else {
      this.eventHandlers.delete(event);
    }
  }

  private setupEventHandlers() {
    if (!this.socket) return;

    this.socket.onopen = () => {
      console.log('✅ WebSocket connected successfully');
      this.reconnectAttempts = 0;
      this.isConnecting = false;
      this.triggerEvent('connected', null);
    };

    this.socket.onclose = (event) => {
      console.log('❌ WebSocket disconnected:', event.code, event.reason);
      this.isConnecting = false;
      this.triggerEvent('disconnected', { code: event.code, reason: event.reason });
      
      // Don't reconnect if it's a normal closure or authentication error
      if (event.code === 1000 || event.code === 1008) {
        return;
      }
      this.handleReconnection();
    };

    this.socket.onerror = (error) => {
      console.error('❌ WebSocket error:', error);
      this.isConnecting = false;
      this.triggerEvent('error', { error });
    };

    this.socket.onmessage = (event) => {
      try {
        const message: WebSocketMessage = JSON.parse(event.data);
        console.log('📨 WebSocket message:', message);
        
        // Handle different message types
        switch (message.type) {
          case 'GAME_STATE_UPDATE':
            this.triggerEvent('gameStateUpdate', message);
            break;
          case 'GAME_ACTION':
            this.triggerEvent('gameAction', message);
            break;
          case 'MATCH_FOUND':
            this.triggerEvent('matchFound', message);
            break;
          case 'GAME_ENDED':
            this.triggerEvent('gameEnded', message);
            break;
          case 'ERROR':
            this.triggerEvent('error', message);
            break;
          default:
            console.warn('Unknown message type:', message.type);
        }
      } catch (error) {
        console.error('Failed to parse WebSocket message:', error);
      }
    };
  }

  private handleReconnection() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts), 30000);
      
      console.log(`🔄 Attempting to reconnect (${this.reconnectAttempts}/${this.maxReconnectAttempts}) in ${delay}ms`);
      
      setTimeout(() => {
        if (!this.socket?.connected) {
          this.connect();
        }
      }, delay);
    } else {
      console.error('❌ Max reconnection attempts reached');
      this.triggerEvent('maxReconnectAttemptsReached', null);
    }
  }

  private triggerEvent(eventName: string, data: any) {
    const handlers = this.eventHandlers.get(eventName);
    if (handlers) {
      handlers.forEach(handler => handler(data));
    }
  }

  get isConnected(): boolean {
    return this.socket?.readyState === WebSocket.OPEN;
  }

  get connectionState() {
    if (this.isConnecting) return 'connecting';
    if (this.socket?.readyState === WebSocket.OPEN) return 'connected';
    if (this.socket?.readyState === WebSocket.CONNECTING) return 'connecting';
    return 'disconnected';
  }
}

export const gameWebSocket = new GameWebSocketService();
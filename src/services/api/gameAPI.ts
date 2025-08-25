import { APIClient } from './client';
import { API_ENDPOINTS } from '@/utils/constants';
import { GameState, GameAction, CreateGameRequest } from '@/types/game';

class GameAPI {
  private client: APIClient;

  constructor() {
    this.client = new APIClient(API_ENDPOINTS.GAME_BATTLE_SERVICE);
  }

  async createGame(request: CreateGameRequest) {
    return this.client.post<GameState>('/games', request);
  }

  async getGameState(gameId: string) {
    return this.client.get<GameState>(`/games/${gameId}`);
  }

  async joinGame(gameId: string) {
    return this.client.post(`/games/${gameId}/join`);
  }

  async performAction(gameId: string, action: Omit<GameAction, 'id' | 'timestamp' | 'result'>) {
    return this.client.post<{
      success: boolean;
      game_state: GameState;
      effects: any[];
      events_triggered: any[];
    }>(`/games/${gameId}/actions`, {
      action_type: action.type,
      action_data: action.action_data
    });
  }

  async performMulligan(gameId: string, decision: boolean) {
    return this.client.post(`/games/${gameId}/mulligan`, { decision });
  }

  async getActionHistory(gameId: string, fromIndex = 0) {
    return this.client.get<GameAction[]>(`/games/${gameId}/actions?from_index=${fromIndex}`);
  }

  async surrender(gameId: string) {
    return this.client.post(`/games/${gameId}/surrender`);
  }
}

export const gameAPI = new GameAPI();
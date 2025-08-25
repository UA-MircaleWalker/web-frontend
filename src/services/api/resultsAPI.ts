import { APIClient } from './client';
import { API_ENDPOINTS } from '@/utils/constants';
import { UserStats, Match } from '@/types/user';
import { PaginationParams } from '@/types/api';

export interface LeaderboardEntry {
  rank: number;
  user: {
    id: string;
    username: string;
    display_name: string;
  };
  stats: {
    rank_points: number;
    games_played: number;
    win_rate: number;
  };
  rank_change: number;
}

export interface Leaderboard {
  entries: LeaderboardEntry[];
  total: number;
  page: number;
  limit: number;
  updated_at: string;
}

export interface AnalyticsOverview {
  overview: {
    total_games: number;
    total_players: number;
    active_players: number;
    avg_game_length: number;
    popular_cards: Array<{
      card_id: string;
      card_name: string;
      usage_count: number;
      win_rate: number;
    }>;
  };
  trend_data: any[];
  top_performers: any[];
}

class ResultsAPI {
  private client: APIClient;

  constructor() {
    this.client = new APIClient(API_ENDPOINTS.GAME_RESULT_SERVICE);
  }

  async getPlayerStats(userId: string) {
    return this.client.get<{ stats: UserStats; achievements: any[]; rank_history: any[] }>(`/results/${userId}/stats`);
  }

  async getMatchHistory(userId: string, params: PaginationParams & { game_mode?: string }) {
    return this.client.get<{ matches: Match[]; pagination: any }>(`/results/${userId}/history`, { params });
  }

  async getLeaderboard(params: PaginationParams & { time_frame?: string; mode?: string }) {
    return this.client.get<Leaderboard>('/leaderboard', { params });
  }

  async getAnalytics(params: { start_date?: string; end_date?: string; time_range?: string }) {
    return this.client.get<AnalyticsOverview>('/analytics/overview', { params });
  }

  async comparePlayers(player1Id: string, player2Id: string) {
    return this.client.get<{ comparison: any }>(`/results/compare?player1=${player1Id}&player2=${player2Id}`);
  }
}

export const resultsAPI = new ResultsAPI();
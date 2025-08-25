export interface User {
  id: string;
  username: string;
  email: string;
  display_name: string;
  level?: number;
  experience?: number;
  rank?: number;
  rank_points?: number;
  created_at?: string;
  updated_at?: string;
}

export interface UserProfile extends User {
  stats: UserStats;
  recent_matches: Match[];
  achievements: Achievement[];
}

export interface UserStats {
  games_played: number;
  games_won: number;
  games_lost?: number;
  games_drawn?: number;
  win_rate: number;
  current_streak?: number;
  best_streak?: number;
  total_game_time?: number;
  avg_game_time?: number;
  rank_points?: number;
  current_rank?: number;
}

export interface Match {
  id: string;
  opponent: {
    id: string;
    username: string;
    display_name: string;
  };
  result: 'WIN' | 'LOSS' | 'DRAW';
  game_mode: string;
  duration: number;
  total_turns: number;
  created_at: string;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon?: string;
  earned_at: string;
}
export interface Card {
  id: string;
  card_number: string;
  name: string;
  card_type: 'CHARACTER' | 'FIELD' | 'EVENT' | 'AP';
  work_code: string;
  bp?: number;
  ap_cost: number;
  energy_cost: Record<string, number>;
  rarity: 'COMMON' | 'UNCOMMON' | 'RARE' | 'SUPER_RARE' | 'SPECIAL';
  characteristics: string[];
  keywords: string[];
  effect_text: string;
  image_url?: string;
}

export interface GameState {
  id: string;
  status: 'WAITING' | 'MULLIGAN' | 'IN_PROGRESS' | 'ENDED';
  current_turn: number;
  phase: 'START' | 'MOVE' | 'MAIN' | 'ATTACK' | 'END';
  active_player: string;
  players: {
    [playerId: string]: PlayerState;
  };
  board: BoardState;
  action_history: GameAction[];
  created_at: string;
  updated_at: string;
}

export interface PlayerState {
  id: string;
  username: string;
  display_name: string;
  ap: number;
  max_ap: number;
  energy: Record<string, number>;
  hand: Card[];
  characters: CardInPlay[];
  fields: CardInPlay[];
  life_area: Card[];
  removed_area: Card[];
  deck_count: number;
}

export interface CardInPlay {
  card: Card;
  position: {
    zone: number;
    slot: number;
  };
  status: 'NORMAL' | 'TAPPED' | 'STUNNED' | 'PROTECTED';
  counters?: Record<string, number>;
}

export interface BoardState {
  turn: number;
  phase: string;
  active_player: string;
  last_action?: GameAction;
}

export interface GameAction {
  id: string;
  type: 'DRAW_CARD' | 'EXTRA_DRAW' | 'PLAY_CARD' | 'ATTACK' | 'BLOCK' | 
        'ACTIVATE_EFFECT' | 'MOVE_CHARACTER' | 'END_PHASE' | 'END_TURN' | 
        'SURRENDER' | 'MULLIGAN';
  player_id: string;
  action_data: Record<string, any>;
  timestamp: string;
  result?: {
    success: boolean;
    effects?: Effect[];
    game_state?: GameState;
  };
}

export interface Effect {
  type: string;
  source: string;
  description: string;
  applied: boolean;
  data?: Record<string, any>;
}

export interface CreateGameRequest {
  player1_id: string;
  player2_id: string;
  mode: 'CASUAL' | 'RANKED';
}
import { create } from 'zustand';
import { GameState, GameAction } from '@/types/game';
import { gameAPI } from '@/services/api/gameAPI';

interface GameStoreState {
  currentGame: GameState | null;
  isLoading: boolean;
  error: string | null;
  actionHistory: GameAction[];
  selectedCard: string | null;
  draggedCard: string | null;
}

interface GameStoreActions {
  setCurrentGame: (game: GameState) => void;
  updateGameState: (gameState: Partial<GameState>) => void;
  performAction: (gameId: string, action: Omit<GameAction, 'id' | 'timestamp' | 'result'>) => Promise<boolean>;
  loadGame: (gameId: string) => Promise<boolean>;
  clearGame: () => void;
  setSelectedCard: (cardId: string | null) => void;
  setDraggedCard: (cardId: string | null) => void;
  setError: (error: string | null) => void;
  addToActionHistory: (action: GameAction) => void;
}

export const useGameStore = create<GameStoreState & GameStoreActions>((set, get) => ({
  currentGame: null,
  isLoading: false,
  error: null,
  actionHistory: [],
  selectedCard: null,
  draggedCard: null,

  setCurrentGame: (game) => {
    set({ currentGame: game, error: null });
  },

  updateGameState: (gameState) => {
    const currentGame = get().currentGame;
    if (currentGame) {
      set({ currentGame: { ...currentGame, ...gameState } });
    }
  },

  performAction: async (gameId: string, action) => {
    set({ isLoading: true, error: null });
    
    try {
      const response = await gameAPI.performAction(gameId, action);
      
      if (response.success && response.data) {
        const { game_state } = response.data;
        set({ 
          currentGame: game_state,
          isLoading: false 
        });
        
        // Add to action history
        const actionWithResult: GameAction = {
          ...action,
          id: `${Date.now()}-${Math.random()}`,
          timestamp: new Date().toISOString(),
          result: response.data
        };
        get().addToActionHistory(actionWithResult);
        
        return true;
      } else {
        set({ 
          error: response.error || '操作失敗',
          isLoading: false 
        });
        return false;
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || '網絡錯誤，請稍後再試';
      set({ 
        error: errorMessage,
        isLoading: false 
      });
      return false;
    }
  },

  loadGame: async (gameId: string) => {
    set({ isLoading: true, error: null });
    
    try {
      const response = await gameAPI.getGameState(gameId);
      
      if (response.success && response.data) {
        set({ 
          currentGame: response.data,
          isLoading: false 
        });
        
        // Load action history
        const historyResponse = await gameAPI.getActionHistory(gameId);
        if (historyResponse.success && historyResponse.data) {
          set({ actionHistory: historyResponse.data });
        }
        
        return true;
      } else {
        set({ 
          error: response.error || '載入遊戲失敗',
          isLoading: false 
        });
        return false;
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || '網絡錯誤，請稍後再試';
      set({ 
        error: errorMessage,
        isLoading: false 
      });
      return false;
    }
  },

  clearGame: () => {
    set({ 
      currentGame: null,
      actionHistory: [],
      selectedCard: null,
      draggedCard: null,
      error: null 
    });
  },

  setSelectedCard: (cardId) => {
    set({ selectedCard: cardId });
  },

  setDraggedCard: (cardId) => {
    set({ draggedCard: cardId });
  },

  setError: (error) => {
    set({ error });
  },

  addToActionHistory: (action) => {
    const currentHistory = get().actionHistory;
    set({ actionHistory: [...currentHistory, action] });
  },
}));
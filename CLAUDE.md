# Union Arena 卡牌遊戲前端開發指南

## 項目概述
基於 React + TypeScript 開發的 Union Arena 卡牌對戰遊戲前端應用，與微服務後端架構完全整合，提供完整的卡牌遊戲體驗。

## 技術棧
- **核心框架**: React 18 + TypeScript 5
- **狀態管理**: Zustand (主要) + React Query (服務器狀態)
- **路由管理**: React Router v6
- **UI 框架**: Material-UI (MUI) v5
- **樣式方案**: Emotion (MUI 內建)
- **HTTP 客戶端**: Axios + React Query
- **WebSocket**: Socket.io-client
- **動畫庫**: Framer Motion
- **構建工具**: Vite
- **測試框架**: Vitest + React Testing Library
- **代碼規範**: ESLint + Prettier + Husky

## 後端微服務 API 整合

### 微服務端點與 Swagger 文檔
```typescript
const API_ENDPOINTS = {
  CARD_SERVICE: 'http://localhost:8001/api/v1',
  USER_SERVICE: 'http://localhost:8002/api/v1', 
  MATCHMAKING_SERVICE: 'http://localhost:8003/api/v1',
  GAME_BATTLE_SERVICE: 'http://localhost:8004/api/v1',
  GAME_RESULT_SERVICE: 'http://localhost:8005/api/v1',
  WEBSOCKET: 'ws://localhost:8004/ws'
} as const;

// Swagger 文檔訪問路徑
const SWAGGER_DOCS = {
  CARD_SERVICE: 'http://localhost:8001/swagger/index.html',
  USER_SERVICE: 'http://localhost:8002/swagger/index.html',
  MATCHMAKING_SERVICE: 'http://localhost:8003/swagger/index.html', 
  GAME_BATTLE_SERVICE: 'http://localhost:8004/swagger/index.html',
  GAME_RESULT_SERVICE: 'http://localhost:8005/swagger/index.html'
} as const;
```

## 詳細微服務 API 規範

### 1. Card Service (端口: 8001)
**功能**: 卡牌數據管理、規則驗證  
**Swagger 文檔**: http://localhost:8001/swagger/index.html

#### 主要端點
```typescript
// 卡牌查詢
GET /api/v1/cards                    // 獲取卡牌列表 (支持分頁、篩選)
GET /api/v1/cards/{id}              // 獲取單張卡牌詳情
GET /api/v1/cards/search            // 卡牌搜索

// 套牌驗證  
POST /api/v1/cards/validate-deck    // 驗證套牌組成規則

// 管理功能 (需要管理員權限)
POST /api/v1/cards                  // 創建新卡牌
PUT /api/v1/cards/{id}              // 更新卡牌資料
DELETE /api/v1/cards/{id}           // 刪除卡牌
```

#### 前端整合範例
```typescript
// src/services/api/cardAPI.ts
export const cardAPI = {
  async getCards(params: CardFilters): Promise<CardListResponse> {
    const response = await axiosClient.get('/cards', { params });
    return response.data;
  },

  async getCardById(id: string): Promise<Card> {
    const response = await axiosClient.get(`/cards/${id}`);
    return response.data;
  },

  async validateDeck(cards: DeckCard[]): Promise<DeckValidation> {
    const response = await axiosClient.post('/cards/validate-deck', cards);
    return response.data;
  },
};
```

### 2. User Service (端口: 8002)  
**功能**: 用戶認證、資料管理、套牌管理  
**Swagger 文檔**: http://localhost:8002/swagger/index.html

#### 主要端點
```typescript
// 認證相關
POST /api/v1/auth/register          // 用戶註冊
POST /api/v1/auth/login             // 用戶登錄  
POST /api/v1/auth/refresh           // 刷新 Token
POST /api/v1/auth/logout            // 登出

// 用戶資料
GET /api/v1/users/profile           // 獲取用戶資料
PUT /api/v1/users/profile           // 更新用戶資料
GET /api/v1/users/{id}              // 獲取其他用戶公開資料

// 套牌管理
GET /api/v1/users/decks             // 獲取用戶套牌列表
POST /api/v1/users/decks            // 創建新套牌
PUT /api/v1/users/decks/{id}        // 更新套牌
DELETE /api/v1/users/decks/{id}     // 刪除套牌

// 收藏管理
GET /api/v1/users/collection        // 獲取用戶卡牌收藏
POST /api/v1/users/collection       // 添加收藏卡牌
DELETE /api/v1/users/collection/{card_id} // 移除收藏
```

#### 前端整合範例
```typescript
// src/services/api/userAPI.ts
export const userAPI = {
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    const response = await axiosClient.post('/auth/login', credentials);
    return response.data;
  },

  async getProfile(): Promise<UserProfile> {
    const response = await axiosClient.get('/users/profile');
    return response.data;
  },

  async getDecks(): Promise<Deck[]> {
    const response = await axiosClient.get('/users/decks');
    return response.data;
  },

  async createDeck(deck: CreateDeckRequest): Promise<Deck> {
    const response = await axiosClient.post('/users/decks', deck);
    return response.data;
  },
};
```

### 3. Matchmaking Service (端口: 8003)
**功能**: 玩家匹配、排隊管理  
**Swagger 文檔**: http://localhost:8003/swagger/index.html

#### 主要端點
```typescript
// 匹配隊列
POST /api/v1/matchmaking/queue      // 加入匹配隊列
DELETE /api/v1/matchmaking/queue    // 離開匹配隊列
GET /api/v1/matchmaking/status      // 獲取隊列狀態

// 匹配結果
POST /api/v1/matchmaking/accept     // 接受匹配
POST /api/v1/matchmaking/decline    // 拒絕匹配

// 統計信息
GET /api/v1/matchmaking/stats       // 獲取匹配系統統計
```

#### 前端整合範例
```typescript
// src/services/api/matchmakingAPI.ts
export const matchmakingAPI = {
  async joinQueue(request: JoinQueueRequest): Promise<QueueStatus> {
    const response = await axiosClient.post('/matchmaking/queue', request);
    return response.data;
  },

  async leaveQueue(): Promise<void> {
    await axiosClient.delete('/matchmaking/queue');
  },

  async acceptMatch(matchId: string): Promise<void> {
    await axiosClient.post('/matchmaking/accept', { match_id: matchId });
  },

  async getQueueStats(): Promise<QueueStats> {
    const response = await axiosClient.get('/matchmaking/stats');
    return response.data;
  },
};
```

### 4. Game Battle Service (端口: 8004) ⭐ 核心遊戲服務
**功能**: 實時遊戲邏輯、狀態管理、WebSocket 通信  
**Swagger 文檔**: http://localhost:8004/swagger/index.html

#### 主要端點
```typescript
// 遊戲管理
POST /api/v1/games                  // 創建遊戲 (公開端點)
GET /api/v1/games/{id}              // 獲取遊戲狀態
POST /api/v1/games/{id}/join        // 加入遊戲 (需要認證)
POST /api/v1/games/{id}/surrender   // 投降

// 調度階段 (Mulligan)
POST /api/v1/games/{id}/mulligan    // 執行調度決定

// 遊戲動作
POST /api/v1/games/{id}/actions     // 執行遊戲動作
GET /api/v1/games/{id}/actions      // 獲取動作歷史

// WebSocket 連接
WS /ws                              // WebSocket 實時通信
```

#### 遊戲動作類型
```typescript
// 支持的動作類型
const ACTION_TYPES = {
  DRAW_CARD: 'DRAW_CARD',           // 抽牌
  EXTRA_DRAW: 'EXTRA_DRAW',         // 額外抽牌 (消耗1AP)
  PLAY_CARD: 'PLAY_CARD',           // 打出卡牌
  ATTACK: 'ATTACK',                 // 攻擊
  BLOCK: 'BLOCK',                   // 防禦
  ACTIVATE_EFFECT: 'ACTIVATE_EFFECT', // 激活效果
  MOVE_CHARACTER: 'MOVE_CHARACTER',  // 移動角色
  END_PHASE: 'END_PHASE',           // 結束階段
  END_TURN: 'END_TURN',             // 結束回合
  SURRENDER: 'SURRENDER'            // 投降
} as const;
```

#### 前端整合範例
```typescript
// src/services/api/gameAPI.ts
export const gameAPI = {
  async createGame(request: CreateGameRequest): Promise<Game> {
    const response = await axiosClient.post('/games', request);
    return response.data;
  },

  async getGameState(gameId: string): Promise<GameState> {
    const response = await axiosClient.get(`/games/${gameId}`);
    return response.data;
  },

  async performAction(gameId: string, action: GameAction): Promise<ActionResult> {
    const response = await axiosClient.post(`/games/${gameId}/actions`, action);
    return response.data;
  },

  async performMulligan(gameId: string, decision: boolean): Promise<void> {
    await axiosClient.post(`/games/${gameId}/mulligan`, { decision });
  },
};
```

### 5. Game Result Service (端口: 8005)
**功能**: 遊戲結果處理、統計分析、排行榜  
**Swagger 文檔**: http://localhost:8005/swagger/index.html

#### 主要端點  
```typescript
// 結果記錄
POST /api/v1/results                // 記錄遊戲結果

// 統計查詢
GET /api/v1/results/{user_id}/stats // 獲取玩家統計
GET /api/v1/results/{user_id}/history // 獲取對戰歷史

// 排行榜
GET /api/v1/leaderboard            // 獲取排行榜
GET /api/v1/results/compare        // 玩家對比

// 分析數據
GET /api/v1/analytics/overview     // 獲取數據概覽
GET /api/v1/analytics/trends       // 獲取趨勢分析
```

#### 前端整合範例
```typescript
// src/services/api/resultsAPI.ts
export const resultsAPI = {
  async getPlayerStats(userId: string): Promise<PlayerStats> {
    const response = await axiosClient.get(`/results/${userId}/stats`);
    return response.data;
  },

  async getMatchHistory(userId: string, params: HistoryParams): Promise<MatchHistory> {
    const response = await axiosClient.get(`/results/${userId}/history`, { params });
    return response.data;
  },

  async getLeaderboard(params: LeaderboardParams): Promise<Leaderboard> {
    const response = await axiosClient.get('/leaderboard', { params });
    return response.data;
  },

  async getAnalytics(timeRange: string): Promise<Analytics> {
    const response = await axiosClient.get('/analytics/overview', { 
      params: { time_range: timeRange } 
    });
    return response.data;
  },
};
```

## API 客戶端統一配置

### 基礎配置
```typescript
// src/services/api/client.ts
import axios from 'axios';
import { useAuthStore } from '../stores/authStore';

class APIClient {
  private axios = axios.create({
    timeout: 10000,
    headers: {
      'Content-Type': 'application/json',
    },
  });

  constructor(baseURL: string) {
    this.axios.defaults.baseURL = baseURL;
    this.setupInterceptors();
  }

  private setupInterceptors() {
    // 請求攔截器：自動添加 Authorization Header
    this.axios.interceptors.request.use(
      (config) => {
        const token = useAuthStore.getState().token;
        if (token && config.headers) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // 響應攔截器：統一錯誤處理
    this.axios.interceptors.response.use(
      (response) => response,
      async (error) => {
        if (error.response?.status === 401) {
          // Token 過期，嘗試刷新
          const refreshed = await this.refreshToken();
          if (refreshed) {
            // 重新發送請求
            return this.axios.request(error.config);
          } else {
            // 刷新失敗，導向登錄頁
            useAuthStore.getState().logout();
            window.location.href = '/login';
          }
        }
        return Promise.reject(error);
      }
    );
  }

  private async refreshToken(): Promise<boolean> {
    try {
      const refreshToken = useAuthStore.getState().refreshToken;
      if (!refreshToken) return false;

      const response = await axios.post('/auth/refresh', { 
        refresh_token: refreshToken 
      });
      
      const { access_token, refresh_token: newRefreshToken } = response.data;
      useAuthStore.getState().updateTokens(access_token, newRefreshToken);
      
      return true;
    } catch {
      return false;
    }
  }

  get<T>(url: string, config = {}) {
    return this.axios.get<T>(url, config);
  }

  post<T>(url: string, data = {}, config = {}) {
    return this.axios.post<T>(url, data, config);
  }

  put<T>(url: string, data = {}, config = {}) {
    return this.axios.put<T>(url, data, config);
  }

  delete<T>(url: string, config = {}) {
    return this.axios.delete<T>(url, config);
  }
}

// 為每個服務創建客戶端實例
export const cardServiceClient = new APIClient(API_ENDPOINTS.CARD_SERVICE);
export const userServiceClient = new APIClient(API_ENDPOINTS.USER_SERVICE);
export const matchmakingClient = new APIClient(API_ENDPOINTS.MATCHMAKING_SERVICE);
export const gameServiceClient = new APIClient(API_ENDPOINTS.GAME_BATTLE_SERVICE);
export const resultsServiceClient = new APIClient(API_ENDPOINTS.GAME_RESULT_SERVICE);
```

## WebSocket 實時通信整合

### WebSocket 服務實現
```typescript
// src/services/websocket.ts
import { io, Socket } from 'socket.io-client';

export class GameWebSocketService {
  private socket: Socket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private eventHandlers = new Map<string, Function[]>();

  connect(token: string) {
    this.socket = io(API_ENDPOINTS.WEBSOCKET, {
      auth: { token },
      transports: ['websocket'],
      autoConnect: false,
    });

    this.setupEventHandlers();
    this.socket.connect();
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  // 加入遊戲房間
  joinGame(gameId: string) {
    this.emit('JOIN_GAME', { game_id: gameId });
  }

  // 離開遊戲房間
  leaveGame(gameId: string) {
    this.emit('LEAVE_GAME', { game_id: gameId });
  }

  // 發送訊息
  private emit(event: string, data: any) {
    if (this.socket?.connected) {
      this.socket.emit(event, data);
    } else {
      console.warn('WebSocket not connected, cannot emit:', event);
    }
  }

  // 監聽事件
  on(event: string, handler: Function) {
    if (!this.eventHandlers.has(event)) {
      this.eventHandlers.set(event, []);
    }
    this.eventHandlers.get(event)!.push(handler);

    if (this.socket) {
      this.socket.on(event, handler as any);
    }
  }

  // 移除事件監聽
  off(event: string, handler?: Function) {
    if (handler) {
      const handlers = this.eventHandlers.get(event);
      if (handlers) {
        const index = handlers.indexOf(handler);
        if (index > -1) {
          handlers.splice(index, 1);
        }
      }
      this.socket?.off(event, handler as any);
    } else {
      this.eventHandlers.delete(event);
      this.socket?.off(event);
    }
  }

  private setupEventHandlers() {
    if (!this.socket) return;

    this.socket.on('connect', () => {
      console.log('✅ WebSocket connected');
      this.reconnectAttempts = 0;
    });

    this.socket.on('disconnect', (reason) => {
      console.log('❌ WebSocket disconnected:', reason);
      if (reason === 'io server disconnect') {
        // 服務器主動斷開，不自動重連
        return;
      }
      this.handleReconnection();
    });

    this.socket.on('connect_error', (error) => {
      console.error('❌ WebSocket connection error:', error);
      this.handleReconnection();
    });

    // 重新註冊所有事件監聽器
    this.eventHandlers.forEach((handlers, event) => {
      handlers.forEach(handler => {
        this.socket?.on(event, handler as any);
      });
    });
  }

  private handleReconnection() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts), 30000);
      
      console.log(`🔄 Attempting to reconnect (${this.reconnectAttempts}/${this.maxReconnectAttempts}) in ${delay}ms`);
      
      setTimeout(() => {
        this.socket?.connect();
      }, delay);
    } else {
      console.error('❌ Max reconnection attempts reached');
    }
  }

  get isConnected(): boolean {
    return this.socket?.connected ?? false;
  }
}

// 全域 WebSocket 實例
export const gameWebSocket = new GameWebSocketService();
```

## 開發最佳實踐

### 1. Swagger 文檔使用
在開發前端時，請務必查看各服務的 Swagger 文檔：

```typescript
// 開發時快速訪問 Swagger 文檔的工具函數
const openSwaggerDocs = (service: keyof typeof SWAGGER_DOCS) => {
  window.open(SWAGGER_DOCS[service], '_blank');
};

// 使用範例
openSwaggerDocs('GAME_BATTLE_SERVICE'); // 開啟遊戲服務文檔
```

### 2. API 錯誤處理策略
```typescript
// src/utils/errorHandler.ts
export const handleAPIError = (error: any): string => {
  if (error.response?.data?.error) {
    return error.response.data.error;
  } else if (error.response?.status) {
    switch (error.response.status) {
      case 400: return '請求參數錯誤';
      case 401: return '認證失敗，請重新登錄';
      case 403: return '權限不足';
      case 404: return '資源不存在';
      case 429: return '請求過於頻繁，請稍後再試';
      case 500: return '服務器內部錯誤';
      default: return `HTTP 錯誤 ${error.response.status}`;
    }
  } else if (error.code === 'NETWORK_ERROR') {
    return '網絡連接失敗，請檢查網絡狀態';
  }
  return '未知錯誤，請稍後再試';
};
```

### 3. 測試各服務連接
```typescript
// src/utils/healthCheck.ts
export const checkServiceHealth = async () => {
  const services = Object.entries(API_ENDPOINTS);
  const healthResults = await Promise.allSettled(
    services.map(async ([name, url]) => {
      const response = await axios.get(`${url.replace('/api/v1', '')}/health`);
      return { service: name, status: response.data.status };
    })
  );

  healthResults.forEach((result, index) => {
    const serviceName = services[index][0];
    if (result.status === 'fulfilled') {
      console.log(`✅ ${serviceName}: ${result.value.status}`);
    } else {
      console.log(`❌ ${serviceName}: Offline`);
    }
  });
};
```

## 重要開發注意事項

### 🔐 認證流程
- **公開端點**: `POST /api/v1/games` (創建遊戲)
- **需要認證**: 所有其他遊戲相關操作
- **Token 格式**: `Authorization: Bearer {access_token}`

### 🎮 Union Arena 遊戲規則  
- **卡組驗證**: 嚴格50張卡片 (包含3張AP卡)
- **調度機制**: 遊戲開始前重抽7張牌的選擇
- **回合階段**: START → MOVE → MAIN → ATTACK → END
- **遊戲區域**: 前線、能源線、生命區、場外區、移除區

### 📊 實時狀態同步
- WebSocket 連接到 Game Battle Service
- 監聽 `GAME_STATE_UPDATE` 事件
- 實現樂觀更新和錯誤回滾
- 處理斷線重連和狀態恢復

### 🚀 性能優化
- 使用 React Query 緩存 API 響應
- 實現虛擬滾動處理大量卡牌列表
- 圖片懶加載和預載入機制
- WebSocket 消息去重和批量處理

記住：始終以 Swagger 文檔為準，確保 API 整合的準確性！ 🎯
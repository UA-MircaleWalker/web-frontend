# Union Arena 卡牌遊戲前端開發 Prompt

## 項目概述

請為基於微服務架構的 Union Arena 卡牌對戰遊戲開發一個現代化的前端應用程序。後端已完成，包含5個微服務，提供完整的 RESTful API 和 WebSocket 實時通信。

## 技術需求

### 核心技術棧
- **框架**: React 18+ with TypeScript
- **狀態管理**: Zustand (輕量) 或 Redux Toolkit (複雜狀態)
- **路由**: React Router v6
- **UI框架**: Material-UI (MUI) 或 Ant Design
- **樣式**: Styled-components 或 Emotion
- **HTTP客戶端**: Axios
- **WebSocket**: Socket.io-client
- **動畫**: Framer Motion
- **構建工具**: Vite
- **測試**: Vitest + React Testing Library

### 開發工具
- **代碼規範**: ESLint + Prettier
- **類型檢查**: TypeScript strict mode
- **提交規範**: Husky + Commitlint
- **包管理**: pnpm

## 後端微服務 API 信息

### 微服務端口與 Swagger 文檔
- **Card Service**: http://localhost:8001
  - API 端點: http://localhost:8001/api/v1
  - Swagger 文檔: http://localhost:8001/swagger/index.html
  - 功能: 卡牌數據管理、規則驗證
  
- **User Service**: http://localhost:8002  
  - API 端點: http://localhost:8002/api/v1
  - Swagger 文檔: http://localhost:8002/swagger/index.html
  - 功能: 用戶認證、資料管理、套牌管理
  
- **Matchmaking Service**: http://localhost:8003
  - API 端點: http://localhost:8003/api/v1
  - Swagger 文檔: http://localhost:8003/swagger/index.html
  - 功能: 玩家匹配、排隊管理
  
- **Game Battle Service**: http://localhost:8004 ⭐ (核心遊戲服務)
  - API 端點: http://localhost:8004/api/v1
  - Swagger 文檔: http://localhost:8004/swagger/index.html
  - WebSocket: ws://localhost:8004/ws
  - 功能: 實時遊戲邏輯、狀態管理、WebSocket 通信
  
- **Game Result Service**: http://localhost:8005
  - API 端點: http://localhost:8005/api/v1
  - Swagger 文檔: http://localhost:8005/swagger/index.html
  - 功能: 遊戲結果處理、統計分析、排行榜

### API 認證機制
- **公開端點**: `POST /api/v1/games` (創建遊戲)
- **需要認證**: 所有其他遊戲相關操作
- **Token 格式**: `Authorization: Bearer {access_token}`
- **自動刷新**: 實現 JWT Token 自動刷新機制

### 核心功能 API
1. **認證系統**: 登錄/註冊/JWT Token 管理
2. **卡牌系統**: 卡牌查詢、搜索、收藏管理
3. **套牌系統**: 套牌構建、驗證(50張卡規則)、保存
4. **匹配系統**: 排隊匹配、接受/拒絕對戰
5. **對戰系統**: 實時遊戲狀態、動作執行、WebSocket 通信
6. **統計系統**: 戰績、排行榜、數據分析

## 應用功能需求

### 1. 用戶認證模組
- 登錄/註冊頁面 (整合 User Service)
- JWT Token 自動管理和刷新
- 用戶資料頁面
- 戰績統計展示

### 2. 卡牌瀏覽模組  
- 卡牌庫瀏覽 (分頁、篩選、搜索) - Card Service
- 卡牌詳情展示 (包含高質量圖片)
- 卡牌收藏功能
- 進階搜索 (稀有度、類型、BP、AP等)

### 3. 套牌構建模組
- 拖拽式套牌編輯器
- 實時套牌驗證 (50張卡規則) - Card Service 驗證
- 套牌保存/載入/分享 - User Service
- 套牌統計分析 (曲線圖、類型分佈)

### 4. 匹配對戰模組
- 匹配隊列介面 - Matchmaking Service
- 對戰模式選擇 (排位/休閒)
- 匹配進度顯示
- 對手資料預覽

### 5. 實時遊戲模組 ⭐ 核心功能
- 遊戲場地可視化 - Game Battle Service
- 卡牌拖拽操作
- 實時狀態同步 (WebSocket)
- 回合階段指示 (START → MOVE → MAIN → ATTACK → END)
- 調度機制 (Mulligan) 介面
- 動作歷史記錄

### 6. 數據統計模組
- 個人戰績頁面 - Game Result Service
- 全域排行榜
- 對戰歷史記錄
- 勝率分析圖表

## UI/UX 設計要求

### 設計風格
- **主題**: 現代遊戲風格，支持深色/淺色主題切換
- **色彩**: 主色調藍色系，強調色金色/紅色
- **圖標**: Material Icons 或 Lucide React
- **字體**: Noto Sans TC (中文) + Inter (英文)

### 響應式設計
- 桌面優先設計 (1920x1080)
- 支持平板 (768px+) 和手機 (375px+)
- 遊戲對戰頁面建議最小 1366x768

### 用戶體驗
- 載入狀態指示器
- 錯誤處理和友好提示
- 快捷鍵支持
- 無障礙設計 (WCAG 2.1)
- 離線提示

## 項目結構要求

```
src/
├── components/          # 共用組件
│   ├── ui/             # 基礎 UI 組件
│   ├── layout/         # 佈局組件
│   ├── forms/          # 表單組件
│   ├── cards/          # 卡牌相關組件
│   ├── deck/           # 套牌相關組件
│   └── game/           # 遊戲專用組件
├── pages/              # 頁面組件
│   ├── auth/           # 認證頁面
│   ├── cards/          # 卡牌相關頁面
│   ├── decks/          # 套牌相關頁面
│   ├── game/           # 遊戲頁面
│   └── profile/        # 用戶頁面
├── hooks/              # 自定義 Hooks
├── services/           # API 服務層
│   └── api/            # API 客戶端 (對應各微服務)
├── stores/             # 狀態管理
├── types/              # TypeScript 類型定義
├── utils/              # 工具函數
├── constants/          # 常數定義
└── assets/             # 靜態資源
```

## 關鍵功能實現指導

### 1. API 整合架構
```typescript
// 為每個微服務創建獨立的 API 客戶端
// services/api/
├── cardAPI.ts          // Card Service 整合
├── userAPI.ts          // User Service 整合  
├── matchmakingAPI.ts   // Matchmaking Service 整合
├── gameAPI.ts          // Game Battle Service 整合
├── resultsAPI.ts       // Game Result Service 整合
└── client.ts           // 統一 HTTP 客戶端配置

// 實現功能:
// - 自動 Token 管理和刷新
// - 統一錯誤處理
// - 請求/響應攔截器
// - 類型安全的 API 調用
```

### 2. WebSocket 整合 (Game Battle Service)
```typescript
// 功能需求:
// - 遊戲房間管理 (JOIN_GAME/LEAVE_GAME)
// - 實時狀態同步 (GAME_STATE_UPDATE)
// - 重連機制和斷線處理
// - 消息隊列處理
// - 延遲補償策略
```

### 3. 遊戲狀態管理
```typescript
// 複雜遊戲狀態的標準化管理:
// - 遊戲場地狀態 (前線、能源線、生命區等)
// - 玩家手牌和套牌狀態
// - 回合階段和動作狀態
// - 樂觀更新策略
// - 狀態持久化
// - 時間旅行調試支持
```

### 4. 性能優化策略
- React.memo 和 useMemo 優化組件渲染
- 虛擬滾動處理大量卡牌列表 (react-window)
- 圖片懶加載和預載 (Intersection Observer)
- 代碼分割和懶加載 (React.lazy)
- WebSocket 消息去重和批量處理

## Union Arena 遊戲規則實現

### 核心規則約束
- **卡組構成**: 嚴格50張卡片 (包含3張AP卡)
- **生命區**: 遊戲開始設置7張背面朝上卡片
- **調度機制**: 重抽7張牌的選擇 (Mulligan)
- **回合階段**: START → MOVE → MAIN → ATTACK → END
- **遊戲區域**: 前線(4張)、能源線(4張)、場外區、移除區

### 前端特殊處理
- 套牌驗證必須使用 Card Service 的驗證端點
- 調度階段需要特殊 UI 處理 (重抽選擇)
- 拖拽操作必須符合遊戲規則約束
- 回合階段切換需要清楚的 UI 指示
- 多區域卡片移動的視覺化處理

## 開發優先級與時程

### Phase 1: 基礎架構 (1-2週)
1. 項目初始化和配置 (Vite + React + TypeScript)
2. 路由和佈局系統
3. 5個微服務的 API 客戶端整合
4. 基礎 UI 組件庫 (基於 MUI)
5. 認證系統實現 (User Service)

### Phase 2: 核心功能 (2-3週)
1. 卡牌瀏覽和搜索 (Card Service)
2. 套牌構建器 (Card Service + User Service)
3. 用戶資料和統計 (User Service + Game Result Service)
4. 匹配系統介面 (Matchmaking Service)

### Phase 3: 實時對戰 (2-3週)
1. WebSocket 整合 (Game Battle Service)
2. 遊戲場地可視化
3. 實時狀態同步和樂觀更新
4. 遊戲動作執行系統
5. Union Arena 特殊規則實現

### Phase 4: 完善和優化 (1-2週)
1. 統計和排行榜 (Game Result Service)
2. 性能優化和測試
3. 錯誤處理和用戶體驗優化
4. 響應式設計完善
5. 部署配置

## 質量要求

### 代碼質量
- TypeScript 嚴格模式無錯誤
- ESLint/Prettier 規範通過
- 90%+ 測試覆蓋率 (重點測試遊戲邏輯)
- 所有 API 調用都有類型安全保證

### 性能指標
- FCP < 1.5s (First Contentful Paint)
- LCP < 2.5s (Largest Contentful Paint)
- CLS < 0.1 (Cumulative Layout Shift)
- 遊戲動作延遲 < 100ms
- WebSocket 重連時間 < 5s

### Swagger 文檔依賴
開發過程中必須參考各微服務的 Swagger 文檔：
- 📖 Card Service: http://localhost:8001/swagger/index.html
- 👤 User Service: http://localhost:8002/swagger/index.html  
- 🎯 Matchmaking Service: http://localhost:8003/swagger/index.html
- 🎮 Game Battle Service: http://localhost:8004/swagger/index.html
- 📊 Game Result Service: http://localhost:8005/swagger/index.html

## 特殊注意事項

### 實時對戰考慮
- 網絡延遲補償 (客戶端預測 + 服務器校正)
- 斷線重連處理 (自動重連 + 狀態恢復)
- 作弊檢測配合 (所有動作服務器驗證)
- 觀戰模式支持 (未來擴展)

### 國際化準備
- i18n 框架集成 (react-i18next)
- 繁體中文/英文雙語支持
- 日期時間格式化 (本地化)
- 數字格式化 (分數、勝率等)

### 測試策略重點
- **單元測試**: 組件邏輯和工具函數
- **整合測試**: API 整合和狀態管理
- **端到端測試**: 關鍵遊戲流程 (Playwright)
- **性能測試**: WebSocket 延遲和渲染性能

## 成功標準

✅ **功能完整性**: 支援完整的 Union Arena 遊戲流程  
✅ **性能表現**: 符合現代 Web 應用性能標準  
✅ **用戶體驗**: 直覺易用的遊戲介面  
✅ **代碼質量**: 可維護、可擴展的程式碼架構  
✅ **實時性能**: 流暢的即時對戰體驗  

請基於以上需求開發一個完整的 Union Arena 卡牌遊戲前端應用，確保與後端微服務的完美整合，並提供優秀的用戶體驗！🎮
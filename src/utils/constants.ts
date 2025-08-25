export const API_ENDPOINTS = {
  CARD_SERVICE: 'http://localhost:8001/api/v1',
  USER_SERVICE: 'http://localhost:8002/api/v1', 
  MATCHMAKING_SERVICE: 'http://localhost:8003/api/v1',
  GAME_BATTLE_SERVICE: 'http://localhost:8004/api/v1',
  GAME_RESULT_SERVICE: 'http://localhost:8005/api/v1',
  WEBSOCKET: 'ws://localhost:8004/ws'
} as const;

export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  PROFILE: '/profile',
  GAME: '/game/:gameId',
  MATCHMAKING: '/matchmaking',
} as const;

export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'ua_access_token',
  REFRESH_TOKEN: 'ua_refresh_token',
  USER_DATA: 'ua_user_data',
} as const;

export const GAME_PHASES = {
  START: 'START',
  MOVE: 'MOVE', 
  MAIN: 'MAIN',
  ATTACK: 'ATTACK',
  END: 'END',
} as const;

export const CARD_ZONES = {
  HAND: 'HAND',
  FRONTLINE: 'FRONTLINE',
  ENERGY_LINE: 'ENERGY_LINE',
  LIFE_AREA: 'LIFE_AREA',
  REMOVED_AREA: 'REMOVED_AREA',
  OUTSIDE_AREA: 'OUTSIDE_AREA',
} as const;
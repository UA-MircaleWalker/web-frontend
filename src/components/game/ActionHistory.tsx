import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Chip,
  IconButton,
  Drawer,
  Avatar,
} from '@mui/material';
import {
  PlayArrow,
  PersonAdd,
  LocalFireDepartment,
  Shield,
  SwapHoriz,
  Close,
  History,
  AccessTime,
  PlayCircle,
  StopCircle,
} from '@mui/icons-material';
import { GameAction } from '@/types/game';

interface ActionHistoryProps {
  actions: GameAction[];
  isOpen: boolean;
  onClose: () => void;
  currentPlayerId: string;
  playerNames: Record<string, string>;
}

export const ActionHistory: React.FC<ActionHistoryProps> = ({
  actions,
  isOpen,
  onClose,
  currentPlayerId,
  playerNames,
}) => {
  const [filter, setFilter] = useState<'all' | 'self' | 'opponent'>('all');

  const getActionIcon = (actionType: string) => {
    switch (actionType) {
      case 'DRAW_CARD':
      case 'EXTRA_DRAW':
        return <PlayArrow />;
      case 'PLAY_CARD':
        return <PersonAdd />;
      case 'ATTACK':
        return <LocalFireDepartment />;
      case 'BLOCK':
        return <Shield />;
      case 'MOVE_CHARACTER':
        return <SwapHoriz />;
      case 'END_PHASE':
        return <PlayCircle />;
      case 'END_TURN':
        return <StopCircle />;
      case 'SURRENDER':
        return <Close />;
      default:
        return <AccessTime />;
    }
  };

  const getActionColor = (actionType: string) => {
    switch (actionType) {
      case 'DRAW_CARD':
      case 'EXTRA_DRAW':
        return 'primary';
      case 'PLAY_CARD':
        return 'success';
      case 'ATTACK':
        return 'error';
      case 'BLOCK':
        return 'warning';
      case 'MOVE_CHARACTER':
        return 'info';
      case 'END_PHASE':
      case 'END_TURN':
        return 'secondary';
      case 'SURRENDER':
        return 'error';
      default:
        return 'default';
    }
  };

  const getActionDescription = (action: GameAction) => {
    const playerName = playerNames[action.player_id] || '未知玩家';
    const isCurrentPlayer = action.player_id === currentPlayerId;
    const prefix = isCurrentPlayer ? '您' : playerName;

    switch (action.type) {
      case 'DRAW_CARD':
        return `${prefix} 抽了一張卡`;
      case 'EXTRA_DRAW':
        return `${prefix} 使用 1 AP 額外抽卡`;
      case 'PLAY_CARD':
        const cardName = action.action_data.card_name || '卡牌';
        return `${prefix} 打出了 ${cardName}`;
      case 'ATTACK':
        const target = action.action_data.target_name || '目標';
        return `${prefix} 攻擊了 ${target}`;
      case 'BLOCK':
        const attacker = action.action_data.attacker_name || '攻擊者';
        return `${prefix} 阻擋了 ${attacker} 的攻擊`;
      case 'MOVE_CHARACTER':
        const character = action.action_data.character_name || '角色';
        return `${prefix} 移動了 ${character}`;
      case 'ACTIVATE_EFFECT':
        const effectName = action.action_data.effect_name || '效果';
        return `${prefix} 發動了 ${effectName}`;
      case 'END_PHASE':
        return `${prefix} 結束了階段`;
      case 'END_TURN':
        return `${prefix} 結束了回合`;
      case 'SURRENDER':
        return `${prefix} 投降了`;
      default:
        return `${prefix} 執行了 ${action.type}`;
    }
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('zh-TW', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  const filteredActions = actions.filter(action => {
    if (filter === 'all') return true;
    if (filter === 'self') return action.player_id === currentPlayerId;
    if (filter === 'opponent') return action.player_id !== currentPlayerId;
    return true;
  });

  const groupedActions = filteredActions.reduce((groups, action) => {
    const turn = action.action_data.turn || 1;
    if (!groups[turn]) {
      groups[turn] = [];
    }
    groups[turn].push(action);
    return groups;
  }, {} as Record<number, GameAction[]>);

  return (
    <Drawer
      anchor="right"
      open={isOpen}
      onClose={onClose}
      PaperProps={{
        sx: { width: 400 },
      }}
    >
      <Box sx={{ p: 2 }}>
        {/* 標題和過濾器 */}
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            mb: 2,
          }}
        >
          <Box display="flex" alignItems="center" gap={1}>
            <History color="primary" />
            <Typography variant="h6">動作歷史</Typography>
          </Box>
          <IconButton onClick={onClose} size="small">
            <Close />
          </IconButton>
        </Box>

        {/* 過濾選項 */}
        <Box sx={{ display: 'flex', gap: 1, mb: 3 }}>
          <Chip
            label="全部"
            size="small"
            color={filter === 'all' ? 'primary' : 'default'}
            onClick={() => setFilter('all')}
            clickable
          />
          <Chip
            label="我的動作"
            size="small"
            color={filter === 'self' ? 'primary' : 'default'}
            onClick={() => setFilter('self')}
            clickable
          />
          <Chip
            label="對手動作"
            size="small"
            color={filter === 'opponent' ? 'primary' : 'default'}
            onClick={() => setFilter('opponent')}
            clickable
          />
        </Box>

        {/* 統計信息 */}
        <Paper sx={{ p: 2, mb: 3, bgcolor: 'background.default' }}>
          <Typography variant="subtitle2" gutterBottom>
            統計
          </Typography>
          <Box display="flex" justifyContent="space-between">
            <Typography variant="caption" color="text.secondary">
              總動作: {actions.length}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              當前回合: {Math.max(...Object.keys(groupedActions).map(Number)) || 1}
            </Typography>
          </Box>
        </Paper>

        {/* 動作列表 */}
        <Box sx={{ height: 'calc(100vh - 250px)', overflow: 'auto' }}>
          {filteredActions.length === 0 ? (
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                height: 200,
                color: 'text.secondary',
              }}
            >
              <Typography>暫無動作記錄</Typography>
            </Box>
          ) : (
            <Box>
              {Object.entries(groupedActions)
                .sort(([a], [b]) => Number(b) - Number(a))
                .map(([turn, turnActions]) => (
                  <Box key={turn} sx={{ mb: 3 }}>
                    <Typography
                      variant="subtitle2"
                      color="primary"
                      sx={{ mb: 2, fontWeight: 'bold' }}
                    >
                      回合 {turn}
                    </Typography>
                    {turnActions
                      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
                      .map((action, index) => (
                        <Paper
                          key={`${action.id}-${index}`}
                          elevation={1}
                          sx={{
                            p: 2,
                            mb: 1,
                            bgcolor: action.player_id === currentPlayerId 
                              ? 'primary.light' 
                              : 'background.paper',
                            opacity: action.player_id === currentPlayerId ? 0.9 : 1,
                            border: '1px solid',
                            borderColor: action.player_id === currentPlayerId ? 'primary.main' : 'divider',
                          }}
                        >
                          <Box
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              mb: 1,
                            }}
                          >
                            <Box display="flex" alignItems="center" gap={1}>
                              <Box
                                sx={{
                                  color: getActionColor(action.type) === 'primary' ? 'primary.main' :
                                         getActionColor(action.type) === 'success' ? 'success.main' :
                                         getActionColor(action.type) === 'error' ? 'error.main' :
                                         getActionColor(action.type) === 'warning' ? 'warning.main' : 'text.primary'
                                }}
                              >
                                {getActionIcon(action.type)}
                              </Box>
                              <Avatar
                                sx={{ width: 24, height: 24, fontSize: '0.75rem' }}
                              >
                                {(playerNames[action.player_id] || '?').charAt(0)}
                              </Avatar>
                              <Typography
                                variant="body2"
                                sx={{
                                  fontWeight: action.player_id === currentPlayerId ? 'bold' : 'normal',
                                }}
                              >
                                {getActionDescription(action)}
                              </Typography>
                            </Box>
                            
                            <Typography variant="caption" color="text.secondary">
                              {formatTime(action.timestamp)}
                            </Typography>
                          </Box>
                          
                          {/* 動作結果 */}
                          {action.result && !action.result.success && (
                            <Typography
                              variant="caption"
                              color="error"
                              sx={{ display: 'block' }}
                            >
                              失敗: 動作無法執行
                            </Typography>
                          )}
                          
                          {action.result?.effects && action.result.effects.length > 0 && (
                            <Box sx={{ mt: 0.5 }}>
                              {action.result.effects.map((effect, i) => (
                                <Typography
                                  key={i}
                                  variant="caption"
                                  color="text.secondary"
                                  sx={{ display: 'block' }}
                                >
                                  → {effect.description}
                                </Typography>
                              ))}
                            </Box>
                          )}
                        </Paper>
                      ))}
                  </Box>
                ))}
            </Box>
          )}
        </Box>
      </Box>
    </Drawer>
  );
};
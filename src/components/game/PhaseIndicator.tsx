import React from 'react';
import { Box, Paper, Typography, Stepper, Step, StepLabel, Button } from '@mui/material';
import { PlayArrow, SkipNext } from '@mui/icons-material';
import { GAME_PHASES } from '@/utils/constants';

interface PhaseIndicatorProps {
  currentPhase: string;
  isActivePlayer: boolean;
  turn: number;
  onPhaseEnd?: () => void;
  onTurnEnd?: () => void;
}

const PHASE_ORDER = [
  GAME_PHASES.START,
  GAME_PHASES.MOVE,
  GAME_PHASES.MAIN,
  GAME_PHASES.ATTACK,
  GAME_PHASES.END,
];

const PHASE_LABELS = {
  [GAME_PHASES.START]: '開始',
  [GAME_PHASES.MOVE]: '移動',
  [GAME_PHASES.MAIN]: '主要',
  [GAME_PHASES.ATTACK]: '攻擊',
  [GAME_PHASES.END]: '結束',
};

const PHASE_COLORS = {
  [GAME_PHASES.START]: '#4caf50',
  [GAME_PHASES.MOVE]: '#2196f3',
  [GAME_PHASES.MAIN]: '#ff9800',
  [GAME_PHASES.ATTACK]: '#f44336',
  [GAME_PHASES.END]: '#9c27b0',
};

export const PhaseIndicator: React.FC<PhaseIndicatorProps> = ({
  currentPhase,
  isActivePlayer,
  turn,
  onPhaseEnd,
  onTurnEnd,
}) => {
  const currentPhaseIndex = PHASE_ORDER.indexOf(currentPhase as any);
  const isLastPhase = currentPhase === GAME_PHASES.END;

  return (
    <Paper
      elevation={3}
      sx={{
        p: 2,
        bgcolor: isActivePlayer ? 'background.paper' : 'grey.100',
        border: isActivePlayer ? `2px solid ${PHASE_COLORS[currentPhase as keyof typeof PHASE_COLORS] || PHASE_COLORS.MAIN}` : '2px solid transparent',
        borderRadius: 2,
        minWidth: 300,
      }}
    >
      {/* 回合和玩家狀態 */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 2,
        }}
      >
        <Typography variant="h6" color="text.primary">
          回合 {turn}
        </Typography>
        <Typography
          variant="subtitle1"
          color={isActivePlayer ? 'primary.main' : 'text.secondary'}
          sx={{ fontWeight: isActivePlayer ? 'bold' : 'normal' }}
        >
          {isActivePlayer ? '您的回合' : '等待中'}
        </Typography>
      </Box>

      {/* 階段指示器 */}
      <Stepper
        activeStep={currentPhaseIndex}
        alternativeLabel
        sx={{
          mb: 2,
          '& .MuiStepLabel-label': {
            fontSize: '0.75rem',
          },
          '& .MuiStepIcon-root': {
            color: 'grey.300',
            '&.Mui-active': {
              color: PHASE_COLORS[currentPhase as keyof typeof PHASE_COLORS] || PHASE_COLORS.MAIN,
            },
            '&.Mui-completed': {
              color: 'grey.500',
            },
          },
        }}
      >
        {PHASE_ORDER.map((phase) => (
          <Step key={phase}>
            <StepLabel>{PHASE_LABELS[phase]}</StepLabel>
          </Step>
        ))}
      </Stepper>

      {/* 當前階段詳情 */}
      <Box
        sx={{
          textAlign: 'center',
          p: 1.5,
          bgcolor: `${PHASE_COLORS[currentPhase as keyof typeof PHASE_COLORS] || PHASE_COLORS.MAIN}20`,
          borderRadius: 1,
          mb: 2,
        }}
      >
        <Typography
          variant="h5"
          sx={{
            color: PHASE_COLORS[currentPhase as keyof typeof PHASE_COLORS] || PHASE_COLORS.MAIN,
            fontWeight: 'bold',
            mb: 0.5,
          }}
        >
          {PHASE_LABELS[currentPhase as keyof typeof PHASE_LABELS] || currentPhase}階段
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {getPhaseDescription(currentPhase)}
        </Typography>
      </Box>

      {/* 階段操作按鈕 */}
      {isActivePlayer && (
        <Box
          sx={{
            display: 'flex',
            gap: 1,
            justifyContent: 'center',
          }}
        >
          {!isLastPhase && (
            <Button
              variant="outlined"
              size="small"
              startIcon={<PlayArrow />}
              onClick={onPhaseEnd}
              sx={{
                borderColor: PHASE_COLORS[currentPhase as keyof typeof PHASE_COLORS] || PHASE_COLORS.MAIN,
                color: PHASE_COLORS[currentPhase as keyof typeof PHASE_COLORS] || PHASE_COLORS.MAIN,
                '&:hover': {
                  bgcolor: `${PHASE_COLORS[currentPhase as keyof typeof PHASE_COLORS] || PHASE_COLORS.MAIN}10`,
                  borderColor: PHASE_COLORS[currentPhase as keyof typeof PHASE_COLORS] || PHASE_COLORS.MAIN,
                },
              }}
            >
              結束階段
            </Button>
          )}
          
          <Button
            variant="contained"
            size="small"
            startIcon={<SkipNext />}
            onClick={onTurnEnd}
            sx={{
              bgcolor: isLastPhase ? 'primary.main' : 'grey.600',
              '&:hover': {
                bgcolor: isLastPhase ? 'primary.dark' : 'grey.700',
              },
            }}
          >
            {isLastPhase ? '結束回合' : '跳過回合'}
          </Button>
        </Box>
      )}

      {/* 階段提示 */}
      {isActivePlayer && (
        <Box sx={{ mt: 1 }}>
          <Typography variant="caption" color="text.secondary" textAlign="center">
            {getPhaseHint(currentPhase)}
          </Typography>
        </Box>
      )}
    </Paper>
  );
};

const getPhaseDescription = (phase: string) => {
  switch (phase) {
    case GAME_PHASES.START:
      return '抽牌、重置 AP、觸發開始階段效果';
    case GAME_PHASES.MOVE:
      return '移動角色卡到不同區域';
    case GAME_PHASES.MAIN:
      return '打出卡牌、使用效果';
    case GAME_PHASES.ATTACK:
      return '角色攻擊、使用攻擊效果';
    case GAME_PHASES.END:
      return '觸發結束階段效果、準備結束回合';
    default:
      return '';
  }
};

const getPhaseHint = (phase: string) => {
  switch (phase) {
    case GAME_PHASES.START:
      return '自動執行開始階段效果';
    case GAME_PHASES.MOVE:
      return '拖拽角色卡移動位置';
    case GAME_PHASES.MAIN:
      return '雙擊手牌打出卡牌';
    case GAME_PHASES.ATTACK:
      return '點擊角色選擇攻擊目標';
    case GAME_PHASES.END:
      return '點擊結束回合完成回合';
    default:
      return '';
  }
};
import React from 'react';
import { Box, Typography, Divider } from '@mui/material';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { GameState, PlayerState, Card } from '@/types/game';
import { CardItem } from './CardItem';
import { PlayerHand } from './PlayerHand';
import { GameArea } from './GameArea';
import { PhaseIndicator } from './PhaseIndicator';

interface GameBoardProps {
  gameState: GameState;
  currentPlayerId: string;
  onCardClick?: (card: Card) => void;
  onCardDoubleClick?: (card: Card) => void;
  onPlayCard?: (cardId: string, zone: string, position?: { zone: number; slot: number }) => void;
}

export const GameBoard: React.FC<GameBoardProps> = ({
  gameState,
  currentPlayerId,
  onCardClick,
  onCardDoubleClick,
  onPlayCard,
}) => {
  const currentPlayer = gameState.players[currentPlayerId];
  const opponent = Object.values(gameState.players).find(p => p.id !== currentPlayerId);

  if (!currentPlayer || !opponent) {
    return (
      <Box
        display="flex"
        alignItems="center"
        justifyContent="center"
        height="100%"
        color="text.primary"
      >
        <Typography variant="h6">載入遊戲中...</Typography>
      </Box>
    );
  }

  return (
    <DndProvider backend={HTML5Backend}>
      <Box
        sx={{
          width: '100%',
          height: '100%',
          bgcolor: 'background.default',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        {/* 對手區域 */}
        <Box
          sx={{
            height: '35%',
            borderBottom: '2px solid',
            borderColor: 'divider',
            p: 1,
            transform: 'rotate(180deg)',
          }}
        >
          <OpponentArea
            player={opponent}
            isActive={gameState.active_player === opponent.id}
          />
        </Box>

        {/* 中央戰場區域 */}
        <Box
          sx={{
            height: '30%',
            display: 'flex',
            alignItems: 'center',
            bgcolor: 'rgba(0, 0, 0, 0.1)',
            position: 'relative',
          }}
        >
          <Box sx={{ position: 'absolute', top: 8, left: 16 }}>
            <PhaseIndicator
              currentPhase={gameState.phase}
              isActivePlayer={gameState.active_player === currentPlayerId}
              turn={gameState.current_turn}
            />
          </Box>
          
          <Box
            sx={{
              display: 'flex',
              width: '100%',
              height: '100%',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {/* 對手前線 */}
            <GameArea
              title="對手前線"
              cards={opponent.characters || []}
              zone="OPPONENT_FRONTLINE"
              maxCards={5}
              isDroppable={false}
              sx={{ mb: 2, transform: 'rotate(180deg)' }}
            />
            
            <Divider orientation="vertical" flexItem sx={{ mx: 2, bgcolor: 'divider' }} />
            
            {/* 我方前線 */}
            <GameArea
              title="我方前線"
              cards={currentPlayer.characters || []}
              zone="MY_FRONTLINE"
              maxCards={5}
              isDroppable={gameState.active_player === currentPlayerId}
              onCardDrop={onPlayCard}
              sx={{ mt: 2 }}
            />
          </Box>
        </Box>

        {/* 我方區域 */}
        <Box
          sx={{
            height: '35%',
            borderTop: '2px solid',
            borderColor: 'divider',
            p: 1,
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <PlayerArea
            player={currentPlayer}
            isActive={gameState.active_player === currentPlayerId}
            onCardClick={onCardClick}
            onCardDoubleClick={onCardDoubleClick}
            onPlayCard={onPlayCard}
          />
        </Box>
      </Box>
    </DndProvider>
  );
};

const OpponentArea: React.FC<{
  player: PlayerState;
  isActive: boolean;
}> = ({ player, isActive }) => (
  <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        mb: 1,
      }}
    >
      <Typography
        variant="h6"
        color={isActive ? 'primary.main' : 'text.primary'}
        sx={{ fontWeight: isActive ? 'bold' : 'normal' }}
      >
        {player.display_name}
        {isActive && ' (行動中)'}
      </Typography>
      <Box display="flex" gap={2}>
        <Typography variant="body2" color="text.secondary">
          AP: {player.ap}/{player.max_ap}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          手牌: {player.hand.length}
        </Typography>
      </Box>
    </Box>
    
    <Box display="flex" gap={2} height="100%">
      {/* 對手手牌 (背面) */}
      <Box sx={{ flex: 1 }}>
        <Typography variant="caption" color="text.secondary" gutterBottom>
          手牌
        </Typography>
        <Box display="flex" gap={1} flexWrap="wrap">
          {Array.from({ length: player.hand.length }).map((_, index) => (
            <CardItem
              key={index}
              card={{} as Card}
              showBack={true}
              size="small"
              elevation={1}
            />
          ))}
        </Box>
      </Box>
      
      {/* 對手場外區域 */}
      <GameArea
        title="場外"
        cards={player.fields || []}
        zone="OPPONENT_FIELDS"
        maxCards={3}
        isDroppable={false}
        showCardCount={true}
        sx={{ minWidth: 200 }}
      />
    </Box>
  </Box>
);

const PlayerArea: React.FC<{
  player: PlayerState;
  isActive: boolean;
  onCardClick?: (card: Card) => void;
  onCardDoubleClick?: (card: Card) => void;
  onPlayCard?: (cardId: string, zone: string) => void;
}> = ({ player, isActive, onCardClick, onCardDoubleClick, onPlayCard }) => (
  <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        mb: 1,
      }}
    >
      <Typography
        variant="h6"
        color={isActive ? 'primary.main' : 'text.primary'}
        sx={{ fontWeight: isActive ? 'bold' : 'normal' }}
      >
        {player.display_name}
        {isActive && ' (行動中)'}
      </Typography>
      <Box display="flex" gap={2}>
        <Typography variant="body2" color="text.secondary">
          AP: {player.ap}/{player.max_ap}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          牌組: {player.deck_count}
        </Typography>
      </Box>
    </Box>
    
    <Box display="flex" gap={2} height="100%">
      {/* 我方手牌 */}
      <Box sx={{ flex: 2 }}>
        <PlayerHand
          cards={player.hand}
          onCardClick={onCardClick}
          onCardDoubleClick={onCardDoubleClick}
          disabled={!isActive}
        />
      </Box>
      
      {/* 側邊區域 */}
      <Box sx={{ minWidth: 300, display: 'flex', flexDirection: 'column', gap: 1 }}>
        <GameArea
          title="能源線"
          cards={[]} // TODO: 從後端獲取能源卡
          zone="ENERGY_LINE"
          maxCards={10}
          isDroppable={isActive}
          onCardDrop={onPlayCard}
          sx={{ height: '40%' }}
        />
        
        <GameArea
          title="生命區"
          cards={player.life_area || []}
          zone="LIFE_AREA"
          maxCards={7}
          isDroppable={false}
          showCardCount={true}
          sx={{ height: '35%' }}
        />
        
        <GameArea
          title="移除區"
          cards={player.removed_area || []}
          zone="REMOVED_AREA"
          maxCards={50}
          isDroppable={false}
          showCardCount={true}
          sx={{ height: '25%' }}
        />
      </Box>
    </Box>
  </Box>
);
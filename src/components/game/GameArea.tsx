import React from 'react';
import { Box, Typography, Paper } from '@mui/material';
import { useDrop } from 'react-dnd';
import { CardInPlay, Card } from '@/types/game';
import { CardItem } from './CardItem';

interface GameAreaProps {
  title: string;
  cards: CardInPlay[] | Card[];
  zone: string;
  maxCards: number;
  isDroppable?: boolean;
  showCardCount?: boolean;
  onCardDrop?: (cardId: string, zone: string, position?: { zone: number; slot: number }) => void;
  onCardClick?: (card: Card | CardInPlay) => void;
  sx?: any;
}

export const GameArea: React.FC<GameAreaProps> = ({
  title,
  cards,
  zone,
  maxCards,
  isDroppable = false,
  showCardCount = false,
  onCardDrop,
  onCardClick,
  sx,
}) => {
  const [{ isOver, canDrop }, drop] = useDrop(() => ({
    accept: 'card',
    drop: (item: { card: Card; fromZone: string }) => {
      if (onCardDrop && isDroppable) {
        onCardDrop(item.card.id, zone);
      }
    },
    canDrop: () => isDroppable && cards.length < maxCards,
    collect: (monitor) => ({
      isOver: monitor.isOver(),
      canDrop: monitor.canDrop(),
    }),
  }), [isDroppable, cards.length, maxCards, zone]);

  const getCardFromItem = (item: CardInPlay | Card): Card => {
    return 'card' in item ? item.card : item;
  };

  const isEmpty = cards.length === 0;
  const isFull = cards.length >= maxCards;

  return (
    <Box sx={{ ...sx }}>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 1,
        }}
      >
        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>
          {title}
        </Typography>
        {showCardCount && (
          <Typography variant="caption" color="text.secondary">
            {cards.length}/{maxCards}
          </Typography>
        )}
      </Box>

      <Paper
        ref={drop}
        sx={{
          height: '100%',
          minHeight: 120,
          p: 1,
          bgcolor: isDroppable ? (
            isOver ? (
              canDrop ? 'success.dark' : 'error.dark'
            ) : 'background.paper'
          ) : 'background.default',
          border: '2px dashed',
          borderColor: isDroppable ? (
            isOver ? (
              canDrop ? 'success.main' : 'error.main'
            ) : 'divider'
          ) : 'transparent',
          opacity: isDroppable ? (isOver ? 0.8 : 1) : 0.9,
          transition: 'all 0.2s ease-in-out',
          display: 'flex',
          flexWrap: 'wrap',
          gap: 1,
          alignContent: 'flex-start',
          overflow: 'auto',
        }}
      >
        {isEmpty ? (
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '100%',
              height: '100%',
              color: 'text.secondary',
            }}
          >
            <Typography variant="body2" textAlign="center">
              {isDroppable ? (
                isFull ? '區域已滿' : '拖拽卡牌到此處'
              ) : (
                '空'
              )}
            </Typography>
          </Box>
        ) : (
          cards.map((item, index) => {
            const card = getCardFromItem(item);
            const cardInPlay = 'card' in item ? item : null;
            
            return (
              <Box
                key={`${card.id}-${index}`}
                sx={{
                  position: 'relative',
                  opacity: cardInPlay?.status === 'TAPPED' ? 0.6 : 1,
                  transform: cardInPlay?.status === 'TAPPED' ? 'rotate(90deg)' : 'none',
                  transition: 'all 0.2s ease-in-out',
                }}
              >
                <CardItem
                  card={card}
                  onClick={() => onCardClick && onCardClick(item)}
                  size="small"
                  elevation={1}
                  isDisabled={cardInPlay?.status === 'STUNNED'}
                />
                
                {/* 狀態指示器 */}
                {cardInPlay?.status && cardInPlay.status !== 'NORMAL' && (
                  <Box
                    sx={{
                      position: 'absolute',
                      top: -4,
                      right: -4,
                      width: 12,
                      height: 12,
                      borderRadius: '50%',
                      bgcolor: getStatusColor(cardInPlay.status),
                      border: '2px solid white',
                    }}
                  />
                )}
                
                {/* 計數器 */}
                {cardInPlay?.counters && Object.keys(cardInPlay.counters).length > 0 && (
                  <Box
                    sx={{
                      position: 'absolute',
                      bottom: -4,
                      left: -4,
                      minWidth: 16,
                      height: 16,
                      borderRadius: '50%',
                      bgcolor: 'primary.main',
                      color: 'white',
                      fontSize: '0.6rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      border: '2px solid white',
                    }}
                  >
                    {Object.values(cardInPlay.counters).reduce((a, b) => a + b, 0)}
                  </Box>
                )}
              </Box>
            );
          })
        )}
      </Paper>

      {/* 拖拽提示 */}
      {isDroppable && isOver && (
        <Typography
          variant="caption"
          color={canDrop ? 'success.main' : 'error.main'}
          sx={{ mt: 0.5, textAlign: 'center' }}
        >
          {canDrop ? '放開以放置卡牌' : isFull ? '區域已滿' : '無法放置'}
        </Typography>
      )}
    </Box>
  );
};

const getStatusColor = (status: string) => {
  switch (status) {
    case 'TAPPED':
      return '#ff9800';
    case 'STUNNED':
      return '#f44336';
    case 'PROTECTED':
      return '#2196f3';
    default:
      return '#757575';
  }
};
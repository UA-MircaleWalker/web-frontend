import React, { useState } from 'react';
import { Box, Typography, IconButton, Zoom } from '@mui/material';
import { ChevronLeft, ChevronRight } from '@mui/icons-material';
import { Card } from '@/types/game';
import { CardItem } from './CardItem';

interface PlayerHandProps {
  cards: Card[];
  onCardClick?: (card: Card) => void;
  onCardDoubleClick?: (card: Card) => void;
  selectedCardId?: string;
  disabled?: boolean;
  maxVisibleCards?: number;
}

export const PlayerHand: React.FC<PlayerHandProps> = ({
  cards,
  onCardClick,
  onCardDoubleClick,
  selectedCardId,
  disabled = false,
  maxVisibleCards = 7,
}) => {
  const [startIndex, setStartIndex] = useState(0);
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);

  const visibleCards = cards.slice(startIndex, startIndex + maxVisibleCards);
  const canScrollLeft = startIndex > 0;
  const canScrollRight = startIndex + maxVisibleCards < cards.length;

  const scrollLeft = () => {
    setStartIndex(Math.max(0, startIndex - 1));
  };

  const scrollRight = () => {
    setStartIndex(Math.min(cards.length - maxVisibleCards, startIndex + 1));
  };

  const handleCardClick = (card: Card) => {
    if (!disabled && onCardClick) {
      onCardClick(card);
    }
  };

  const handleCardDoubleClick = (card: Card) => {
    if (!disabled && onCardDoubleClick) {
      onCardDoubleClick(card);
    }
  };

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 1,
        }}
      >
        <Typography variant="subtitle2" color="text.secondary">
          手牌 ({cards.length})
        </Typography>
        
        {cards.length > maxVisibleCards && (
          <Box display="flex" alignItems="center">
            <Typography variant="caption" color="text.secondary" sx={{ mr: 1 }}>
              {startIndex + 1}-{Math.min(startIndex + maxVisibleCards, cards.length)} / {cards.length}
            </Typography>
            <IconButton
              size="small"
              onClick={scrollLeft}
              disabled={!canScrollLeft}
              sx={{ mr: 0.5 }}
            >
              <ChevronLeft fontSize="small" />
            </IconButton>
            <IconButton
              size="small"
              onClick={scrollRight}
              disabled={!canScrollRight}
            >
              <ChevronRight fontSize="small" />
            </IconButton>
          </Box>
        )}
      </Box>

      {/* 手牌區域 */}
      <Box
        sx={{
          flex: 1,
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'center',
          gap: 1,
          position: 'relative',
          minHeight: 0,
        }}
      >
        {visibleCards.length === 0 ? (
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
              color: 'text.secondary',
            }}
          >
            <Typography variant="body2">
              沒有手牌
            </Typography>
          </Box>
        ) : (
          visibleCards.map((card) => {
            const isSelected = selectedCardId === card.id;
            const isHovered = hoveredCard === card.id;
            
            return (
              <Box
                key={card.id}
                sx={{
                  position: 'relative',
                  transition: 'all 0.2s ease-in-out',
                  transform: isSelected 
                    ? 'translateY(-20px) scale(1.05)' 
                    : isHovered 
                    ? 'translateY(-10px) scale(1.02)' 
                    : 'translateY(0)',
                  zIndex: isSelected ? 10 : isHovered ? 5 : 1,
                }}
                onMouseEnter={() => setHoveredCard(card.id)}
                onMouseLeave={() => setHoveredCard(null)}
              >
                <CardItem
                  card={card}
                  onClick={() => handleCardClick(card)}
                  onDoubleClick={() => handleCardDoubleClick(card)}
                  isSelected={isSelected}
                  isDisabled={disabled}
                  size="medium"
                  elevation={isSelected ? 8 : isHovered ? 4 : 2}
                />
                
                {/* 卡牌詳細信息提示 */}
                {isHovered && !disabled && (
                  <Zoom in={true}>
                    <Box
                      sx={{
                        position: 'absolute',
                        bottom: '100%',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        mb: 1,
                        p: 2,
                        bgcolor: 'background.paper',
                        border: '1px solid',
                        borderColor: 'divider',
                        borderRadius: 1,
                        boxShadow: 4,
                        zIndex: 1000,
                        minWidth: 200,
                        maxWidth: 300,
                      }}
                    >
                      <Typography variant="subtitle2" gutterBottom>
                        {card.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" paragraph>
                        {card.card_type} • {card.rarity}
                      </Typography>
                      <Typography variant="body2" sx={{ fontSize: '0.75rem' }}>
                        {card.effect_text}
                      </Typography>
                      
                      {card.characteristics.length > 0 && (
                        <Box sx={{ mt: 1 }}>
                          <Typography variant="caption" color="text.secondary">
                            特徵: {card.characteristics.join(', ')}
                          </Typography>
                        </Box>
                      )}
                      
                      {card.keywords.length > 0 && (
                        <Box sx={{ mt: 0.5 }}>
                          <Typography variant="caption" color="text.secondary">
                            關鍵字: {card.keywords.join(', ')}
                          </Typography>
                        </Box>
                      )}
                    </Box>
                  </Zoom>
                )}
              </Box>
            );
          })
        )}
      </Box>

      {/* 使用提示 */}
      {!disabled && cards.length > 0 && (
        <Box sx={{ mt: 1 }}>
          <Typography variant="caption" color="text.secondary" textAlign="center">
            點擊選擇卡牌，雙擊打出卡牌
          </Typography>
        </Box>
      )}
    </Box>
  );
};
import React from 'react';
import { Box, Paper, Typography, Chip } from '@mui/material';
import { Card } from '@/types/game';

interface CardItemProps {
  card: Card;
  onClick?: () => void;
  onDoubleClick?: () => void;
  isSelected?: boolean;
  isDisabled?: boolean;
  showBack?: boolean;
  size?: 'small' | 'medium' | 'large';
  elevation?: number;
}

const CARD_SIZES = {
  small: { width: 80, height: 112 },
  medium: { width: 120, height: 168 },
  large: { width: 160, height: 224 },
};

export const CardItem: React.FC<CardItemProps> = ({
  card,
  onClick,
  onDoubleClick,
  isSelected = false,
  isDisabled = false,
  showBack = false,
  size = 'medium',
  elevation = 2,
}) => {
  const dimensions = CARD_SIZES[size];

  const handleClick = () => {
    if (!isDisabled && onClick) {
      onClick();
    }
  };

  const handleDoubleClick = () => {
    if (!isDisabled && onDoubleClick) {
      onDoubleClick();
    }
  };

  if (showBack) {
    return (
      <Paper
        elevation={elevation}
        sx={{
          width: dimensions.width,
          height: dimensions.height,
          bgcolor: '#1a237e',
          backgroundImage: 'linear-gradient(135deg, #1a237e 0%, #3949ab 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: isDisabled ? 'default' : 'pointer',
          border: isSelected ? '2px solid #ffeb3b' : '2px solid transparent',
          opacity: isDisabled ? 0.6 : 1,
          transition: 'all 0.2s ease-in-out',
          '&:hover': !isDisabled ? {
            transform: 'translateY(-2px)',
            boxShadow: 4,
          } : {},
        }}
        onClick={handleClick}
        onDoubleClick={handleDoubleClick}
      >
        <Typography
          variant="caption"
          color="white"
          sx={{
            fontWeight: 'bold',
            textAlign: 'center',
            fontSize: size === 'small' ? '0.6rem' : size === 'medium' ? '0.7rem' : '0.8rem',
          }}
        >
          UA
        </Typography>
      </Paper>
    );
  }

  return (
    <Paper
      elevation={elevation}
      sx={{
        width: dimensions.width,
        height: dimensions.height,
        bgcolor: 'background.paper',
        display: 'flex',
        flexDirection: 'column',
        cursor: isDisabled ? 'default' : 'pointer',
        border: isSelected ? '2px solid #ffeb3b' : '2px solid transparent',
        opacity: isDisabled ? 0.6 : 1,
        transition: 'all 0.2s ease-in-out',
        overflow: 'hidden',
        '&:hover': !isDisabled ? {
          transform: 'translateY(-2px)',
          boxShadow: 4,
        } : {},
      }}
      onClick={handleClick}
      onDoubleClick={handleDoubleClick}
    >
      {/* 卡牌頭部 - 名稱和費用 */}
      <Box
        sx={{
          bgcolor: getCardTypeColor(card.card_type),
          color: 'white',
          p: size === 'small' ? 0.5 : 1,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          minHeight: size === 'small' ? 20 : 28,
        }}
      >
        <Typography
          variant={size === 'small' ? 'caption' : 'body2'}
          sx={{
            fontWeight: 'bold',
            fontSize: size === 'small' ? '0.6rem' : size === 'medium' ? '0.75rem' : '0.85rem',
            lineHeight: 1,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            maxWidth: '70%',
          }}
        >
          {card.name}
        </Typography>
        <Chip
          label={card.ap_cost}
          size="small"
          sx={{
            bgcolor: 'rgba(255, 255, 255, 0.9)',
            color: 'text.primary',
            fontWeight: 'bold',
            minWidth: size === 'small' ? 16 : 20,
            height: size === 'small' ? 16 : 20,
            fontSize: size === 'small' ? '0.6rem' : '0.7rem',
            '& .MuiChip-label': {
              px: size === 'small' ? 0.5 : 1,
            },
          }}
        />
      </Box>

      {/* 卡牌圖片區域 */}
      <Box
        sx={{
          flexGrow: 1,
          bgcolor: 'white',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
        }}
      >
        {card.image_url ? (
          <img
            src={card.image_url}
            alt={card.name}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
            }}
          />
        ) : (
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{
              textAlign: 'center',
              p: 1,
              fontSize: size === 'small' ? '0.6rem' : '0.7rem',
            }}
          >
            {card.card_type}
          </Typography>
        )}
      </Box>

      {/* 卡牌底部 - BP 和稀有度 */}
      <Box
        sx={{
          bgcolor: 'background.paper',
          p: size === 'small' ? 0.5 : 1,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderTop: '1px solid',
          borderColor: 'divider',
          minHeight: size === 'small' ? 20 : 28,
        }}
      >
        {card.bp !== undefined && card.card_type === 'CHARACTER' && (
          <Chip
            label={`BP ${card.bp}`}
            size="small"
            color="primary"
            sx={{
              fontSize: size === 'small' ? '0.6rem' : '0.7rem',
              height: size === 'small' ? 16 : 20,
            }}
          />
        )}
        <Box sx={{ flex: 1 }} />
        <Typography
          variant="caption"
          sx={{
            color: getRarityColor(card.rarity),
            fontWeight: 'bold',
            fontSize: size === 'small' ? '0.6rem' : '0.7rem',
          }}
        >
          {getRaritySymbol(card.rarity)}
        </Typography>
      </Box>
    </Paper>
  );
};

const getCardTypeColor = (cardType: string) => {
  switch (cardType) {
    case 'CHARACTER':
      return '#2196f3';
    case 'EVENT':
      return '#ff9800';
    case 'FIELD':
      return '#4caf50';
    case 'AP':
      return '#9c27b0';
    default:
      return '#757575';
  }
};

const getRarityColor = (rarity: string) => {
  switch (rarity) {
    case 'COMMON':
      return '#757575';
    case 'UNCOMMON':
      return '#4caf50';
    case 'RARE':
      return '#2196f3';
    case 'SUPER_RARE':
      return '#9c27b0';
    case 'SPECIAL':
      return '#ff9800';
    default:
      return '#757575';
  }
};

const getRaritySymbol = (rarity: string) => {
  switch (rarity) {
    case 'COMMON':
      return '●';
    case 'UNCOMMON':
      return '◆';
    case 'RARE':
      return '★';
    case 'SUPER_RARE':
      return '★★';
    case 'SPECIAL':
      return '✦';
    default:
      return '●';
  }
};
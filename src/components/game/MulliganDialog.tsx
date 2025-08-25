import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  Checkbox,
  FormControlLabel,
  Alert,
} from '@mui/material';
import { Card } from '@/types/game';
import { CardItem } from './CardItem';

interface MulliganDialogProps {
  open: boolean;
  hand: Card[];
  onDecision: (decision: boolean, cardsToMulligan?: string[]) => void;
  isOpponentDeciding?: boolean;
}

export const MulliganDialog: React.FC<MulliganDialogProps> = ({
  open,
  hand,
  onDecision,
  isOpponentDeciding = false,
}) => {
  const [selectedCards, setSelectedCards] = useState<Set<string>>(new Set());
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handleCardToggle = (cardId: string) => {
    const newSelected = new Set(selectedCards);
    if (newSelected.has(cardId)) {
      newSelected.delete(cardId);
    } else {
      newSelected.add(cardId);
    }
    setSelectedCards(newSelected);
  };

  const handleKeepHand = () => {
    onDecision(false);
    setSelectedCards(new Set());
  };

  const handleMulligan = () => {
    if (showAdvanced) {
      onDecision(true, Array.from(selectedCards));
    } else {
      onDecision(true);
    }
    setSelectedCards(new Set());
  };

  const toggleAdvancedMode = () => {
    setShowAdvanced(!showAdvanced);
    setSelectedCards(new Set());
  };

  if (isOpponentDeciding) {
    return (
      <Dialog open={open} maxWidth="sm" fullWidth disableEscapeKeyDown>
        <DialogTitle sx={{ textAlign: 'center' }}>
          調度階段
        </DialogTitle>
        <DialogContent sx={{ textAlign: 'center', py: 4 }}>
          <Typography variant="h6" gutterBottom>
            對手正在進行調度決定...
          </Typography>
          <Typography variant="body2" color="text.secondary">
            請耐心等待對手完成調度選擇
          </Typography>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog
      open={open}
      maxWidth="lg"
      fullWidth
      disableEscapeKeyDown
      PaperProps={{
        sx: { minHeight: '70vh' },
      }}
    >
      <DialogTitle sx={{ textAlign: 'center' }}>
        <Typography variant="h5">調度 (Mulligan)</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          您可以選擇保留當前手牌，或重新抽取 7 張牌
        </Typography>
      </DialogTitle>

      <DialogContent>
        <Alert severity="info" sx={{ mb: 3 }}>
          <Typography variant="body2">
            <strong>調度規則：</strong>
            您可以將起始手牌洗回牌組重新抽取 7 張牌。
            {showAdvanced && ' 進階模式下可以選擇特定卡牌進行調度。'}
          </Typography>
        </Alert>

        {/* 當前手牌展示 */}
        <Box sx={{ mb: 3 }}>
          <Typography variant="h6" gutterBottom>
            當前手牌 ({hand.length} 張)
          </Typography>
          
          <Box
            sx={{
              display: 'flex',
              gap: 1,
              flexWrap: 'wrap',
              justifyContent: 'center',
              p: 2,
              bgcolor: 'background.default',
              borderRadius: 1,
            }}
          >
            {hand.map((card) => (
              <Box
                key={card.id}
                sx={{
                  position: 'relative',
                  cursor: showAdvanced ? 'pointer' : 'default',
                }}
                onClick={() => showAdvanced && handleCardToggle(card.id)}
              >
                <CardItem
                  card={card}
                  size="medium"
                  isSelected={selectedCards.has(card.id)}
                  elevation={selectedCards.has(card.id) ? 4 : 2}
                />
                
                {showAdvanced && (
                  <Checkbox
                    checked={selectedCards.has(card.id)}
                    sx={{
                      position: 'absolute',
                      top: -8,
                      right: -8,
                      bgcolor: 'background.paper',
                      borderRadius: '50%',
                      '& .MuiSvgIcon-root': {
                        fontSize: 20,
                      },
                    }}
                  />
                )}
              </Box>
            ))}
          </Box>
        </Box>

        {/* 進階選項 */}
        <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
          <FormControlLabel
            control={
              <Checkbox
                checked={showAdvanced}
                onChange={() => toggleAdvancedMode()}
              />
            }
            label="進階調度模式（選擇特定卡牌）"
          />
        </Box>

        {showAdvanced && (
          <Box sx={{ textAlign: 'center', mb: 2 }}>
            <Typography variant="body2" color="text.secondary">
              已選擇 {selectedCards.size} 張卡牌進行調度
              {selectedCards.size > 0 && (
                <Box component="span" sx={{ display: 'block', mt: 1 }}>
                  將會重新抽取 {selectedCards.size} 張新卡牌
                </Box>
              )}
            </Typography>
          </Box>
        )}

        {/* 手牌分析 */}
        <Box sx={{ mt: 3, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
          <Typography variant="subtitle2" gutterBottom>
            手牌分析
          </Typography>
          <Box display="flex" gap={4}>
            <Typography variant="body2">
              平均 AP 費用: {(hand.reduce((sum, card) => sum + card.ap_cost, 0) / hand.length).toFixed(1)}
            </Typography>
            <Typography variant="body2">
              角色卡: {hand.filter(card => card.card_type === 'CHARACTER').length} 張
            </Typography>
            <Typography variant="body2">
              事件卡: {hand.filter(card => card.card_type === 'EVENT').length} 張
            </Typography>
            <Typography variant="body2">
              場地卡: {hand.filter(card => card.card_type === 'FIELD').length} 張
            </Typography>
          </Box>
        </Box>
      </DialogContent>

      <DialogActions sx={{ justifyContent: 'space-between', p: 3 }}>
        <Button
          variant="outlined"
          size="large"
          onClick={handleKeepHand}
          sx={{ minWidth: 120 }}
        >
          保留手牌
        </Button>
        
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant="caption" color="text.secondary">
            請在 60 秒內做出決定
          </Typography>
        </Box>
        
        <Button
          variant="contained"
          color="primary"
          size="large"
          onClick={handleMulligan}
          sx={{ minWidth: 120 }}
        >
          {showAdvanced ? 
            (selectedCards.size > 0 ? `調度 ${selectedCards.size} 張` : '調度選中卡牌') : 
            '全部調度'
          }
        </Button>
      </DialogActions>
    </Dialog>
  );
};
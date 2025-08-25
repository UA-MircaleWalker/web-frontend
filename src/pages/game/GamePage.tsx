import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Box, Alert, Dialog, DialogTitle, DialogContent, DialogActions, Button, Typography } from '@mui/material';
import { GameLayout } from '@/components/layout/GameLayout';
import { GameBoard } from '@/components/game/GameBoard';
import { MulliganDialog } from '@/components/game/MulliganDialog';
import { ActionHistory } from '@/components/game/ActionHistory';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { useGameStore } from '@/stores/gameStore';
import { useAuthStore } from '@/stores/authStore';
import { gameWebSocket } from '@/services/websocket';
import { Card } from '@/types/game';

export const GamePage: React.FC = () => {
  const { gameId } = useParams<{ gameId: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const {
    currentGame,
    isLoading,
    error,
    loadGame,
    performAction,
    clearGame,
    selectedCard,
    setSelectedCard,
  } = useGameStore();

  const [showExitDialog, setShowExitDialog] = useState(false);
  const [gameEnded, setGameEnded] = useState<any>(null);
  const [showMulligan, setShowMulligan] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    if (!gameId || !user?.id) return;

    // 載入遊戲狀態
    loadGame(gameId);

    // 連接 WebSocket 並加入遊戲房間
    gameWebSocket.connect();
    gameWebSocket.joinGame(gameId);

    // 監聽遊戲事件
    gameWebSocket.on('gameStateUpdate', handleGameStateUpdate);
    gameWebSocket.on('gameAction', handleGameAction);
    gameWebSocket.on('gameEnded', handleGameEnded);

    return () => {
      gameWebSocket.off('gameStateUpdate', handleGameStateUpdate);
      gameWebSocket.off('gameAction', handleGameAction);
      gameWebSocket.off('gameEnded', handleGameEnded);
      gameWebSocket.leaveGame(gameId);
    };
  }, [gameId, user?.id]);

  const handleGameStateUpdate = (data: any) => {
    console.log('Game state updated:', data);
    // 遊戲狀態會通過 WebSocket 自動更新
    // 這裡可以添加額外的 UI 反饋
  };

  const handleGameAction = (data: any) => {
    console.log('Game action received:', data);
    // 處理對手的動作
    // 可以顯示動作動畫或效果
  };

  const handleGameEnded = (data: any) => {
    console.log('Game ended:', data);
    setGameEnded(data);
  };

  const handleCardClick = (card: Card) => {
    setSelectedCard(selectedCard === card.id ? null : card.id);
  };

  const handleCardDoubleClick = (card: Card) => {
    if (!gameId || !user?.id || !currentGame) return;
    
    // 雙擊打出卡牌到主要區域
    performAction(gameId, {
      type: 'PLAY_CARD',
      player_id: user.id,
      action_data: {
        card_id: card.id,
        position: { zone: 1, slot: 0 }, // 默認位置
      },
    });
  };

  const handlePlayCard = (cardId: string, zone: string, position?: { zone: number; slot: number }) => {
    if (!gameId || !user?.id) return;

    performAction(gameId, {
      type: 'PLAY_CARD',
      player_id: user.id,
      action_data: {
        card_id: cardId,
        zone,
        position,
      },
    });
  };

  // const handlePhaseEnd = () => {
  //   if (!gameId || !user?.id) return;

  //   performAction(gameId, {
  //     type: 'END_PHASE',
  //     player_id: user.id,
  //     action_data: {},
  //   });
  // };

  // const handleTurnEnd = () => {
  //   if (!gameId || !user?.id) return;

  //   performAction(gameId, {
  //     type: 'END_TURN',
  //     player_id: user.id,
  //     action_data: {},
  //   });
  // };

  const handleExitGame = () => {
    setShowExitDialog(true);
  };

  const handleOpenHistory = () => {
    setShowHistory(true);
  };

  const handleMulliganDecision = (decision: boolean, cardsToMulligan?: string[]) => {
    if (!gameId || !user?.id) return;

    performAction(gameId, {
      type: 'MULLIGAN',
      player_id: user.id,
      action_data: {
        decision,
        cards_to_mulligan: cardsToMulligan,
      },
    });

    setShowMulligan(false);
  };

  const confirmExitGame = () => {
    if (gameId && user?.id) {
      performAction(gameId, {
        type: 'SURRENDER',
        player_id: user.id,
        action_data: {},
      });
    }
    clearGame();
    navigate('/');
  };

  const handleGameEndedClose = () => {
    setGameEnded(null);
    clearGame();
    navigate('/');
  };

  if (isLoading) {
    return <LoadingSpinner message="載入遊戲中..." fullPage />;
  }

  if (error) {
    return (
      <Box
        display="flex"
        flexDirection="column"
        alignItems="center"
        justifyContent="center"
        height="100vh"
        gap={2}
      >
        <Alert severity="error">{error}</Alert>
        <Button variant="contained" onClick={() => navigate('/')}>
          返回首頁
        </Button>
      </Box>
    );
  }

  if (!currentGame || !user?.id) {
    return (
      <Box
        display="flex"
        alignItems="center"
        justifyContent="center"
        height="100vh"
      >
        <Typography>找不到遊戲</Typography>
      </Box>
    );
  }

  const currentPlayer = currentGame.players[user.id];
  const opponent = Object.values(currentGame.players).find(p => p.id !== user.id);

  return (
    <>
      <GameLayout
        onExitGame={handleExitGame}
        onOpenHistory={handleOpenHistory}
        gameInfo={{
          gameId: currentGame.id,
          playerName: currentPlayer?.display_name || 'You',
          opponentName: opponent?.display_name || 'Opponent',
          turn: currentGame.current_turn,
          phase: currentGame.phase,
        }}
      >
        <GameBoard
          gameState={currentGame}
          currentPlayerId={user.id}
          onCardClick={handleCardClick}
          onCardDoubleClick={handleCardDoubleClick}
          onPlayCard={handlePlayCard}
        />
      </GameLayout>

      {/* Mulligan 對話框 */}
      <MulliganDialog
        open={showMulligan}
        hand={currentPlayer?.hand || []}
        onDecision={handleMulliganDecision}
        isOpponentDeciding={false}
      />

      {/* 動作歷史 */}
      <ActionHistory
        actions={currentGame.action_history}
        isOpen={showHistory}
        onClose={() => setShowHistory(false)}
        currentPlayerId={user.id}
        playerNames={{
          [user.id]: currentPlayer?.display_name || 'You',
          [opponent?.id || '']: opponent?.display_name || 'Opponent',
        }}
      />

      {/* 退出確認對話框 */}
      <Dialog
        open={showExitDialog}
        onClose={() => setShowExitDialog(false)}
      >
        <DialogTitle>確認退出遊戲</DialogTitle>
        <DialogContent>
          <Typography>
            確定要退出當前遊戲嗎？這將被記錄為投降。
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowExitDialog(false)}>
            取消
          </Button>
          <Button
            onClick={confirmExitGame}
            color="error"
            variant="contained"
          >
            確定退出
          </Button>
        </DialogActions>
      </Dialog>

      {/* 遊戲結束對話框 */}
      <Dialog
        open={Boolean(gameEnded)}
        disableEscapeKeyDown
      >
        <DialogTitle sx={{ textAlign: 'center' }}>
          <Typography variant="h5">
            遊戲結束
          </Typography>
        </DialogTitle>
        <DialogContent sx={{ textAlign: 'center', py: 3 }}>
          <Typography variant="h6" gutterBottom>
            {gameEnded?.winner === user?.id ? '🎉 勝利！' : '😔 失敗'}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            結束原因: {gameEnded?.reason === 'NORMAL_WIN' ? '正常勝利' : '投降'}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ justifyContent: 'center' }}>
          <Button
            variant="contained"
            onClick={handleGameEndedClose}
          >
            返回首頁
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};
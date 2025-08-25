import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  CircularProgress,
  LinearProgress,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import {
  Search,
  Cancel,
  SportsEsports,
  Timer,
  People,
  EmojiEvents,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { gameWebSocket } from '@/services/websocket';

interface QueueStatus {
  isInQueue: boolean;
  position: number;
  estimatedWait: number;
  joinedAt: string;
  mode: 'CASUAL' | 'RANKED';
}

export const MatchmakingPage: React.FC = () => {
  const navigate = useNavigate();
  const [queueStatus, setQueueStatus] = useState<QueueStatus | null>(null);
  const [queueStats, setQueueStats] = useState({
    ranked_queue: 0,
    casual_queue: 0,
    active_matches: 0,
  });
  const [matchFound, setMatchFound] = useState<any>(null);
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // 連接 WebSocket
    gameWebSocket.connect();
    
    // 監聽匹配找到事件
    gameWebSocket.on('matchFound', handleMatchFound);
    gameWebSocket.on('connected', () => {
      setConnecting(false);
      loadQueueStats();
    });
    gameWebSocket.on('error', (data: any) => {
      setError('連接錯誤: ' + (data.error?.message || '未知錯誤'));
      setConnecting(false);
    });

    return () => {
      gameWebSocket.off('matchFound', handleMatchFound);
      if (queueStatus?.isInQueue) {
        leaveQueue();
      }
    };
  }, []);

  const handleMatchFound = (data: any) => {
    setMatchFound(data);
    setQueueStatus(null);
  };

  const loadQueueStats = async () => {
    // TODO: 從 matchmaking API 載入隊列統計
    setQueueStats({
      ranked_queue: Math.floor(Math.random() * 20) + 5,
      casual_queue: Math.floor(Math.random() * 15) + 3,
      active_matches: Math.floor(Math.random() * 30) + 10,
    });
  };

  const joinQueue = async (mode: 'CASUAL' | 'RANKED') => {
    try {
      setError(null);
      setConnecting(true);
      
      // TODO: 調用 matchmaking API 加入隊列
      // await matchmakingAPI.joinQueue({ mode });
      
      setQueueStatus({
        isInQueue: true,
        position: Math.floor(Math.random() * 5) + 1,
        estimatedWait: Math.floor(Math.random() * 60) + 30,
        joinedAt: new Date().toISOString(),
        mode,
      });
      
      setConnecting(false);
    } catch (err: any) {
      setError(err.message || '加入隊列失敗');
      setConnecting(false);
    }
  };

  const leaveQueue = async () => {
    try {
      // TODO: 調用 matchmaking API 離開隊列
      // await matchmakingAPI.leaveQueue();
      setQueueStatus(null);
    } catch (err: any) {
      setError(err.message || '離開隊列失敗');
    }
  };

  const acceptMatch = () => {
    if (matchFound) {
      // TODO: 調用 matchmaking API 接受匹配
      // await matchmakingAPI.acceptMatch(matchFound.match_id);
      navigate(`/game/${matchFound.match_id || 'demo-game'}`);
    }
  };

  const declineMatch = () => {
    // TODO: 調用 matchmaking API 拒絕匹配
    // await matchmakingAPI.declineMatch(matchFound.match_id);
    setMatchFound(null);
    setQueueStatus(null);
  };

  const formatWaitTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    if (minutes > 0) {
      return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    }
    return `${remainingSeconds}秒`;
  };

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      {/* 頁面標題 */}
      <Typography variant="h4" component="h1" gutterBottom textAlign="center">
        匹配對戰
      </Typography>
      
      <Typography variant="body1" color="text.secondary" textAlign="center" sx={{ mb: 4 }}>
        選擇遊戲模式，開始尋找對手
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* 隊列統計 */}
      <Paper sx={{ p: 3, mb: 4 }}>
        <Typography variant="h6" gutterBottom>
          實時統計
        </Typography>
        <Box display="flex" justifyContent="space-around" textAlign="center">
          <Box>
            <Typography variant="h4" color="primary">
              {queueStats.ranked_queue}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              排名隊列
            </Typography>
          </Box>
          <Box>
            <Typography variant="h4" color="secondary">
              {queueStats.casual_queue}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              休閒隊列
            </Typography>
          </Box>
          <Box>
            <Typography variant="h4" color="success.main">
              {queueStats.active_matches}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              進行中對戰
            </Typography>
          </Box>
        </Box>
      </Paper>

      {/* 隊列狀態 */}
      {queueStatus?.isInQueue ? (
        <Paper sx={{ p: 4, textAlign: 'center', mb: 4 }}>
          <CircularProgress size={60} sx={{ mb: 2 }} />
          <Typography variant="h6" gutterBottom>
            尋找對手中...
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            模式: {queueStatus.mode === 'RANKED' ? '排名賽' : '休閒賽'}
          </Typography>
          <Box sx={{ mb: 3 }}>
            <Typography variant="body2" color="text.secondary">
              隊列位置: #{queueStatus.position}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              預估等待: {formatWaitTime(queueStatus.estimatedWait)}
            </Typography>
          </Box>
          <LinearProgress sx={{ mb: 3, height: 6, borderRadius: 3 }} />
          <Button
            variant="outlined"
            color="error"
            startIcon={<Cancel />}
            onClick={leaveQueue}
            disabled={connecting}
          >
            取消匹配
          </Button>
        </Paper>
      ) : (
        /* 模式選擇 */
        <Box display="flex" gap={3} justifyContent="center" sx={{ mb: 4 }}>
          <Card sx={{ minWidth: 250, cursor: 'pointer' }} onClick={() => joinQueue('CASUAL')}>
            <CardContent sx={{ textAlign: 'center', p: 3 }}>
              <SportsEsports sx={{ fontSize: 48, color: 'secondary.main', mb: 2 }} />
              <Typography variant="h6" gutterBottom>
                休閒對戰
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                輕鬆的對戰模式，適合練習和娛樂
              </Typography>
              <Box display="flex" alignItems="center" justifyContent="center" gap={1} sx={{ mb: 2 }}>
                <People fontSize="small" color="disabled" />
                <Typography variant="caption">
                  {queueStats.casual_queue} 人在隊列中
                </Typography>
              </Box>
              <Button
                variant="contained"
                color="secondary"
                startIcon={<Search />}
                disabled={connecting}
                fullWidth
              >
                開始匹配
              </Button>
            </CardContent>
          </Card>

          <Card sx={{ minWidth: 250, cursor: 'pointer' }} onClick={() => joinQueue('RANKED')}>
            <CardContent sx={{ textAlign: 'center', p: 3 }}>
              <EmojiEvents sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
              <Typography variant="h6" gutterBottom>
                排名對戰
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                競技模式，影響您的排名和積分
              </Typography>
              <Box display="flex" alignItems="center" justifyContent="center" gap={1} sx={{ mb: 2 }}>
                <People fontSize="small" color="disabled" />
                <Typography variant="caption">
                  {queueStats.ranked_queue} 人在隊列中
                </Typography>
              </Box>
              <Button
                variant="contained"
                color="primary"
                startIcon={<Search />}
                disabled={connecting}
                fullWidth
              >
                開始匹配
              </Button>
            </CardContent>
          </Card>
        </Box>
      )}

      {/* 匹配找到對話框 */}
      <Dialog
        open={Boolean(matchFound)}
        disableEscapeKeyDown
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ textAlign: 'center' }}>
          <Typography variant="h5" color="success.main">
            找到對手！
          </Typography>
        </DialogTitle>
        <DialogContent sx={{ textAlign: 'center', py: 3 }}>
          <Typography variant="h6" gutterBottom>
            vs {matchFound?.opponent?.display_name || '對手'}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            模式: {matchFound?.game_mode === 'RANKED' ? '排名賽' : '休閒賽'}
          </Typography>
          <Box display="flex" alignItems="center" justifyContent="center" gap={1} sx={{ mb: 2 }}>
            <Timer fontSize="small" />
            <Typography variant="caption">
              請在 30 秒內確認
            </Typography>
          </Box>
          <LinearProgress sx={{ height: 4, borderRadius: 2 }} />
        </DialogContent>
        <DialogActions sx={{ justifyContent: 'center', gap: 2, pb: 3 }}>
          <Button
            variant="outlined"
            color="error"
            onClick={declineMatch}
          >
            拒絕
          </Button>
          <Button
            variant="contained"
            color="success"
            onClick={acceptMatch}
            sx={{ minWidth: 100 }}
          >
            接受
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};
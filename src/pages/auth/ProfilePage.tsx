import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Box,
  Typography,
  Avatar,
  Grid,
  Card,
  CardContent,
  Chip,
  LinearProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Alert,
  Divider,
} from '@mui/material';
import {
  TrendingUp,
  Games,
  EmojiEvents,
  Timeline,
} from '@mui/icons-material';
import { useAuthStore } from '@/stores/authStore';
import { authAPI } from '@/services/api/authAPI';
import { resultsAPI } from '@/services/api/resultsAPI';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { UserProfile, Match } from '@/types/user';

export const ProfilePage: React.FC = () => {
  const { user } = useAuthStore();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [recentMatches, setRecentMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadProfileData();
  }, []);

  const loadProfileData = async () => {
    if (!user?.id) return;

    try {
      setLoading(true);
      setError(null);

      const [profileResponse, statsResponse, historyResponse] = await Promise.allSettled([
        authAPI.getProfile(),
        resultsAPI.getPlayerStats(user.id),
        resultsAPI.getMatchHistory(user.id, { page: 1, limit: 10 }),
      ]);

      if (profileResponse.status === 'fulfilled' && profileResponse.value.success) {
        setProfile(profileResponse.value.data!);
      }

      if (statsResponse.status === 'fulfilled' && statsResponse.value.success) {
        const statsData = statsResponse.value.data!;
        if (profile) {
          setProfile(prev => prev ? { ...prev, stats: statsData.stats } : null);
        }
      }

      if (historyResponse.status === 'fulfilled' && historyResponse.value.success) {
        setRecentMatches(historyResponse.value.data!.matches || []);
      }
    } catch (err: any) {
      setError('載入個人資料失敗');
      console.error('Profile loading error:', err);
    } finally {
      setLoading(false);
    }
  };

  const getResultColor = (result: string) => {
    switch (result) {
      case 'WIN': return 'success';
      case 'LOSS': return 'error';
      case 'DRAW': return 'warning';
      default: return 'default';
    }
  };

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return <LoadingSpinner message="載入個人資料..." fullPage />;
  }

  if (error) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Alert severity="error">{error}</Alert>
      </Container>
    );
  }

  if (!profile) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Alert severity="info">找不到用戶資料</Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Grid container spacing={3}>
        {/* 用戶基本信息 */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 3, textAlign: 'center' }}>
            <Avatar
              sx={{ width: 120, height: 120, mx: 'auto', mb: 2, fontSize: '3rem' }}
            >
              {profile.display_name?.charAt(0) || profile.username?.charAt(0) || '?'}
            </Avatar>
            <Typography variant="h5" gutterBottom>
              {profile.display_name}
            </Typography>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              @{profile.username}
            </Typography>
            <Box sx={{ mt: 2 }}>
              <Typography variant="body2" color="text.secondary">
                等級 {profile.level || 1}
              </Typography>
              <LinearProgress
                variant="determinate"
                value={((profile.experience || 0) % 1000) / 10}
                sx={{ mt: 1, height: 8, borderRadius: 4 }}
              />
              <Typography variant="caption" color="text.secondary">
                {profile.experience || 0} / {Math.ceil((profile.experience || 0) / 1000) * 1000} XP
              </Typography>
            </Box>
          </Paper>
        </Grid>

        {/* 統計數據 */}
        <Grid item xs={12} md={8}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent sx={{ textAlign: 'center' }}>
                  <Games color="primary" sx={{ fontSize: 40, mb: 1 }} />
                  <Typography variant="h4">
                    {profile.stats?.games_played || 0}
                  </Typography>
                  <Typography color="text.secondary">
                    總對戰
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent sx={{ textAlign: 'center' }}>
                  <EmojiEvents color="warning" sx={{ fontSize: 40, mb: 1 }} />
                  <Typography variant="h4">
                    {profile.stats?.games_won || 0}
                  </Typography>
                  <Typography color="text.secondary">
                    勝利
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent sx={{ textAlign: 'center' }}>
                  <TrendingUp color="success" sx={{ fontSize: 40, mb: 1 }} />
                  <Typography variant="h4">
                    {((profile.stats?.win_rate || 0) * 100).toFixed(1)}%
                  </Typography>
                  <Typography color="text.secondary">
                    勝率
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent sx={{ textAlign: 'center' }}>
                  <Timeline color="info" sx={{ fontSize: 40, mb: 1 }} />
                  <Typography variant="h4">
                    {profile.rank || 'N/A'}
                  </Typography>
                  <Typography color="text.secondary">
                    排名
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* 詳細統計 */}
          <Paper sx={{ p: 3, mt: 3 }}>
            <Typography variant="h6" gutterBottom>
              詳細統計
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={6} md={3}>
                <Typography variant="body2" color="text.secondary">
                  當前連勝
                </Typography>
                <Typography variant="h6">
                  {profile.stats?.current_streak || 0}
                </Typography>
              </Grid>
              <Grid item xs={6} md={3}>
                <Typography variant="body2" color="text.secondary">
                  最佳連勝
                </Typography>
                <Typography variant="h6">
                  {profile.stats?.best_streak || 0}
                </Typography>
              </Grid>
              <Grid item xs={6} md={3}>
                <Typography variant="body2" color="text.secondary">
                  平均對戰時間
                </Typography>
                <Typography variant="h6">
                  {profile.stats?.avg_game_time ? formatDuration(profile.stats.avg_game_time) : 'N/A'}
                </Typography>
              </Grid>
              <Grid item xs={6} md={3}>
                <Typography variant="body2" color="text.secondary">
                  排名積分
                </Typography>
                <Typography variant="h6">
                  {profile.stats?.rank_points || 0}
                </Typography>
              </Grid>
            </Grid>
          </Paper>
        </Grid>

        {/* 最近對戰記錄 */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              最近對戰記錄
            </Typography>
            <Divider sx={{ mb: 2 }} />
            {recentMatches.length > 0 ? (
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>對手</TableCell>
                      <TableCell>結果</TableCell>
                      <TableCell>模式</TableCell>
                      <TableCell>時長</TableCell>
                      <TableCell>回合數</TableCell>
                      <TableCell>時間</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {recentMatches.map((match) => (
                      <TableRow key={match.id}>
                        <TableCell>
                          <Box display="flex" alignItems="center">
                            <Avatar sx={{ width: 24, height: 24, mr: 1, fontSize: '0.75rem' }}>
                              {match.opponent.display_name.charAt(0)}
                            </Avatar>
                            {match.opponent.display_name}
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={match.result === 'WIN' ? '勝利' : match.result === 'LOSS' ? '失敗' : '平局'}
                            color={getResultColor(match.result) as any}
                            size="small"
                          />
                        </TableCell>
                        <TableCell>{match.game_mode}</TableCell>
                        <TableCell>{formatDuration(match.duration)}</TableCell>
                        <TableCell>{match.total_turns}</TableCell>
                        <TableCell>
                          <Typography variant="body2" color="text.secondary">
                            {new Date(match.created_at).toLocaleDateString('zh-TW')}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            ) : (
              <Typography color="text.secondary" textAlign="center" sx={{ py: 4 }}>
                還沒有對戰記錄
              </Typography>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};
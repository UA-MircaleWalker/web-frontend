import React from 'react';
import {
  Container,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  Paper,
} from '@mui/material';
import {
  SportsEsports,
  Person,
  EmojiEvents,
  TrendingUp,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const menuItems = [
    {
      title: '開始對戰',
      description: '尋找對手，開始 Union Arena 卡牌對戰',
      icon: <SportsEsports sx={{ fontSize: 40 }} />,
      color: '#1976d2',
      action: () => navigate('/matchmaking'),
    },
    {
      title: '個人檔案',
      description: '查看您的戰績、統計和成就',
      icon: <Person sx={{ fontSize: 40 }} />,
      color: '#388e3c',
      action: () => navigate('/profile'),
    },
    {
      title: '排行榜',
      description: '查看全球玩家排名和競技統計',
      icon: <EmojiEvents sx={{ fontSize: 40 }} />,
      color: '#f57c00',
      action: () => {}, // TODO: 實現排行榜頁面
    },
    {
      title: '數據分析',
      description: '深入了解遊戲趨勢和卡牌統計',
      icon: <TrendingUp sx={{ fontSize: 40 }} />,
      color: '#7b1fa2',
      action: () => {}, // TODO: 實現數據分析頁面
    },
  ];

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      {/* 歡迎區域 */}
      <Paper
        sx={{
          p: 4,
          mb: 4,
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          textAlign: 'center',
        }}
      >
        <Typography variant="h3" component="h1" gutterBottom sx={{ fontWeight: 'bold' }}>
          歡迎來到 Union Arena
        </Typography>
        <Typography variant="h6" sx={{ mb: 3, opacity: 0.9 }}>
          嗨，{user?.display_name || user?.username}！準備好體驗最刺激的卡牌對戰了嗎？
        </Typography>
        <Button
          variant="contained"
          size="large"
          onClick={() => navigate('/matchmaking')}
          sx={{
            bgcolor: 'white',
            color: 'primary.main',
            fontWeight: 'bold',
            px: 4,
            py: 1.5,
            '&:hover': {
              bgcolor: 'grey.100',
            },
          }}
        >
          立即開始對戰
        </Button>
      </Paper>

      {/* 功能菜單 */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {menuItems.map((item, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Card
              sx={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                cursor: 'pointer',
                transition: 'all 0.2s ease-in-out',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: 4,
                },
              }}
              onClick={item.action}
            >
              <CardContent sx={{ flexGrow: 1, textAlign: 'center', p: 3 }}>
                <Box
                  sx={{
                    color: item.color,
                    mb: 2,
                    display: 'flex',
                    justifyContent: 'center',
                  }}
                >
                  {item.icon}
                </Box>
                <Typography variant="h6" component="h2" gutterBottom>
                  {item.title}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {item.description}
                </Typography>
              </CardContent>
              <CardActions sx={{ justifyContent: 'center', pb: 2 }}>
                <Button size="small" sx={{ color: item.color }}>
                  進入
                </Button>
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* 遊戲簡介 */}
      <Paper sx={{ p: 4 }}>
        <Typography variant="h4" component="h2" gutterBottom textAlign="center">
          關於 Union Arena
        </Typography>
        <Grid container spacing={3} sx={{ mt: 2 }}>
          <Grid item xs={12} md={4}>
            <Box textAlign="center">
              <Typography variant="h6" gutterBottom color="primary">
                策略性卡牌遊戲
              </Typography>
              <Typography variant="body2" color="text.secondary">
                運用智慧和策略，構建完美的 50 張卡組，在 Union Arena 的世界中征戰四方。
              </Typography>
            </Box>
          </Grid>
          <Grid item xs={12} md={4}>
            <Box textAlign="center">
              <Typography variant="h6" gutterBottom color="primary">
                實時對戰系統
              </Typography>
              <Typography variant="body2" color="text.secondary">
                與全球玩家即時對戰，體驗流暢的實時遊戲體驗和精彩的戰術博弈。
              </Typography>
            </Box>
          </Grid>
          <Grid item xs={12} md={4}>
            <Box textAlign="center">
              <Typography variant="h6" gutterBottom color="primary">
                豐富的角色世界
              </Typography>
              <Typography variant="body2" color="text.secondary">
                收集來自不同作品的角色卡牌，發現獨特的技能組合和戰術可能性。
              </Typography>
            </Box>
          </Grid>
        </Grid>
      </Paper>
    </Container>
  );
};
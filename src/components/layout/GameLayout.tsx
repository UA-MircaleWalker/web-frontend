import React from 'react';
import { Box, Paper, Typography, IconButton, Drawer } from '@mui/material';
import { Menu, History, ExitToApp } from '@mui/icons-material';
import { ThemeProvider } from '@mui/material/styles';
import { gameTheme } from '@/theme';

interface GameLayoutProps {
  children: React.ReactNode;
  onOpenHistory?: () => void;
  onExitGame?: () => void;
  gameInfo?: {
    gameId: string;
    playerName: string;
    opponentName: string;
    turn: number;
    phase: string;
  };
}

export const GameLayout: React.FC<GameLayoutProps> = ({
  children,
  onOpenHistory,
  onExitGame,
  gameInfo,
}) => {
  const [menuOpen, setMenuOpen] = React.useState(false);

  return (
    <ThemeProvider theme={gameTheme}>
      <Box
        sx={{
          width: '100vw',
          height: '100vh',
          bgcolor: 'background.default',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* 遊戲頂部工具欄 */}
        <Paper
          elevation={2}
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 64,
            zIndex: 1000,
            bgcolor: 'background.paper',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            px: 2,
          }}
        >
          <Box display="flex" alignItems="center">
            <IconButton
              color="inherit"
              onClick={() => setMenuOpen(true)}
              sx={{ mr: 2 }}
            >
              <Menu />
            </IconButton>
            <Typography variant="h6" color="text.primary">
              Union Arena
            </Typography>
            {gameInfo && (
              <Typography variant="body2" color="text.secondary" sx={{ ml: 3 }}>
                遊戲 ID: {gameInfo.gameId.slice(-8)}
              </Typography>
            )}
          </Box>

          <Box display="flex" alignItems="center">
            {gameInfo && (
              <Box sx={{ mx: 3, textAlign: 'center' }}>
                <Typography variant="body1" color="text.primary">
                  回合 {gameInfo.turn} - {gameInfo.phase}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {gameInfo.playerName} vs {gameInfo.opponentName}
                </Typography>
              </Box>
            )}
            
            <IconButton
              color="inherit"
              onClick={onOpenHistory}
              sx={{ mr: 1 }}
            >
              <History />
            </IconButton>
            <IconButton
              color="inherit"
              onClick={onExitGame}
              sx={{ mr: 1 }}
            >
              <ExitToApp />
            </IconButton>
          </Box>
        </Paper>

        {/* 遊戲主要內容區域 */}
        <Box
          sx={{
            position: 'absolute',
            top: 64,
            left: 0,
            right: 0,
            bottom: 0,
            overflow: 'hidden',
          }}
        >
          {children}
        </Box>

        {/* 側邊菜單 */}
        <Drawer
          anchor="left"
          open={menuOpen}
          onClose={() => setMenuOpen(false)}
          PaperProps={{
            sx: {
              width: 280,
              bgcolor: 'background.paper',
            },
          }}
        >
          <Box sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              遊戲選項
            </Typography>
            {/* 遊戲選項可以在這裡添加 */}
          </Box>
        </Drawer>
      </Box>
    </ThemeProvider>
  );
};
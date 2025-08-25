import React, { useState, useEffect } from 'react';
import {
  Container,
  Paper,
  Box,
  TextField,
  Button,
  Typography,
  Alert,
  Link,
} from '@mui/material';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login, isAuthenticated, isLoading, error, clearError } = useAuthStore();
  
  const [formData, setFormData] = useState({
    identifier: '',
    password: '',
  });

  const [formErrors, setFormErrors] = useState({
    identifier: '',
    password: '',
  });

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/');
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    // Clear error when component mounts
    clearError();
  }, [clearError]);

  const validateForm = () => {
    const errors = {
      identifier: '',
      password: '',
    };

    if (!formData.identifier) {
      errors.identifier = '請輸入用戶名或電子郵件';
    } else if (formData.identifier.length < 3) {
      errors.identifier = '用戶名或電子郵件至少需要 3 個字符';
    }

    if (!formData.password) {
      errors.password = '請輸入密碼';
    } else if (formData.password.length < 6) {
      errors.password = '密碼至少需要 6 個字符';
    }

    setFormErrors(errors);
    return Object.values(errors).every(error => !error);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    const success = await login(formData.identifier, formData.password);
    if (success) {
      navigate('/');
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear field error when user starts typing
    if (formErrors[name as keyof typeof formErrors]) {
      setFormErrors(prev => ({ ...prev, [name]: '' }));
    }
    
    // Clear global error when user modifies form
    if (error) {
      clearError();
    }
  };

  if (isLoading) {
    return <LoadingSpinner message="登錄中..." fullPage />;
  }

  return (
    <Container maxWidth="sm" sx={{ mt: 8 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Box textAlign="center" mb={3}>
          <Typography variant="h4" component="h1" gutterBottom>
            Union Arena
          </Typography>
          <Typography variant="h6" color="text.secondary">
            登錄您的帳戶
          </Typography>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        <Box component="form" onSubmit={handleSubmit}>
          <TextField
            fullWidth
            label="用戶名或電子郵件"
            name="identifier"
            value={formData.identifier}
            onChange={handleChange}
            error={!!formErrors.identifier}
            helperText={formErrors.identifier}
            margin="normal"
            autoComplete="username"
            autoFocus
          />

          <TextField
            fullWidth
            label="密碼"
            name="password"
            type="password"
            value={formData.password}
            onChange={handleChange}
            error={!!formErrors.password}
            helperText={formErrors.password}
            margin="normal"
            autoComplete="current-password"
          />

          <Button
            type="submit"
            fullWidth
            variant="contained"
            sx={{ mt: 3, mb: 2 }}
            size="large"
          >
            登錄
          </Button>
        </Box>

        <Box textAlign="center">
          <Typography variant="body2">
            還沒有帳戶？{' '}
            <Link component={RouterLink} to="/register" underline="hover">
              立即註冊
            </Link>
          </Typography>
        </Box>
      </Paper>
    </Container>
  );
};
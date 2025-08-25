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

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { register, isAuthenticated, isLoading, error, clearError } = useAuthStore();
  
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    displayName: '',
  });

  const [formErrors, setFormErrors] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    displayName: '',
  });

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/');
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    clearError();
  }, [clearError]);

  const validateForm = () => {
    const errors = {
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
      displayName: '',
    };

    if (!formData.username) {
      errors.username = '請輸入用戶名';
    } else if (formData.username.length < 3) {
      errors.username = '用戶名至少需要 3 個字符';
    } else if (!/^[a-zA-Z0-9_]+$/.test(formData.username)) {
      errors.username = '用戶名只能包含字母、數字和下劃線';
    }

    if (!formData.email) {
      errors.email = '請輸入電子郵件';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = '請輸入有效的電子郵件格式';
    }

    if (!formData.password) {
      errors.password = '請輸入密碼';
    } else if (formData.password.length < 6) {
      errors.password = '密碼至少需要 6 個字符';
    }

    if (!formData.confirmPassword) {
      errors.confirmPassword = '請確認密碼';
    } else if (formData.password !== formData.confirmPassword) {
      errors.confirmPassword = '密碼不匹配';
    }

    if (!formData.displayName) {
      errors.displayName = '請輸入顯示名稱';
    } else if (formData.displayName.length < 2) {
      errors.displayName = '顯示名稱至少需要 2 個字符';
    }

    setFormErrors(errors);
    return Object.values(errors).every(error => !error);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    const success = await register(
      formData.username,
      formData.email,
      formData.password,
      formData.displayName
    );
    
    if (success) {
      navigate('/');
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    if (formErrors[name as keyof typeof formErrors]) {
      setFormErrors(prev => ({ ...prev, [name]: '' }));
    }
    
    if (error) {
      clearError();
    }
  };

  if (isLoading) {
    return <LoadingSpinner message="註冊中..." fullPage />;
  }

  return (
    <Container maxWidth="sm" sx={{ mt: 8 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Box textAlign="center" mb={3}>
          <Typography variant="h4" component="h1" gutterBottom>
            Union Arena
          </Typography>
          <Typography variant="h6" color="text.secondary">
            創建新帳戶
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
            label="用戶名"
            name="username"
            value={formData.username}
            onChange={handleChange}
            error={!!formErrors.username}
            helperText={formErrors.username}
            margin="normal"
            autoComplete="username"
            autoFocus
          />

          <TextField
            fullWidth
            label="電子郵件"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            error={!!formErrors.email}
            helperText={formErrors.email}
            margin="normal"
            autoComplete="email"
          />

          <TextField
            fullWidth
            label="顯示名稱"
            name="displayName"
            value={formData.displayName}
            onChange={handleChange}
            error={!!formErrors.displayName}
            helperText={formErrors.displayName}
            margin="normal"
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
            autoComplete="new-password"
          />

          <TextField
            fullWidth
            label="確認密碼"
            name="confirmPassword"
            type="password"
            value={formData.confirmPassword}
            onChange={handleChange}
            error={!!formErrors.confirmPassword}
            helperText={formErrors.confirmPassword}
            margin="normal"
            autoComplete="new-password"
          />

          <Button
            type="submit"
            fullWidth
            variant="contained"
            sx={{ mt: 3, mb: 2 }}
            size="large"
          >
            註冊
          </Button>
        </Box>

        <Box textAlign="center">
          <Typography variant="body2">
            已經有帳戶？{' '}
            <Link component={RouterLink} to="/login" underline="hover">
              立即登錄
            </Link>
          </Typography>
        </Box>
      </Paper>
    </Container>
  );
};
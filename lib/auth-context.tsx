import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { authService, User } from './auth';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  adminLogin: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (email: string, password: string, name: string, phone: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  demoLogin: () => Promise<{ success: boolean; error?: string }>;
  updateUserProfile: (updates: Partial<User>) => Promise<{ success: boolean; error?: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const USER_STORAGE_KEY = '@fastcine_user';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      // Verificar se há usuário salvo no AsyncStorage
      const savedUser = await AsyncStorage.getItem(USER_STORAGE_KEY);
      
      if (savedUser) {
        const userData = JSON.parse(savedUser);
        setUser(userData);
      }
    } catch (error) {
      console.error('Erro ao verificar status de autenticação:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const saveUser = async (userData: User) => {
    try {
      await AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(userData));
      setUser(userData);
    } catch (error) {
      console.error('Erro ao salvar usuário:', error);
    }
  };

  const login = async (email: string, password: string) => {
    try {
      const { user: userData, error } = await authService.signIn(email, password);
      
      if (error) {
        return { success: false, error };
      }

      if (userData) {
        await saveUser(userData);
        return { success: true };
      }

      return { success: false, error: 'Erro ao fazer login' };
    } catch (error) {
      console.error('Erro no login:', error);
      return { success: false, error: 'Erro interno do servidor' };
    }
  };

  const adminLogin = async (email: string, password: string) => {
    try {
      const { user: userData, error } = await authService.adminLogin(email, password);
      
      if (error) {
        return { success: false, error };
      }

      if (userData) {
        await saveUser(userData);
        return { success: true };
      }

      return { success: false, error: 'Erro ao fazer login de administrador' };
    } catch (error) {
      console.error('Erro no login de admin:', error);
      return { success: false, error: 'Erro interno do servidor' };
    }
  };

  const register = async (email: string, password: string, name: string, phone: string) => {
    try {
      const { user: userData, error } = await authService.signUp(email, password, { name, phone });
      
      if (error) {
        return { success: false, error };
      }

      if (userData) {
        await saveUser(userData);
        return { success: true };
      }

      return { success: false, error: 'Erro ao criar conta' };
    } catch (error) {
      console.error('Erro no registro:', error);
      return { success: false, error: 'Erro interno do servidor' };
    }
  };

  const logout = async () => {
    try {
      await AsyncStorage.removeItem(USER_STORAGE_KEY);
      setUser(null);
    } catch (error) {
      console.error('Erro ao fazer logout:', error);
    }
  };

  const demoLogin = async () => {
    try {
      const { user: userData, error } = await authService.demoLogin();
      
      if (error) {
        return { success: false, error };
      }

      if (userData) {
        await saveUser(userData);
        return { success: true };
      }

      return { success: false, error: 'Erro no login de demonstração' };
    } catch (error) {
      console.error('Erro no login demo:', error);
      return { success: false, error: 'Erro interno do servidor' };
    }
  };

  const updateUserProfile = async (updates: Partial<User>) => {
    try {
      if (!user) {
        return { success: false, error: 'Nenhum usuário logado' };
      }

      const { user: updatedUser, error } = await authService.updateProfile(user.id, updates);
      
      if (error) {
        return { success: false, error };
      }

      if (updatedUser) {
        await saveUser(updatedUser);
        return { success: true };
      }

      return { success: false, error: 'Erro ao atualizar perfil' };
    } catch (error) {
      console.error('Erro ao atualizar perfil:', error);
      return { success: false, error: 'Erro interno do servidor' };
    }
  };

  const value = {
    user,
    isLoading,
    login,
    adminLogin,
    register,
    logout,
    demoLogin,
    updateUserProfile,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider');
  }
  return context;
}

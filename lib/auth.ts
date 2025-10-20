import CryptoJS from 'crypto-js';
import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  Timestamp,
  updateDoc,
  where
} from 'firebase/firestore';
import { db } from './firebase';

// Interface do usuário
export interface User {
  id: string;
  email: string;
  name: string;
  phone: string;
  role: 'user' | 'admin' | 'super' | 'auxiliar';
  created_at: string;
  updated_at?: string;
}

export interface AuthResponse {
  user: User | null;
  error: string | null;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  name: string;
  phone: string;
}

// Função para fazer hash da senha
const hashPassword = (password: string): string => {
  return CryptoJS.SHA256(password).toString();
};

// Função para verificar senha
const verifyPassword = (password: string, hashedPassword: string): boolean => {
  const hash = hashPassword(password);
  return hash === hashedPassword;
};

export const authService = {
  // Login de demonstração (sem necessidade de conta)
  async demoLogin(): Promise<AuthResponse> {
    const demoUser: User = {
      id: 'demo-user-123',
      email: 'usuario@demo.com',
      name: 'Usuário Demonstração',
      phone: '(11) 99999-9999',
      role: 'user',
      created_at: new Date().toISOString(),
    };
    
    return { user: demoUser, error: null };
  },

  // Login de usuário
  async signIn(email: string, password: string): Promise<AuthResponse> {
    try {
      // Buscar usuário no Firestore
      const usersRef = collection(db, 'usuarios');
      const q = query(usersRef, where('email', '==', email.toLowerCase()));
      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        return { user: null, error: 'Email ou senha incorretos' };
      }

      // Pegar o primeiro documento encontrado
      const userDoc = querySnapshot.docs[0];
      const userData = userDoc.data();

      // Verificar senha
      if (!verifyPassword(password, userData.password)) {
        return { user: null, error: 'Email ou senha incorretos' };
      }

      // Retornar usuário sem a senha
      const user: User = {
        id: userDoc.id,
        email: userData.email,
        name: userData.name,
        phone: userData.phone,
        role: userData.role || 'user',
        created_at: userData.created_at,
        updated_at: userData.updated_at,
      };

      return { user, error: null };
    } catch (error) {
      console.error('Erro ao fazer login:', error);
      return { user: null, error: 'Erro interno do servidor' };
    }
  },

  // Registro de novo usuário
  async signUp(email: string, password: string, metadata: { name: string; phone: string }): Promise<AuthResponse> {
    try {
      // Verificar se o email já existe
      const usersRef = collection(db, 'usuarios');
      const q = query(usersRef, where('email', '==', email.toLowerCase()));
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        return { user: null, error: 'Este email já está em uso' };
      }

      // Hash da senha
      const hashedPassword = hashPassword(password);

      // Criar novo usuário
      const newUserData = {
        email: email.toLowerCase(),
        password: hashedPassword,
        name: metadata.name,
        phone: metadata.phone,
        role: 'user' as const, // Todos os novos usuários são 'user' por padrão
        created_at: Timestamp.now().toDate().toISOString(),
        updated_at: Timestamp.now().toDate().toISOString(),
      };

      const docRef = await addDoc(usersRef, newUserData);

      // Retornar usuário criado sem a senha
      const user: User = {
        id: docRef.id,
        email: newUserData.email,
        name: newUserData.name,
        phone: newUserData.phone,
        role: newUserData.role,
        created_at: newUserData.created_at,
        updated_at: newUserData.updated_at,
      };

      return { user, error: null };
    } catch (error) {
      console.error('Erro ao criar conta:', error);
      return { user: null, error: 'Erro interno do servidor' };
    }
  },

  // Login de admin (verifica role)
  async adminLogin(email: string, password: string): Promise<AuthResponse> {
    try {
      const result = await this.signIn(email, password);

      if (!result.user) {
        return result;
      }

      // Verificar se o usuário tem permissão de admin ou super
      if (result.user.role !== 'admin' && result.user.role !== 'super') {
        return { user: null, error: 'Você não tem permissão de administrador' };
      }

      return result;
    } catch (error) {
      console.error('Erro ao fazer login de admin:', error);
      return { user: null, error: 'Erro interno do servidor' };
    }
  },

  // Buscar usuário por ID
  async getUserById(userId: string): Promise<AuthResponse> {
    try {
      const userDoc = await getDoc(doc(db, 'usuarios', userId));

      if (!userDoc.exists()) {
        return { user: null, error: 'Usuário não encontrado' };
      }

      const userData = userDoc.data();
      const user: User = {
        id: userDoc.id,
        email: userData.email,
        name: userData.name,
        phone: userData.phone,
        role: userData.role || 'user',
        created_at: userData.created_at,
        updated_at: userData.updated_at,
      };

      return { user, error: null };
    } catch (error) {
      console.error('Erro ao buscar usuário:', error);
      return { user: null, error: 'Erro interno do servidor' };
    }
  },

  // Atualizar perfil do usuário
  async updateProfile(userId: string, updates: Partial<User>): Promise<AuthResponse> {
    try {
      const userRef = doc(db, 'usuarios', userId);
      
      // Remove campos que não devem ser atualizados diretamente
      const { id, created_at, ...allowedUpdates } = updates;
      
      await updateDoc(userRef, {
        ...allowedUpdates,
        updated_at: Timestamp.now().toDate().toISOString(),
      });

      // Buscar usuário atualizado
      const updatedUser = await this.getUserById(userId);
      return updatedUser;
    } catch (error) {
      console.error('Erro ao atualizar perfil:', error);
      return { user: null, error: 'Erro interno do servidor' };
    }
  },

  // Atualizar senha do usuário
  async updatePassword(userId: string, currentPassword: string, newPassword: string): Promise<{ success: boolean; error: string | null }> {
    try {
      const userDoc = await getDoc(doc(db, 'usuarios', userId));

      if (!userDoc.exists()) {
        return { success: false, error: 'Usuário não encontrado' };
      }

      const userData = userDoc.data();

      // Verificar senha atual
      if (!verifyPassword(currentPassword, userData.password)) {
        return { success: false, error: 'Senha atual incorreta' };
      }

      // Atualizar com nova senha
      const hashedNewPassword = hashPassword(newPassword);
      await updateDoc(doc(db, 'usuarios', userId), {
        password: hashedNewPassword,
        updated_at: Timestamp.now().toDate().toISOString(),
      });

      return { success: true, error: null };
    } catch (error) {
      console.error('Erro ao atualizar senha:', error);
      return { success: false, error: 'Erro interno do servidor' };
    }
  },

  // Promover usuário para admin (apenas super pode fazer isso)
  async promoteToAdmin(superUserId: string, targetUserId: string, newRole: 'user' | 'admin' | 'super' | 'auxiliar'): Promise<{ success: boolean; error: string | null }> {
    try {
      // Verificar se quem está promovendo é super
      const superUser = await this.getUserById(superUserId);
      if (!superUser.user || superUser.user.role !== 'super') {
        return { success: false, error: 'Apenas super usuários podem alterar roles' };
      }

      // Atualizar role do usuário alvo
      await updateDoc(doc(db, 'usuarios', targetUserId), {
        role: newRole,
        updated_at: Timestamp.now().toDate().toISOString(),
      });

      return { success: true, error: null };
    } catch (error) {
      console.error('Erro ao promover usuário:', error);
      return { success: false, error: 'Erro interno do servidor' };
    }
  },

  // Métodos de compatibilidade com o código antigo
  async login(data: LoginData): Promise<AuthResponse> {
    return this.signIn(data.email, data.password);
  },

  async register(data: RegisterData): Promise<AuthResponse> {
    return this.signUp(data.email, data.password, { name: data.name, phone: data.phone });
  },

  async logout(): Promise<{ error: string | null }> {
    // Não há necessidade de fazer logout no Firebase Auth, apenas limpar estado local
    return { error: null };
  },

  async getCurrentUser(): Promise<AuthResponse> {
    try {
      // Importar AsyncStorage dinamicamente para evitar problemas de importação
      const AsyncStorage = require('@react-native-async-storage/async-storage').default;
      const USER_STORAGE_KEY = '@fastcine_user';
      
      const savedUser = await AsyncStorage.getItem(USER_STORAGE_KEY);
      
      if (!savedUser) {
        return { user: null, error: 'Nenhum usuário autenticado' };
      }

      const userData = JSON.parse(savedUser);
      
      // Validar se o usuário ainda existe no Firestore
      const userDoc = await getDoc(doc(db, 'usuarios', userData.id));
      
      if (!userDoc.exists()) {
        // Usuário foi deletado do banco, limpar storage
        await AsyncStorage.removeItem(USER_STORAGE_KEY);
        return { user: null, error: 'Usuário não encontrado no banco de dados' };
      }

      return { user: userData, error: null };
    } catch (error) {
      console.error('Erro ao obter usuário atual:', error);
      return { user: null, error: 'Erro ao obter usuário atual' };
    }
  },
};

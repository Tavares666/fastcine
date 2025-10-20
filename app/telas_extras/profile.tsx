import { Ionicons } from '@expo/vector-icons';
import { LinearGradient as ExpoLinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Alert,
  Dimensions,
  ScrollView,
  StatusBar,
  StyleSheet,
  Switch,
  TouchableOpacity,
  View
} from 'react-native';

import { ThemedText } from '@/components/ThemedText';
import { useAuth } from '@/lib/auth-context';

const { width } = Dimensions.get('window');

interface ProfileStats {
  totalTickets: number;
  totalSpent: number;
  favoriteGenre: string;
  memberSince: string;
}

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [darkModeEnabled, setDarkModeEnabled] = useState(false);
  const [autoCheckInEnabled, setAutoCheckInEnabled] = useState(false);

  // Estatísticas do usuário (simuladas)
  const [stats] = useState<ProfileStats>({
    totalTickets: 12,
    totalSpent: 360.0,
    favoriteGenre: 'Ação',
    memberSince: '2024'
  });

  const isAdmin = user?.role === 'admin';

  const handleEditProfile = () => {
    Alert.alert(
      '✏️ Editar Perfil',
      'Funcionalidade em desenvolvimento',
      [{ text: 'OK' }]
    );
  };

  const handleChangePassword = () => {
    Alert.alert(
      '🔒 Alterar Senha',
      'Deseja alterar sua senha?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Continuar', onPress: () => {
          Alert.alert('Sucesso', 'Email de recuperação enviado!');
        }}
      ]
    );
  };

  const handleManagePayment = () => {
    Alert.alert(
      '💳 Formas de Pagamento',
      'Gerencie seus cartões e métodos de pagamento',
      [{ text: 'OK' }]
    );
  };

  const handleViewHistory = () => {
    router.push('/telas_extras/history');
  };

  const handleAdminPanel = () => {
    router.push('/telas_extras/admin');
  };

  const handleHelp = () => {
    Alert.alert(
      '❓ Ajuda',
      'Central de Ajuda\n\nEmail: suporte@fastcine.com\nTelefone: (66) 3535-1234\nHorário: 8h às 22h',
      [{ text: 'OK' }]
    );
  };

  const handlePrivacy = () => {
    router.push('/onboarding/terms');
  };

  const handlePermissions = () => {
    router.push('/onboarding/permissions');
  };

  const handlePreferences = () => {
    router.push('/onboarding/preferences');
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      '⚠️ Excluir Conta',
      'Tem certeza que deseja excluir sua conta? Esta ação é irreversível.',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Excluir', 
          style: 'destructive',
          onPress: () => {
            Alert.alert('Conta excluída', 'Sua conta foi excluída com sucesso.');
            logout();
            router.replace('/auth/login');
          }
        }
      ]
    );
  };

  const handleLogout = async () => {
    Alert.alert(
      '👋 Sair da Conta',
      'Tem certeza que deseja sair?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Sair', 
          style: 'destructive',
          onPress: async () => {
            await logout();
            router.replace('/auth/login');
          }
        }
      ]
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#020035" />
      
      {/* Header com gradiente */}
      <ExpoLinearGradient
        colors={['#020035', '#030047', '#040059']}
        style={styles.headerGradient}
      >
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <ThemedText style={styles.headerTitle}>
            {isAdmin ? '👑 Perfil Admin' : '👤 Meu Perfil'}
          </ThemedText>
          <TouchableOpacity 
            style={styles.editButton}
            onPress={handleEditProfile}
          >
            <Ionicons name="create-outline" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        {/* Informações do usuário */}
        <View style={styles.profileInfo}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <Ionicons name={isAdmin ? "shield" : "person"} size={40} color="#FFFFFF" />
            </View>
            {isAdmin && (
              <View style={styles.adminBadge}>
                <Ionicons name="star" size={12} color="#FFD700" />
              </View>
            )}
          </View>
          <ThemedText style={styles.userName}>{user?.name || 'Usuário'}</ThemedText>
          <ThemedText style={styles.userEmail}>{user?.email || 'usuario@email.com'}</ThemedText>
          {isAdmin && (
            <View style={styles.adminTag}>
              <ThemedText style={styles.adminTagText}>ADMINISTRADOR</ThemedText>
            </View>
          )}
        </View>
      </ExpoLinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Estatísticas (apenas para usuários) */}
        {!isAdmin && (
          <View style={styles.statsContainer}>
            <View style={styles.statCard}>
              <Ionicons name="ticket" size={24} color="#FF6B35" />
              <ThemedText style={styles.statValue}>{stats.totalTickets}</ThemedText>
              <ThemedText style={styles.statLabel}>Ingressos</ThemedText>
            </View>
            <View style={styles.statCard}>
              <Ionicons name="cash" size={24} color="#4CAF50" />
              <ThemedText style={styles.statValue}>R$ {stats.totalSpent.toFixed(2)}</ThemedText>
              <ThemedText style={styles.statLabel}>Gastos</ThemedText>
            </View>
            <View style={styles.statCard}>
              <Ionicons name="heart" size={24} color="#E91E63" />
              <ThemedText style={styles.statValue}>{stats.favoriteGenre}</ThemedText>
              <ThemedText style={styles.statLabel}>Gênero Favorito</ThemedText>
            </View>
          </View>
        )}

        {/* Seção de Conta */}
        <View style={styles.section}>
          <ThemedText style={styles.sectionTitle}>👤 Conta</ThemedText>
          
          <TouchableOpacity style={styles.menuItem} onPress={handleEditProfile}>
            <View style={styles.menuItemLeft}>
              <Ionicons name="person-outline" size={20} color="#FF6B35" />
              <ThemedText style={styles.menuItemText}>Editar Perfil</ThemedText>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#666" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem} onPress={handleChangePassword}>
            <View style={styles.menuItemLeft}>
              <Ionicons name="lock-closed-outline" size={20} color="#FF6B35" />
              <ThemedText style={styles.menuItemText}>Alterar Senha</ThemedText>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#666" />
          </TouchableOpacity>

          {!isAdmin && (
            <TouchableOpacity style={styles.menuItem} onPress={handleManagePayment}>
              <View style={styles.menuItemLeft}>
                <Ionicons name="card-outline" size={20} color="#FF6B35" />
                <ThemedText style={styles.menuItemText}>Formas de Pagamento</ThemedText>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#666" />
            </TouchableOpacity>
          )}
        </View>

        {/* Seção de Preferências */}
        <View style={styles.section}>
          <ThemedText style={styles.sectionTitle}>⚙️ Preferências</ThemedText>
          
          <View style={styles.menuItem}>
            <View style={styles.menuItemLeft}>
              <Ionicons name="notifications-outline" size={20} color="#FF6B35" />
              <ThemedText style={styles.menuItemText}>Notificações</ThemedText>
            </View>
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
              trackColor={{ false: '#767577', true: '#FF6B35' }}
              thumbColor={notificationsEnabled ? '#FFFFFF' : '#f4f3f4'}
            />
          </View>

          <View style={styles.menuItem}>
            <View style={styles.menuItemLeft}>
              <Ionicons name="moon-outline" size={20} color="#FF6B35" />
              <ThemedText style={styles.menuItemText}>Modo Escuro</ThemedText>
            </View>
            <Switch
              value={darkModeEnabled}
              onValueChange={setDarkModeEnabled}
              trackColor={{ false: '#767577', true: '#FF6B35' }}
              thumbColor={darkModeEnabled ? '#FFFFFF' : '#f4f3f4'}
            />
          </View>

          {!isAdmin && (
            <View style={styles.menuItem}>
              <View style={styles.menuItemLeft}>
                <Ionicons name="qr-code-outline" size={20} color="#FF6B35" />
                <ThemedText style={styles.menuItemText}>Check-in Automático</ThemedText>
              </View>
              <Switch
                value={autoCheckInEnabled}
                onValueChange={setAutoCheckInEnabled}
                trackColor={{ false: '#767577', true: '#FF6B35' }}
                thumbColor={autoCheckInEnabled ? '#FFFFFF' : '#f4f3f4'}
              />
            </View>
          )}
        </View>

        {/* Seção Admin (apenas para administradores) */}
        {isAdmin && (
          <View style={styles.section}>
            <ThemedText style={styles.sectionTitle}>👑 Administrativo</ThemedText>
            
            <TouchableOpacity 
              style={styles.menuItem} 
              onPress={handleAdminPanel}
            >
              <View style={styles.menuItemLeft}>
                <Ionicons name="grid-outline" size={20} color="#FF6B35" />
                <ThemedText style={styles.menuItemText}>Painel Administrativo</ThemedText>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#666" />
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.menuItem}
              onPress={handleViewHistory}
            >
              <View style={styles.menuItemLeft}>
                <Ionicons name="time-outline" size={20} color="#FF6B35" />
                <ThemedText style={styles.menuItemText}>Histórico de Reservas</ThemedText>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#666" />
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuItem}>
              <View style={styles.menuItemLeft}>
                <Ionicons name="people-outline" size={20} color="#FF6B35" />
                <ThemedText style={styles.menuItemText}>Gerenciar Usuários</ThemedText>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#666" />
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuItem}>
              <View style={styles.menuItemLeft}>
                <Ionicons name="analytics-outline" size={20} color="#FF6B35" />
                <ThemedText style={styles.menuItemText}>Relatórios</ThemedText>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#666" />
            </TouchableOpacity>
          </View>
        )}

        {/* Seção de Atividades (apenas para usuários) */}
        {!isAdmin && (
          <View style={styles.section}>
            <ThemedText style={styles.sectionTitle}>📊 Atividades</ThemedText>
            
            <TouchableOpacity style={styles.menuItem} onPress={handleViewHistory}>
              <View style={styles.menuItemLeft}>
                <Ionicons name="time-outline" size={20} color="#FF6B35" />
                <ThemedText style={styles.menuItemText}>Histórico de Compras</ThemedText>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#666" />
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuItem}>
              <View style={styles.menuItemLeft}>
                <Ionicons name="heart-outline" size={20} color="#FF6B35" />
                <ThemedText style={styles.menuItemText}>Filmes Favoritos</ThemedText>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#666" />
            </TouchableOpacity>

            <TouchableOpacity style={styles.menuItem}>
              <View style={styles.menuItemLeft}>
                <Ionicons name="gift-outline" size={20} color="#FF6B35" />
                <ThemedText style={styles.menuItemText}>Programa de Pontos</ThemedText>
              </View>
              <View style={styles.pointsBadge}>
                <ThemedText style={styles.pointsText}>120 pts</ThemedText>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#666" />
            </TouchableOpacity>
          </View>
        )}

        {/* Seção de Suporte */}
        <View style={styles.section}>
          <ThemedText style={styles.sectionTitle}>🆘 Suporte</ThemedText>
          
          <TouchableOpacity style={styles.menuItem} onPress={handleHelp}>
            <View style={styles.menuItemLeft}>
              <Ionicons name="help-circle-outline" size={20} color="#FF6B35" />
              <ThemedText style={styles.menuItemText}>Central de Ajuda</ThemedText>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#666" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem} onPress={handlePrivacy}>
            <View style={styles.menuItemLeft}>
              <Ionicons name="document-text-outline" size={20} color="#FF6B35" />
              <ThemedText style={styles.menuItemText}>Termos e Privacidade</ThemedText>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#666" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem}>
            <View style={styles.menuItemLeft}>
              <Ionicons name="information-circle-outline" size={20} color="#FF6B35" />
              <ThemedText style={styles.menuItemText}>Sobre o App</ThemedText>
            </View>
            <ThemedText style={styles.versionText}>v1.0.0</ThemedText>
          </TouchableOpacity>
        </View>

        {/* Ações Perigosas */}
        <View style={styles.section}>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={20} color="#FFFFFF" />
            <ThemedText style={styles.logoutButtonText}>Sair da Conta</ThemedText>
          </TouchableOpacity>

          <TouchableOpacity style={styles.deleteButton} onPress={handleDeleteAccount}>
            <Ionicons name="trash-outline" size={20} color="#FFFFFF" />
            <ThemedText style={styles.deleteButtonText}>Excluir Conta</ThemedText>
          </TouchableOpacity>
        </View>

        {/* Informações do Membro */}
        <View style={styles.memberInfo}>
          <ThemedText style={styles.memberInfoText}>
            Membro desde {stats.memberSince} • FastCine
          </ThemedText>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  headerGradient: {
    paddingTop: (StatusBar.currentHeight || 0) + 10,
    paddingBottom: 30,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  editButton: {
    padding: 8,
  },
  profileInfo: {
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 15,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  adminBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#020035',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  userName: {
    fontSize: 24,
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginBottom: 5,
  },
  userEmail: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 10,
  },
  adminTag: {
    backgroundColor: '#FFD700',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  adminTagText: {
    fontSize: 10,
    color: '#020035',
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 20,
    paddingVertical: 20,
    backgroundColor: '#F5F5F5',
  },
  statCard: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    fontSize: 18,
    color: '#333',
    fontWeight: 'bold',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  section: {
    paddingHorizontal: 20,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  sectionTitle: {
    fontSize: 16,
    color: '#333',
    fontWeight: 'bold',
    marginBottom: 15,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  menuItemText: {
    fontSize: 16,
    color: '#333',
    marginLeft: 15,
  },
  pointsBadge: {
    backgroundColor: '#FFD700',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 8,
  },
  pointsText: {
    fontSize: 12,
    color: '#020035',
    fontWeight: 'bold',
  },
  versionText: {
    fontSize: 14,
    color: '#999',
    marginRight: 8,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#020035',
    paddingVertical: 16,
    borderRadius: 12,
    marginBottom: 12,
    gap: 10,
  },
  logoutButtonText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#DC2626',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 10,
  },
  deleteButtonText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  memberInfo: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  memberInfoText: {
    fontSize: 12,
    color: '#999',
  },
});

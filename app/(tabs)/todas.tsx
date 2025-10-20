import { Ionicons } from '@expo/vector-icons';
import { LinearGradient as ExpoLinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    Alert,
    Dimensions,
    FlatList,
    StatusBar,
    StyleSheet,
    TouchableOpacity,
    View
} from 'react-native';

import { ThemedText } from '@/components/ThemedText';
import { useAuth } from '@/lib/auth-context';

const { width } = Dimensions.get('window');

interface ScreenItem {
  id: string;
  title: string;
  description: string;
  icon: string;
  route: string;
  category: string;
  requiresAuth?: boolean;
  isAdminOnly?: boolean;
  params?: Record<string, string>;
}

const screens: ScreenItem[] = [
  // === TELAS PRINCIPAIS ===
  {
    id: 'home',
    title: '🏠 Tela Inicial',
    description: 'Catálogo principal de filmes em cartaz com grid responsivo, informações dos filmes e navegação para compra de ingressos.',
    icon: 'home',
    route: '/(tabs)/',
    category: 'Principal'
  },
  {
    id: 'history',
    title: '📚 Histórico',
    description: 'Visualização do histórico de compras e reservas do usuário, com detalhes de ingressos anteriores.',
    icon: 'time',
    route: '/telas_extras/history',
    category: 'Principal',
    requiresAuth: true
  },
  {
    id: 'admin',
    title: '⚙️ Painel Admin',
    description: 'Painel administrativo completo com dashboard, gestão de filmes, reservas e configurações de preços.',
    icon: 'settings',
    route: '/telas_extras/admin',
    category: 'Principal',
    requiresAuth: true,
    isAdminOnly: true
  },
  {
    id: 'profile',
    title: '👤 Perfil do Usuário',
    description: 'Gerenciamento de perfil, estatísticas, preferências, configurações e histórico de atividades do usuário.',
    icon: 'person',
    route: '/telas_extras/profile',
    category: 'Principal',
    requiresAuth: true
  },

  // === AUTENTICAÇÃO ===
  {
    id: 'login',
    title: '🔐 Login',
    description: 'Tela de login com campos de email e senha, opção de lembrar senha e acesso rápido de demonstração.',
    icon: 'log-in',
    route: '/auth/login',
    category: 'Autenticação'
  },
  {
    id: 'register',
    title: '📝 Cadastro',
    description: 'Formulário de cadastro de novos usuários com validação de dados e criação de conta.',
    icon: 'person-add',
    route: '/auth/register',
    category: 'Autenticação'
  },
  // === ONBOARDING ===
  {
    id: 'welcome',
    title: '👋 Boas-vindas',
    description: 'Tela de apresentação do app com slides explicativos sobre as funcionalidades principais.',
    icon: 'hand-left',
    route: '/onboarding/welcome',
    category: 'Onboarding'
  },
  {
    id: 'permissions',
    title: '🔒 Permissões',
    description: 'Solicitação de permissões necessárias para o funcionamento do aplicativo.',
    icon: 'lock-closed',
    route: '/onboarding/permissions',
    category: 'Onboarding'
  },
  {
    id: 'preferences',
    title: '⚙️ Preferências',
    description: 'Configuração inicial de preferências do usuário e personalização do app.',
    icon: 'options',
    route: '/onboarding/preferences',
    category: 'Onboarding'
  },
  {
    id: 'terms',
    title: '📄 Termos',
    description: 'Visualização dos termos de uso e políticas de privacidade do aplicativo.',
    icon: 'document-text',
    route: '/onboarding/terms',
    category: 'Onboarding'
  },

  // === FUNCIONALIDADES ===
  {
    id: 'seats',
    title: '🎫 Seleção de Assentos',
    description: 'Sistema completo de seleção de assentos com layout de cinema, tipos de poltronas e cálculo de preços.',
    icon: 'grid',
    route: '/seats',
    category: 'Funcionalidades',
    requiresAuth: true,
    params: {
      movieId: '1',
      movieTitle: 'Demon Slayer: Castelo Infinito',
      showtime: '18:30',
      price: '20.00',
      moviePoster: 'https://encrypted-tbn1.gstatic.com/images?q=tbn:ANd9GcRnYTEqiEXFd6LJfXdYJRNzXGY7dAHpFMRMiFgcP8ClEHFHLcOH',
      movieDescription: 'Tanjiro e seus amigos enfrentam o mais perigoso dos demônios no castelo infinito.',
      movieClassification: '18',
      movieStatus: 'EM CARTAZ',
      movieDuration: '120',
      movieGenre: 'Ação,Aventura',
      movieDirector: 'Haruo Sotozaki',
      movieCast: 'Natsuki Hanae,Akari Kitō,Yoshitsugu Matsuoka',
      movieRating: '8.5',
      movieYear: '2024'
    }
  },
  {
    id: 'payment',
    title: '💳 Pagamento',
    description: 'Tela de finalização de compra com opções de pagamento, resumo do pedido e confirmação.',
    icon: 'card',
    route: '/payment',
    category: 'Funcionalidades',
    requiresAuth: true,
    params: {
      reservationId: 'demo-reservation-12345',
      amount: '45.80',
      movieTitle: 'Demon Slayer: Castelo Infinito',
      seatNumbers: 'A5,A6,B7,B8'
    }
  },
  {
    id: 'checkin',
    title: '📱 Check-in QR',
    description: 'Sistema de check-in usando QR Code para validação de ingressos na entrada do cinema.',
    icon: 'qr-code',
    route: '/checkin',
    category: 'Funcionalidades',
    requiresAuth: true,
    params: {
      ticketId: 'TKT-2024-001234',
      movieTitle: 'Demon Slayer: Castelo Infinito',
      showtime: '18:30',
      seatNumbers: 'A5,A6',
      purchaseDate: '2024-01-15'
    }
  },
];

const categories = [
  { key: 'Principal', label: '🏠 Principal', color: '#020035' },
  { key: 'Autenticação', label: '🔐 Autenticação', color: '#FF6B35' },
  { key: 'Onboarding', label: '👋 Onboarding', color: '#4CAF50' },
  { key: 'Funcionalidades', label: '🎬 Funcionalidades', color: '#2196F3' },
];

export default function TodasScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const filteredScreens = selectedCategory === 'all' 
    ? screens 
    : screens.filter(screen => screen.category === selectedCategory);

  const handleScreenPress = (screen: ScreenItem) => {
    // Verificar se requer autenticação
    if (screen.requiresAuth && !user) {
      Alert.alert(
        '🔒 Login Necessário',
        'Esta tela requer que você esteja logado. Deseja fazer login?',
        [
          { text: 'Cancelar', style: 'cancel' },
          { text: 'Fazer Login', onPress: () => router.push('/auth/login') }
        ]
      );
      return;
    }

    // Verificar se é apenas para admin
    if (screen.isAdminOnly && user?.email !== 'admin@cinema.com') {
      Alert.alert(
        '👑 Acesso Restrito',
        'Esta tela é apenas para administradores.',
        [{ text: 'OK' }]
      );
      return;
    }

    // Navegar para a tela
    try {
      if (screen.params) {
        // Navegar com parâmetros
        router.push({
          pathname: screen.route as any,
          params: screen.params
        });
      } else if (screen.route.includes('[id]')) {
        // Para rotas dinâmicas, usar um ID de exemplo
        router.push('/filme/1');
      } else {
        router.push(screen.route as any);
      }
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível navegar para esta tela.');
    }
  };

  const renderScreenItem = ({ item }: { item: ScreenItem }) => {
    const isDisabled = (item.requiresAuth && !user) || (item.isAdminOnly && user?.email !== 'admin@cinema.com');
    
    return (
      <TouchableOpacity
        style={[
          styles.screenItem,
          isDisabled && styles.screenItemDisabled
        ]}
        onPress={() => handleScreenPress(item)}
        disabled={isDisabled}
      >
        <View style={styles.screenItemHeader}>
          <View style={[
            styles.iconContainer,
            { backgroundColor: categories.find(c => c.key === item.category)?.color + '20' }
          ]}>
            <Ionicons 
              name={item.icon as any} 
              size={24} 
              color={categories.find(c => c.key === item.category)?.color} 
            />
          </View>
          <View style={styles.screenItemInfo}>
            <ThemedText style={styles.screenTitle}>{item.title}</ThemedText>
            <ThemedText style={styles.screenCategory}>{item.category}</ThemedText>
          </View>
          <View style={styles.screenItemActions}>
            {item.requiresAuth && (
              <Ionicons 
                name="lock-closed" 
                size={16} 
                color={user ? "#4CAF50" : "#FF9800"} 
                style={styles.authIcon}
              />
            )}
            {item.isAdminOnly && (
              <Ionicons 
                name="shield" 
                size={16} 
                color={user?.email === 'admin@cinema.com' ? "#4CAF50" : "#FF9800"} 
                style={styles.authIcon}
              />
            )}
            {item.params && (
              <Ionicons 
                name="code-slash" 
                size={16} 
                color="#2196F3" 
                style={styles.authIcon}
              />
            )}
            <Ionicons name="chevron-forward" size={20} color="#666" />
          </View>
        </View>
        <ThemedText style={styles.screenDescription}>{item.description}</ThemedText>
      </TouchableOpacity>
    );
  };

  const renderCategoryFilter = () => (
    <View style={styles.categoryFilter}>
      <TouchableOpacity
        style={[
          styles.categoryButton,
          selectedCategory === 'all' && styles.categoryButtonActive
        ]}
        onPress={() => setSelectedCategory('all')}
      >
        <ThemedText style={[
          styles.categoryButtonText,
          selectedCategory === 'all' && styles.categoryButtonTextActive
        ]}>
          Todas
        </ThemedText>
      </TouchableOpacity>
      
      {categories.map((category) => (
        <TouchableOpacity
          key={category.key}
          style={[
            styles.categoryButton,
            selectedCategory === category.key && styles.categoryButtonActive
          ]}
          onPress={() => setSelectedCategory(category.key)}
        >
          <ThemedText style={[
            styles.categoryButtonText,
            selectedCategory === category.key && styles.categoryButtonTextActive
          ]}>
            {category.label}
          </ThemedText>
        </TouchableOpacity>
      ))}
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#020035" />
      
      {/* Header com gradiente */}
      <ExpoLinearGradient
        colors={['#020035', '#030047', '#040059']}
        style={styles.headerGradient}
      >
        <View style={styles.header}>
          <View style={styles.headerInfo}>
            <ThemedText style={styles.headerTitle}>🧭 Navegação Completa</ThemedText>
            <ThemedText style={styles.headerSubtitle}>Todas as telas do FastCine</ThemedText>
          </View>
          <View style={styles.headerStats}>
            <ThemedText style={styles.statsText}>
              {filteredScreens.length} telas
            </ThemedText>
            <ThemedText style={styles.statsSubtext}>
              {user ? `Logado como: ${user.name || 'Usuário'}` : 'Não logado'}
            </ThemedText>
            <ThemedText style={styles.legendText}>
              🔒Auth 🛡️Admin 💙Params
            </ThemedText>
          </View>
        </View>
      </ExpoLinearGradient>

      {/* Filtros de categoria */}
      {renderCategoryFilter()}

      {/* Lista de telas */}
      <FlatList
        data={filteredScreens}
        renderItem={renderScreenItem}
        keyExtractor={(item) => item.id}
        style={styles.screensList}
        contentContainerStyle={styles.screensListContent}
        showsVerticalScrollIndicator={false}
      />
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
    paddingBottom: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  headerInfo: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 24,
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    fontWeight: '500',
  },
  headerStats: {
    alignItems: 'flex-end',
  },
  statsText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  statsSubtext: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.7)',
    marginTop: 2,
  },
  legendText: {
    fontSize: 10,
    color: 'rgba(255, 255, 255, 0.6)',
    marginTop: 4,
    textAlign: 'right',
  },
  categoryFilter: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#F5F5F5',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    gap: 8,
  },
  categoryButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  categoryButtonActive: {
    backgroundColor: '#020035',
    borderColor: '#020035',
  },
  categoryButtonText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '600',
  },
  categoryButtonTextActive: {
    color: '#FFFFFF',
  },
  screensList: {
    flex: 1,
  },
  screensListContent: {
    padding: 20,
  },
  screenItem: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  screenItemDisabled: {
    opacity: 0.6,
    backgroundColor: '#F5F5F5',
  },
  screenItemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  screenItemInfo: {
    flex: 1,
  },
  screenTitle: {
    fontSize: 16,
    color: '#333',
    fontWeight: 'bold',
    marginBottom: 2,
  },
  screenCategory: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  screenItemActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  authIcon: {
    marginRight: 4,
  },
  screenDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginTop: 4,
  },
});

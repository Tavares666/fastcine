import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient as ExpoLinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Dimensions, ScrollView, StatusBar, StyleSheet, TouchableOpacity, View } from 'react-native';

import { ThemedText } from '@/components/ThemedText';
import { useAuth } from '@/lib/auth-context';

const { width, height } = Dimensions.get('window');
const POSTER_WIDTH = (width - 60) / 2;

interface Filme {
  id: number;
  titulo: string;
  cartaz: any;
  descricao: string;
  preco: string;
  horarios: string[];
  classificacao: string;
  status: string;
}

interface FilmesPorDia {
  [key: string]: Filme[];
}

// Dados de filmes em cartaz com banners reais
const filmesEmCartaz: Filme[] = [
  {
    id: 1,
    titulo: 'A Casa Mágica da Gabby',
    cartaz: { uri: 'https://tse2.mm.bing.net/th/id/OIP.wnZaF46_CVxz-qrgLQ4jwQHaLH?pid=Api' },
    descricao: 'Uma aventura mágica com Gabby e seus amigos gatos em um mundo de fantasia.',
    preco: 'R$ 18,00',
    horarios: ['14:30', '16:30', '18:30', '20:30'],
    classificacao: 'L',
    status: 'EM CARTAZ'
  },
  {
    id: 2,
    titulo: 'Demon Slayer: Castelo Infinito',
    cartaz: { uri: 'https://tse4.mm.bing.net/th/id/OIP.mZRY0Y3IB9vl6k5YXKkoHgHaLH?pid=Api' },
    descricao: 'Tanjiro e seus amigos enfrentam o mais perigoso dos demônios no castelo infinito.',
    preco: 'R$ 20,00',
    horarios: ['15:00', '17:00', '19:00', '21:00'],
    classificacao: '18',
    status: 'EM CARTAZ'
  },
  {
    id: 3,
    titulo: 'WICKED',
    cartaz: { uri: 'https://tse2.mm.bing.net/th/id/OIP.wHq4yk30uYQTEG7U4QpA6wHaK-?pid=Api' },
    descricao: 'A história nunca contada das Bruxas de Oz.',
    preco: 'R$ 22,00',
    horarios: ['16:00', '18:00', '20:00'],
    classificacao: '14',
    status: 'PRÉ-ESTREIA'
  },
  {
    id: 4,
    titulo: 'Anime Legends',
    cartaz: { uri: 'https://tse1.mm.bing.net/th/id/OIP.wOvK6G4A4PzC9tvC3a-lmAHaLH?pid=Api' },
    descricao: 'Uma épica aventura anime com heróis lendários.',
    preco: 'R$ 19,00',
    horarios: ['17:30', '19:30', '21:30'],
    classificacao: '12',
    status: 'PRÉ-ESTREIA'
  },
  {
    id: 5,
    titulo: 'Aventuras Fantásticas',
    cartaz: { uri: 'https://tse4.mm.bing.net/th/id/OIP.b_QE4ib0zY1vJSl7U2vK8gHaLH?pid=Api' },
    descricao: 'Uma jornada épica através de mundos mágicos e criaturas lendárias.',
    preco: 'R$ 21,00',
    horarios: ['15:30', '17:30', '19:30', '21:30'],
    classificacao: '12',
    status: 'EM CARTAZ'
  },
  {
    id: 6,
    titulo: 'Heróis do Amanhã',
    cartaz: { uri: 'https://tse3.mm.bing.net/th/id/OIP.sScjytV5r1bFvKdfZq9V1AHaLH?pid=Api' },
    descricao: 'Os super-heróis mais poderosos se unem para salvar o universo.',
    preco: 'R$ 23,00',
    horarios: ['14:00', '16:00', '18:00', '20:00', '22:00'],
    classificacao: '14',
    status: 'EM CARTAZ'
  },
  {
    id: 7,
    titulo: 'Mistério da Floresta',
    cartaz: { uri: 'https://tse2.mm.bing.net/th/id/OIP.3TbQwksFbHtEqR1INh2iZgHaLH?pid=Api' },
    descricao: 'Uma investigação sobrenatural em uma floresta misteriosa.',
    preco: 'R$ 17,00',
    horarios: ['16:30', '18:30', '20:30'],
    classificacao: '16',
    status: 'PRÉ-ESTREIA'
  },
  {
    id: 8,
    titulo: 'Aventuras Espaciais',
    cartaz: { uri: 'https://tse3.mm.bing.net/th/id/OIP.Abyi0m5kVgrC89c2NAAQxgHaLH?pid=Api' },
    descricao: 'Uma missão épica através das galáxias em busca de novos mundos.',
    preco: 'R$ 24,00',
    horarios: ['15:00', '17:00', '19:00', '21:00'],
    classificacao: '12',
    status: 'EM CARTAZ'
  }
];

const tabs = [
  { id: 'cartaz', label: 'EM CARTAZ', active: true },
  { id: 'breve', label: 'EM BREVE', active: false }
];

export default function HomeScreen() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [tabAtivo, setTabAtivo] = useState('cartaz');
  const [filmeSelecionado, setFilmeSelecionado] = useState(0);

  const filmes = filmesEmCartaz;

  const handleComprar = (filme: Filme) => {
    // Ir direto para seleção de cadeiras
    router.push('/seats');
  };

  const handleLogout = async () => {
    Alert.alert(
      'Sair da Conta',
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
      
      {/* Header com gradiente azul */}
      <ExpoLinearGradient
        colors={['#020035', '#030047', '#040059']}
        style={styles.headerGradient}
      >
        <View style={styles.header}>
          {/* Logo e nome do app */}
          <View style={styles.logoContainer}>
            <View style={styles.logo}>
              <Ionicons name="film" size={24} color="#FFFFFF" />
            </View>
            <ThemedText style={styles.appName}>Fastcine</ThemedText>
          </View>

          {/* Informações do usuário */}
          <View style={styles.userInfo}>
            <ThemedText style={styles.welcomeText}>Olá, {user?.name || 'Usuário Demonstração'}!</ThemedText>
            {/*<ThemedText style={styles.userEmail}>{user?.email}</ThemedText>*/}
          </View>

          {/* Botões de ação */}
          <View style={styles.headerButtons}>
            <TouchableOpacity 
              style={styles.checkinButton} 
              onPress={() => router.push('/checkin')}
            >
              <Ionicons name="qr-code-outline" size={20} color="#FFFFFF" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
              <Ionicons name="log-out-outline" size={20} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>
      </ExpoLinearGradient>

      {/* Barra de informações */}
      <View style={styles.infoBar}>
        <View style={styles.infoItem}>
          <Ionicons name="location" size={16} color="#020035" />
          <ThemedText style={styles.infoText}>Ingressos em São Paulo, SP</ThemedText>
        </View>
        <View style={styles.infoItem}>
          <Ionicons name="film-outline" size={16} color="#020035" />
          <ThemedText style={styles.infoText}>Programação do Cinema</ThemedText>
        </View>
      </View>

      {/* Tabs de navegação */}
      <View style={styles.tabsContainer}>
        {tabs.map((tab) => (
          <TouchableOpacity
            key={tab.id}
            style={[styles.tab, tab.id === tabAtivo && styles.tabActive]}
            onPress={() => setTabAtivo(tab.id)}
          >
            <ThemedText style={[styles.tabText, tab.id === tabAtivo && styles.tabTextActive]}>
              {tab.label}
            </ThemedText>
            {tab.id === tabAtivo && <View style={styles.tabUnderline} />}
          </TouchableOpacity>
        ))}
      </View>

      {/* Barra de busca e filtros */}
      <View style={styles.searchBar}>
        <TouchableOpacity style={styles.filterButton}>
          <Ionicons name="options-outline" size={20} color="#666" />
          <ThemedText style={styles.filterText}>Filtros</ThemedText>
        </TouchableOpacity>
        <View style={styles.searchInput}>
          <ThemedText style={styles.searchPlaceholder}>Buscar Filme</ThemedText>
        </View>
        <TouchableOpacity style={styles.searchButton}>
          <Ionicons name="search" size={20} color="#020035" />
        </TouchableOpacity>
      </View>

      {/* Grid de filmes */}
      <ScrollView style={styles.moviesContainer} showsVerticalScrollIndicator={false}>
        <View style={styles.moviesGrid}>
          {filmes.map((filme, index) => (
            <TouchableOpacity
              key={filme.id}
              style={styles.movieCard}
              onPress={() => handleComprar(filme)}
            >
              <View style={styles.posterContainer}>
                <Image
                  source={filme.cartaz}
                  style={styles.poster}
                  contentFit="cover"
                />
                <View style={styles.movieOverlay}>
                  <ThemedText style={styles.movieStatus}>{filme.status}</ThemedText>
                </View>
              </View>
              <View style={styles.movieInfo}>
                <ThemedText style={styles.movieTitle} numberOfLines={2}>
                  {filme.titulo}
                </ThemedText>
                <View style={styles.movieMeta}>
                  <View style={[styles.classificacao, { backgroundColor: filme.classificacao === 'L' ? '#4CAF50' : '#FF9800' }]}>
                    <ThemedText style={styles.classificacaoText}>{filme.classificacao}</ThemedText>
                  </View>
                  <ThemedText style={styles.movieStatusText}>{filme.status}</ThemedText>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {/* Botão flutuante de chat */}
      <TouchableOpacity style={styles.chatButton}>
        <Ionicons name="chatbubble-outline" size={24} color="#FFFFFF" />
      </TouchableOpacity>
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
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logo: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  appName: {
    fontSize: 20,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  userInfo: {
    flex: 1,
    alignItems: 'center',
  },
  welcomeText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  userEmail: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 2,
  },
  headerButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  checkinButton: {
    width: 40,
    height: 40,
    backgroundColor: '#4CAF50',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutButton: {
    width: 40,
    height: 40,
    backgroundColor: '#DC2626',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#F5F5F5',
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 6,
  },
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  tab: {
    flex: 1,
    paddingVertical: 15,
    alignItems: 'center',
    position: 'relative',
  },
  tabActive: {
    // Estilo ativo será aplicado via tabTextActive
  },
  tabText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  tabTextActive: {
    color: '#020035',
    fontWeight: 'bold',
  },
  tabUnderline: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: '#020035',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: '#F9F9F9',
    gap: 12,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  filterText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
  },
  searchInput: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  searchPlaceholder: {
    fontSize: 14,
    color: '#999',
  },
  searchButton: {
    padding: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  moviesContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  moviesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 15,
    paddingTop: 20,
    justifyContent: 'space-between',
  },
  movieCard: {
    width: POSTER_WIDTH,
    marginBottom: 20,
  },
  posterContainer: {
    width: POSTER_WIDTH,
    height: POSTER_WIDTH * 1.4,
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
  },
  poster: {
    width: '100%',
    height: '100%',
  },
  movieOverlay: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  movieStatus: {
    fontSize: 10,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  movieInfo: {
    paddingTop: 8,
  },
  movieTitle: {
    fontSize: 14,
    color: '#333',
    fontWeight: '600',
    lineHeight: 18,
    marginBottom: 6,
  },
  movieMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  classificacao: {
    width: 20,
    height: 20,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  classificacaoText: {
    fontSize: 10,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  movieStatusText: {
    fontSize: 10,
    color: '#666',
    fontWeight: '500',
  },
  chatButton: {
    position: 'absolute',
    right: 20,
    bottom: 100,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#020035',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
});
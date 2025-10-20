import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient as ExpoLinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Dimensions, ScrollView, StatusBar, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';

import { ThemedText } from '@/components/ThemedText';
import { useAuth } from '@/lib/auth-context';

const { width, height } = Dimensions.get('window');
const POSTER_WIDTH = (width - 60) / 2;

interface Filme {
  id: number;
  titulo: string;
  trailer: string;
  cartaz: { uri: string };
  descricao: string;
  preco: string;
  horarios: string[];
  classificacao: string;
  status: string;
  duracao: number; // em minutos
  genero: string[];
  diretor: string;
  elenco: string[];
  rating: number;
  ano: Date;
  data_disponivel: string[];
}

interface FilmesPorDia {
  [key: string]: Filme[];
}

// Dados de filmes em cartaz com banners reais
const filmesEmCartaz: Filme[] = [
  {
    id: 1,
    titulo: 'A Casa Mágica da Gabby',
    cartaz: { uri: 'https://ingresso-a.akamaihd.net/prd/img/movie/a-casa-magica-da-gabby-o-filme/7ac85bca-bdab-4ef6-b1f6-d3378ff9ecf8.webp' },
    descricao: 'Uma aventura mágica com Gabby e seus amigos gatos em um mundo de fantasia.',
    trailer:'',
    preco: 'R$ 18,00',
    data_disponivel:['19/10/2025','20/10/2025','21/10/2025'],
    horarios: ['14:30', '16:30', '18:30', '20:30'],
    classificacao: 'L',
    status: 'EM CARTAZ',
    duracao: 95,
    genero: ['Animação', 'Aventura', 'Família'],
    diretor: 'Travis Knight',
    elenco: ['Laila Lockhart', 'Sydney Mikayla', 'Tucker Chandler'],
    rating: 7.2,
    ano: new Date('2024-01-01')
  },
  {
    id: 2,
    titulo: 'Demon Slayer: Castelo Infinito',
    cartaz: { uri: 'https://encrypted-tbn1.gstatic.com/images?q=tbn:ANd9GcRnYTEqiEXFd6LJfXdYJRNzXGY7dAHpFMRMiFgcP8ClEHFHLcOH' },
    descricao: 'Tanjiro e seus amigos enfrentam o mais perigoso dos demônios no castelo infinito.',
    trailer:'https://www.youtube.com/watch?v=3UiP4GwWNv0',
    preco: 'R$ 20,00',
    data_disponivel:['19/10/2025','20/10/2025','21/10/2025'],
    horarios: ['15:00', '17:00', '19:00', '21:00'],
    classificacao: '18',
    status: 'EM CARTAZ',
    duracao: 110,
    genero: ['Anime', 'Ação', 'Fantasia'],
    diretor: 'Haruo Sotozaki',
    elenco: ['Natsuki Hanae', 'Akari Kitō', 'Yoshitsugu Matsuoka'],
    rating: 8.8,
    ano: new Date('2025-03-25')
  },
  {
    id: 3,
    titulo: 'WICKED',
    cartaz: { uri: 'https://a-static.mlcdn.com.br/800x560/livro-wicked/apaginadistribuidoradelivros/9788544103890/2205c56bd29145558ff03dbace5e0693.jpeg' },
    descricao: 'A história nunca contada das Bruxas de Oz.',
    trailer:'',
    preco: 'R$ 22,00',
    horarios: ['16:00', '18:00', '20:00'],
    data_disponivel:['19/10/2025','20/10/2025','21/10/2025'],
    classificacao: '14',
    status: 'PRÉ-ESTREIA',
    duracao: 165,
    genero: ['Musical', 'Fantasia', 'Drama'],
    diretor: 'Jon M. Chu',
    elenco: ['Ariana Grande', 'Cynthia Erivo', 'Jeff Goldblum'],
    rating: 8.1,
    ano: new Date('2024-01-01')
  },
  {
    id: 5,
    titulo: 'Animais Fantásticos: Os Segredos de Dumbledore',
    cartaz: { uri: 'https://br.web.img3.acsta.net/c_310_420/pictures/18/11/08/14/45/3423559.jpg' },
    descricao: 'Uma jornada épica através de mundos mágicos e criaturas lendárias.',
    trailer:'',
    preco: 'R$ 21,00',
    data_disponivel:['19/10/2025','20/10/2025','21/10/2025'],
    horarios: ['15:30', '17:30', '19:30', '21:30'],
    classificacao: '12',
    status: 'EM CARTAZ',
    duracao: 142,
    genero: ['Fantasia', 'Aventura', 'Drama'],
    diretor: 'David Yates',
    elenco: ['Eddie Redmayne', 'Jude Law', 'Mads Mikkelsen'],
    rating: 6.2,
    ano: new Date('2022-01-01')
  },
  {
    id: 6,
    titulo: 'Heróis do Amanhã',
    cartaz: { uri: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQUE3rsFTWSwv5rSuXXWqmaoEHj421QdnXnYCfpIaozHBzRHXz8eO4f0u0A_7ZNnzwNcN0kF9cl4t8DTVpzGFqdyOKFCTs9ektsaQI4H08GIw' },
    descricao: 'Os super-heróis mais poderosos se unem para salvar o universo.',
    trailer:'',
    preco: 'R$ 23,00',
    data_disponivel:['19/10/2025','20/10/2025','21/10/2025'],
    horarios: ['14:00', '16:00', '18:00', '20:00', '22:00'],
    classificacao: '14',
    status: 'EM CARTAZ',
    duracao: 128,
    genero: ['Ação', 'Aventura', 'Ficção Científica'],
    diretor: 'Christopher Nolan',
    elenco: ['Leonardo DiCaprio', 'Marion Cotillard', 'Tom Hardy'],
    rating: 8.5,
    ano: new Date('2024-01-01')
  },
  {
    id: 7,
    titulo: 'Mistério da Floresta',
    cartaz: { uri: 'data:image/jpeg;base64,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' },
    descricao: 'Uma investigação sobrenatural em uma floresta misteriosa.',
    trailer:'',
    preco: 'R$ 17,00',
    horarios: ['16:30', '18:30', '20:30'],
    data_disponivel:['19/10/2025','20/10/2025','21/10/2025'],
    classificacao: '16',
    status: 'PRÉ-ESTREIA',
    duracao: 98,
    genero: ['Terror', 'Suspense', 'Mistério'],
    diretor: 'Jordan Peele',
    elenco: ['Daniel Kaluuya', 'Keke Palmer', 'Brandon Perea'],
    rating: 7.8,
    ano: new Date('2024-01-01')
  }
];

const tabs = [
  { id: 'cartaz', label: 'EM CARTAZ', active: true }
//  { id: 'breve', label: 'EM BREVE', active: false }
];

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [tabAtivo, setTabAtivo] = useState('cartaz');
  const [filmeSelecionado, setFilmeSelecionado] = useState(0);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<string | null>(null); // 'EM CARTAZ' | 'PRÉ-ESTREIA'
  const [filterClassificacao, setFilterClassificacao] = useState<string | null>(null); // 'L', '12', '14', ...
  const [filterGenero, setFilterGenero] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  const filmes = filmesEmCartaz;
  const filmesFiltrados = useMemo(() => {
    let lista = filmes as Filme[];
    if (tabAtivo === 'cartaz') {
      // futuro: separar por tabs, hoje usamos todos
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      lista = lista.filter(f =>
        f.titulo.toLowerCase().includes(q) ||
        f.descricao.toLowerCase().includes(q) ||
        f.genero.some(g => g.toLowerCase().includes(q)) ||
        f.diretor.toLowerCase().includes(q) ||
        f.elenco.some(e => e.toLowerCase().includes(q))
      );
    }
    if (filterStatus) {
      lista = lista.filter(f => f.status === filterStatus);
    }
    if (filterClassificacao) {
      lista = lista.filter(f => f.classificacao === filterClassificacao);
    }
    if (filterGenero) {
      const gq = filterGenero.toLowerCase();
      lista = lista.filter(f => f.genero.some(g => g.toLowerCase() === gq));
    }
    return lista;
  }, [filmes, tabAtivo, search, filterStatus, filterClassificacao, filterGenero]);

  const handleComprar = (filme: Filme) => {
    // Ir para seleção de assentos com parâmetros completos do filme
    router.push({
      pathname: '/seats',
      params: {
        movieId: filme.id.toString(),
        movieTitle: filme.titulo,
        showtime: filme.horarios[0], // Primeiro horário disponível
        price: filme.preco.replace('R$ ', '').replace(',', '.'),
        trailer:filme.trailer,
        moviePoster: filme.cartaz.uri,
        movieDescription: filme.descricao,
        movieClassification: filme.classificacao,
        movieStatus: filme.status,
        movieDuration: filme.duracao.toString(),
        movieGenre: filme.genero.join(','), // Gêneros separados por vírgula
        movieDirector: filme.diretor,
        movieCast: filme.elenco.join(','), // Elenco separado por vírgula
        movieRating: filme.rating.toString(),
        movieYear: filme.ano.toString(),
        availableDates: JSON.stringify(filme.data_disponivel || ['HOJE','AMANHÃ','QUA 25','QUI 26','SEX 27']),
        horarios: JSON.stringify(filme.horarios)
      }
    });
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
            <TouchableOpacity 
              style={styles.profileButton} 
              onPress={() => router.push('/telas_extras/profile')}
            >
              <Ionicons name="person-outline" size={20} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>
      </ExpoLinearGradient>

      {/* Barra de informações */}
      <View style={styles.infoBar}>
        <View style={styles.infoItem}>
          <Ionicons name="location" size={16} color="#020035" />
          <ThemedText style={styles.infoText}>Ingressos em Sinop, MT</ThemedText>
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
        <TouchableOpacity style={styles.filterButton} onPress={() => setShowFilters(!showFilters)}>
          <Ionicons name="options-outline" size={20} color="#666" />
          <ThemedText style={styles.filterText}>Filtros</ThemedText>
        </TouchableOpacity>
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Buscar Filme"
          placeholderTextColor="#999"
          style={styles.searchInput}
          returnKeyType="search"
        />
        <TouchableOpacity style={styles.searchButton} onPress={() => setShowFilters(false)}>
          <Ionicons name="search" size={20} color="#020035" />
        </TouchableOpacity>
      </View>

      {showFilters && (
        <View style={styles.filtersPanel}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <TouchableOpacity style={[styles.chip, !filterStatus && styles.chipActive]} onPress={() => setFilterStatus(null)}>
              <ThemedText style={[styles.chipText, !filterStatus && styles.chipTextActive]}>Todos</ThemedText>
            </TouchableOpacity>
            {['EM CARTAZ','PRÉ-ESTREIA'].map(st => (
              <TouchableOpacity key={st} style={[styles.chip, filterStatus===st && styles.chipActive]} onPress={() => setFilterStatus(filterStatus===st ? null : st)}>
                <ThemedText style={[styles.chipText, filterStatus===st && styles.chipTextActive]}>{st}</ThemedText>
              </TouchableOpacity>
            ))}
            {['L','10','12','14','16','18'].map(c => (
              <TouchableOpacity key={c} style={[styles.chip, filterClassificacao===c && styles.chipActive]} onPress={() => setFilterClassificacao(filterClassificacao===c ? null : c)}>
                <ThemedText style={[styles.chipText, filterClassificacao===c && styles.chipTextActive]}>Class. {c}</ThemedText>
              </TouchableOpacity>
            ))}
            {['Ação','Aventura','Anime','Fantasia','Drama','Família','Ficção Científica','Musical','Terror','Suspense'].map(g => (
              <TouchableOpacity key={g} style={[styles.chip, filterGenero===g && styles.chipActive]} onPress={() => setFilterGenero(filterGenero===g ? null : g)}>
                <ThemedText style={[styles.chipText, filterGenero===g && styles.chipTextActive]}>{g}</ThemedText>
              </TouchableOpacity>
            ))}
          </ScrollView>
          <View style={{ flexDirection: 'row', marginTop: 10, gap: 10 }}>
            <TouchableOpacity style={[styles.chip, styles.clearChip]} onPress={() => { setFilterStatus(null); setFilterClassificacao(null); setFilterGenero(null); }}>
              <ThemedText style={styles.chipText}>Limpar filtros</ThemedText>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Grid de filmes */}
      <ScrollView style={styles.moviesContainer} showsVerticalScrollIndicator={false}>
        <View style={styles.moviesGrid}>
          {filmesFiltrados.map((filme, index) => (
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
      {/*<TouchableOpacity style={styles.chatButton}>
        <Ionicons name="chatbubble-outline" size={24} color="#FFFFFF" />
      </TouchableOpacity>*/}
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
  profileButton: {
    width: 40,
    height: 40,
    backgroundColor: '#2196F3',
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
  filtersPanel: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#E0E0E0',
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#F5F5F5',
    borderRadius: 16,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  chipActive: {
    backgroundColor: '#020035',
    borderColor: '#020035',
    color: '#FFFFFF', 
  },
  chipText: {
    color: '#666',
  },
  chipTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  clearChip: {
    backgroundColor: '#F5F5F5',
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
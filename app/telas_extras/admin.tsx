import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Alert,
  Dimensions,
  Image,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

import DatePickerModal from '@/components/DatePickerModal';
import SessionPicker, { MovieSession } from '@/components/SessionPicker';
import { ThemedView } from '@/components/ThemedView';
import { currentMovies } from '@/lib/moviesData';

const { width } = Dimensions.get('window');

interface Movie {
  id: string;
  title: string;
  trailer: string;
  banner: string;
  trailerImage?: string;
  bannerImage?: string;
  synopsis: string;
  price: number;
  duration: number;
  genre: string[];
  rating: number;
  release_date: string;
  director: string;
  cast: string[];
  age_rating: string;
  is_3d: boolean;
  is_imax: boolean;
  is_premiere: boolean;
  sessions?: MovieSession[]; // Sessões do filme
}

interface SeatReservation {
  id: string;
  seatNumber: number;
  customerName: string;
  movieTitle: string;
  date: string;
  time: string;
  totalPrice: number;
  status: 'pending' | 'paid' | 'cancelled';
}

interface DashboardStats {
  totalMovies: number;
  totalReservations: number;
  totalRevenue: number;
  todayReservations: number;
}

interface StorePrice {
  id: string;
  name: string;
  price: number;
  icon: string;
  category: 'snack' | 'drink';
}

export default function AdminScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // Inicializar com filmes existentes, convertendo para o formato correto
  const initialMovies: Movie[] = currentMovies.map(movie => ({
    ...movie,
    trailer: movie.trailer_url || '',
    banner: movie.banner_url || movie.poster_url || '',
  }));
  
  const [movies, setMovies] = useState<Movie[]>(initialMovies);
  const [reservations, setReservations] = useState<SeatReservation[]>([
    {
      id: '1',
      seatNumber: 15,
      customerName: 'João Silva',
      movieTitle: 'Duna: Parte Dois',
      date: '2024-01-15',
      time: '20:00',
      totalPrice: 25.90,
      status: 'paid'
    },
    {
      id: '2',
      seatNumber: 23,
      customerName: 'Maria Santos',
      movieTitle: 'Deadpool & Wolverine',
      date: '2024-01-15',
      time: '22:30',
      totalPrice: 28.90,
      status: 'pending'
    },
    {
      id: '3',
      seatNumber: 8,
      customerName: 'Pedro Costa',
      movieTitle: 'Inside Out 2',
      date: '2024-01-16',
      time: '16:30',
      totalPrice: 22.90,
      status: 'paid'
    }
  ]);
  
  const [storePrices, setStorePrices] = useState<StorePrice[]>([
    { id: '1', name: 'Pipoca Pequena', price: 10.00, icon: 'restaurant', category: 'snack' },
    { id: '2', name: 'Pipoca Média', price: 15.00, icon: 'restaurant', category: 'snack' },
    { id: '3', name: 'Pipoca Grande', price: 20.00, icon: 'restaurant', category: 'snack' },
    { id: '4', name: 'Refrigerante 300ml', price: 6.00, icon: 'wine', category: 'drink' },
    { id: '5', name: 'Refrigerante 500ml', price: 8.00, icon: 'wine', category: 'drink' },
    { id: '6', name: 'Refrigerante 1L', price: 12.00, icon: 'wine', category: 'drink' },
  ]);

  const [refreshing, setRefreshing] = useState(false);
  const [editingMovie, setEditingMovie] = useState<Movie | null>(null);

  const [newMovie, setNewMovie] = useState({
    title: '',
    trailer: '',
    banner: '',
    synopsis: '',
    price: '',
    duration: '',
    genre: '',
    director: '',
    cast: '',
    age_rating: 'L',
    rating: '8.0',
    release_date: ''
  });

  const [showPreview, setShowPreview] = useState(false);
  const [bannerInputType, setBannerInputType] = useState<'url' | 'gallery'>('url');
  const [trailerInputType, setTrailerInputType] = useState<'url' | 'gallery'>('url');
  const [bannerImage, setBannerImage] = useState<string | null>(null);
  const [trailerImage, setTrailerImage] = useState<string | null>(null);
  const [movieSessions, setMovieSessions] = useState<MovieSession[]>([]);
  const [showDatePicker, setShowDatePicker] = useState(false);

  const dashboardStats: DashboardStats = {
    totalMovies: movies.length,
    totalReservations: reservations.length,
    totalRevenue: reservations
      .filter(r => r.status === 'paid')
      .reduce((sum, r) => sum + r.totalPrice, 0),
    todayReservations: reservations.filter(r => r.date === new Date().toISOString().split('T')[0]).length
  };

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  };

  const pickImage = async (type: 'banner' | 'trailer') => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (permissionResult.granted === false) {
        Alert.alert('Permissão necessária', 'Precisamos de permissão para acessar a galeria de fotos.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [9, 16],
        quality: 0.8,
        allowsMultipleSelection: false,
        selectionLimit: 1,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        const selectedAsset = result.assets[0];
        
        if (selectedAsset.uri) {
          if (type === 'banner') {
            setBannerImage(selectedAsset.uri);
            setBannerInputType('gallery');
          } else {
            setTrailerImage(selectedAsset.uri);
            setTrailerInputType('gallery');
          }
        } else {
          Alert.alert('Erro', 'Não foi possível carregar a imagem selecionada.');
        }
      }
    } catch (error) {
      console.error('Erro ao selecionar imagem:', error);
      Alert.alert('Erro', 'Erro ao selecionar imagem da galeria. Tente novamente.');
    }
  };

  const validateUrl = (url: string) => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  const resetMovieForm = () => {
    setNewMovie({
      title: '',
      trailer: '',
      banner: '',
      synopsis: '',
      price: '',
      duration: '',
      genre: '',
      director: '',
      cast: '',
      age_rating: 'L',
      rating: '8.0',
      release_date: ''
    });
    setBannerImage(null);
    setTrailerImage(null);
    setBannerInputType('url');
    setTrailerInputType('url');
    setShowPreview(false);
    setEditingMovie(null);
    setMovieSessions([]);
  };

  const loadMovieForEdit = (movie: Movie) => {
    setEditingMovie(movie);
    setNewMovie({
      title: movie.title,
      trailer: movie.trailer,
      banner: movie.banner,
      synopsis: movie.synopsis,
      price: movie.price.toString(),
      duration: movie.duration.toString(),
      genre: movie.genre.join(', '),
      director: movie.director,
      cast: movie.cast.join(', '),
      age_rating: movie.age_rating,
      rating: movie.rating.toString(),
      release_date: movie.release_date
    });
    
    if (movie.bannerImage) {
      setBannerImage(movie.bannerImage);
      setBannerInputType('gallery');
    }
    if (movie.trailerImage) {
      setTrailerImage(movie.trailerImage);
      setTrailerInputType('gallery');
    }
    
    // Carregar sessões do filme
    setMovieSessions(movie.sessions || []);
    
    setActiveTab('movies');
    
    // Scroll to form
    setTimeout(() => {
      Alert.alert('Modo Edição', `Editando: ${movie.title}`);
    }, 300);
  };

  const addOrUpdateMovie = () => {
    if (!newMovie.title || !newMovie.price) {
      Alert.alert('Erro', 'Preencha pelo menos Título e Preço do Ingresso');
      return;
    }

    if (!newMovie.banner && !bannerImage) {
      Alert.alert('Erro', 'Banner é obrigatório (URL ou Galeria)');
      return;
    }

    if (movieSessions.length === 0) {
      Alert.alert(
        'Atenção',
        'Adicione pelo menos uma sessão para o filme',
        [{ text: 'OK' }]
      );
      return;
    }

    const movieData: Movie = {
      id: editingMovie?.id || Date.now().toString(),
      title: newMovie.title,
      trailer: newMovie.trailer,
      banner: newMovie.banner,
      trailerImage: trailerImage || undefined,
      bannerImage: bannerImage || undefined,
      synopsis: newMovie.synopsis,
      price: parseFloat(newMovie.price),
      duration: parseInt(newMovie.duration) || 120,
      genre: newMovie.genre.split(',').map(g => g.trim()).filter(g => g.length > 0),
      rating: parseFloat(newMovie.rating) || 8.0,
      release_date: newMovie.release_date || new Date().toISOString().split('T')[0],
      director: newMovie.director,
      cast: newMovie.cast.split(',').map(c => c.trim()).filter(c => c.length > 0),
      age_rating: newMovie.age_rating,
      is_3d: editingMovie?.is_3d || false,
      is_imax: editingMovie?.is_imax || false,
      is_premiere: editingMovie?.is_premiere || true,
      sessions: movieSessions
    };

    if (editingMovie) {
      setMovies(movies.map(m => m.id === editingMovie.id ? movieData : m));
      Alert.alert('Sucesso', `Filme atualizado com ${movieSessions.length} sessões!`);
    } else {
      setMovies([...movies, movieData]);
      Alert.alert('Sucesso', `Filme adicionado com ${movieSessions.length} sessões!`);
    }

    resetMovieForm();
  };

  const deleteMovie = (id: string) => {
    Alert.alert(
      'Confirmar Exclusão',
      'Tem certeza que deseja excluir este filme?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Excluir', style: 'destructive', onPress: () => {
          setMovies(movies.filter(movie => movie.id !== id));
          Alert.alert('Sucesso', 'Filme excluído!');
        }}
      ]
    );
  };

  const updateReservationStatus = (id: string, status: 'pending' | 'paid' | 'cancelled') => {
    setReservations(prev => prev.map(r => 
      r.id === id ? { ...r, status } : r
    ));
    Alert.alert('Status Atualizado', `Reserva marcada como ${status === 'paid' ? 'paga' : status === 'cancelled' ? 'cancelada' : 'pendente'}`);
  };

  const updateStorePrice = (id: string, newPrice: string) => {
    const price = parseFloat(newPrice);
    if (isNaN(price) || price < 0) {
      Alert.alert('Erro', 'Preço inválido');
      return;
    }
    
    setStorePrices(prev => prev.map(item => 
      item.id === id ? { ...item, price } : item
    ));
  };

  const previewMovie = () => {
    if (!newMovie.title) {
      Alert.alert('Erro', 'Digite o título do filme primeiro');
      return;
    }
    setShowPreview(!showPreview);
  };

  const renderDashboard = () => (
    <View style={styles.dashboard}>
      <Text style={styles.sectionTitle}>📊 Visão Geral</Text>
      
      <View style={styles.statsGrid}>
        <TouchableOpacity 
          style={styles.statCard}
          onPress={() => Alert.alert('Filmes', `Total: ${dashboardStats.totalMovies} filmes em cartaz`)}
        >
          <View style={styles.statIconContainer}>
            <Ionicons name="film-outline" size={32} color="#FF6B35" />
          </View>
          <Text style={styles.statValue}>{dashboardStats.totalMovies}</Text>
          <Text style={styles.statLabel}>Filmes em Cartaz</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.statCard}
          onPress={() => Alert.alert('Reservas', `Total: ${dashboardStats.totalReservations} reservas`)}
        >
          <View style={styles.statIconContainer}>
            <Ionicons name="ticket-outline" size={32} color="#4CAF50" />
          </View>
          <Text style={styles.statValue}>{dashboardStats.totalReservations}</Text>
          <Text style={styles.statLabel}>Total Reservas</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.statCard}
          onPress={() => Alert.alert('Hoje', `${dashboardStats.todayReservations} reservas hoje`)}
        >
          <View style={styles.statIconContainer}>
            <Ionicons name="today-outline" size={32} color="#2196F3" />
          </View>
          <Text style={styles.statValue}>{dashboardStats.todayReservations}</Text>
          <Text style={styles.statLabel}>Reservas Hoje</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.statCard}
          onPress={() => Alert.alert('Receita', `Total: R$ ${dashboardStats.totalRevenue.toFixed(2)}`)}
        >
          <View style={styles.statIconContainer}>
            <Ionicons name="cash-outline" size={32} color="#9C27B0" />
          </View>
          <Text style={styles.statValue}>R$ {dashboardStats.totalRevenue.toFixed(2)}</Text>
          <Text style={styles.statLabel}>Receita Total</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.recentSection}>
        <Text style={styles.sectionSubtitle}>🎫 Reservas Recentes</Text>
        {reservations.slice(0, 3).map((reservation) => (
          <TouchableOpacity 
            key={reservation.id} 
            style={styles.reservationCard}
            onPress={() => Alert.alert(
              'Detalhes da Reserva', 
              `Cliente: ${reservation.customerName}\nFilme: ${reservation.movieTitle}\nAssento: ${reservation.seatNumber}\nData: ${reservation.date} às ${reservation.time}\nValor: R$ ${reservation.totalPrice.toFixed(2)}\nStatus: ${reservation.status === 'paid' ? 'Pago' : reservation.status === 'pending' ? 'Pendente' : 'Cancelado'}`
            )}
          >
            <View style={styles.reservationInfo}>
              <Text style={styles.reservationName}>{reservation.customerName}</Text>
              <Text style={styles.reservationMovie}>{reservation.movieTitle}</Text>
              <Text style={styles.reservationDetails}>
                Assento {reservation.seatNumber} • {reservation.date} às {reservation.time}
              </Text>
            </View>
            <View style={styles.reservationRight}>
              <Text style={styles.reservationPrice}>R$ {reservation.totalPrice.toFixed(2)}</Text>
              <View style={[
                styles.statusBadge,
                { backgroundColor: reservation.status === 'paid' ? '#4CAF50' : 
                                 reservation.status === 'pending' ? '#FF9800' : '#F44336' }
              ]}>
                <Text style={styles.statusText}>
                  {reservation.status === 'paid' ? 'Pago' : 
                   reservation.status === 'pending' ? 'Pendente' : 'Cancelado'}
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderMovies = () => (
    <View>
      <Text style={styles.sectionTitle}>
        {editingMovie ? '✏️ Editar Filme' : '➕ Adicionar Filme'}
      </Text>
      
      <View style={styles.form}>
        {editingMovie && (
          <View style={styles.editingBanner}>
            <Text style={styles.editingText}>Editando: {editingMovie.title}</Text>
            <TouchableOpacity onPress={resetMovieForm}>
              <Ionicons name="close-circle" size={24} color="#F44336" />
            </TouchableOpacity>
          </View>
        )}

        <Text style={styles.formSectionTitle}>📝 Informações Básicas</Text>
        
        <View style={styles.formRow}>
          <View style={styles.formField}>
            <Text style={styles.label}>Título <Text style={styles.required}>*</Text></Text>
            <TextInput
              style={styles.input}
              placeholder="Nome do filme"
              placeholderTextColor="#999"
              value={newMovie.title}
              onChangeText={(text) => setNewMovie({...newMovie, title: text})}
            />
          </View>
        </View>

        <View style={styles.formRow}>
          <View style={[styles.formField, { flex: 1, marginRight: 10 }]}>
            <Text style={styles.label}>Preço Ingresso <Text style={styles.required}>*</Text></Text>
            <TextInput
              style={styles.input}
              placeholder="R$ 25.90"
              placeholderTextColor="#999"
              value={newMovie.price}
              onChangeText={(text) => setNewMovie({...newMovie, price: text})}
              keyboardType="numeric"
            />
          </View>
          <View style={[styles.formField, { flex: 1, marginLeft: 10 }]}>
            <Text style={styles.label}>Duração (min)</Text>
            <TextInput
              style={styles.input}
              placeholder="120"
              placeholderTextColor="#999"
              value={newMovie.duration}
              onChangeText={(text) => setNewMovie({...newMovie, duration: text})}
              keyboardType="numeric"
            />
          </View>
        </View>

        <View style={styles.formRow}>
          <View style={[styles.formField, { flex: 1, marginRight: 10 }]}>
            <Text style={styles.label}>Classificação</Text>
            <TextInput
              style={styles.input}
              placeholder="L, 10, 12, 14, 16, 18"
              placeholderTextColor="#999"
              value={newMovie.age_rating}
              onChangeText={(text) => setNewMovie({...newMovie, age_rating: text})}
            />
          </View>
          <View style={[styles.formField, { flex: 1, marginLeft: 10 }]}>
            <Text style={styles.label}>Nota (0-10)</Text>
            <TextInput
              style={styles.input}
              placeholder="8.0"
              placeholderTextColor="#999"
              value={newMovie.rating}
              onChangeText={(text) => setNewMovie({...newMovie, rating: text})}
              keyboardType="numeric"
            />
          </View>
        </View>

        <View style={styles.formField}>
          <Text style={styles.label}>📅 Data de Lançamento</Text>
          <TouchableOpacity
            style={styles.datePickerButton}
            onPress={() => setShowDatePicker(true)}
          >
            <Ionicons name="calendar-outline" size={20} color="#FF6B35" />
            <Text style={[
              styles.datePickerButtonText,
              newMovie.release_date && styles.datePickerButtonTextSelected
            ]}>
              {newMovie.release_date 
                ? new Date(newMovie.release_date + 'T00:00:00').toLocaleDateString('pt-BR', {
                    day: '2-digit',
                    month: 'long',
                    year: 'numeric'
                  })
                : 'Selecionar data de lançamento'
              }
            </Text>
            <Ionicons name="chevron-forward" size={20} color="#999" />
          </TouchableOpacity>
        </View>

        <Text style={styles.formSectionTitle}>🎬 Mídia</Text>

        {/* Campo Banner */}
        <View style={styles.formField}>
          <Text style={styles.label}>Banner <Text style={styles.required}>*</Text></Text>
          
          <View style={styles.toggleContainer}>
            <TouchableOpacity
              style={[styles.toggleButton, bannerInputType === 'url' && styles.toggleButtonActive]}
              onPress={() => setBannerInputType('url')}
            >
              <Text style={[styles.toggleButtonText, bannerInputType === 'url' && styles.toggleButtonTextActive]}>
                URL
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.toggleButton, bannerInputType === 'gallery' && styles.toggleButtonActive]}
              onPress={() => setBannerInputType('gallery')}
            >
              <Text style={[styles.toggleButtonText, bannerInputType === 'gallery' && styles.toggleButtonTextActive]}>
                Galeria
              </Text>
            </TouchableOpacity>
          </View>

          {bannerInputType === 'url' ? (
            <TextInput
              style={[styles.input, !validateUrl(newMovie.banner) && newMovie.banner.length > 0 && styles.inputError]}
              placeholder="https://exemplo.com/banner.jpg"
              placeholderTextColor="#999"
              value={newMovie.banner}
              onChangeText={(text) => setNewMovie({...newMovie, banner: text})}
            />
          ) : (
            <TouchableOpacity
              style={styles.galleryButton}
              onPress={() => pickImage('banner')}
            >
              <Ionicons name="image-outline" size={24} color="#FF6B35" />
              <Text style={styles.galleryButtonText}>
                {bannerImage ? '✓ Imagem selecionada' : 'Selecionar da Galeria'}
              </Text>
            </TouchableOpacity>
          )}

          {bannerImage && (
            <Image source={{ uri: bannerImage }} style={styles.selectedImage} />
          )}
          
          {newMovie.banner.length > 0 && !validateUrl(newMovie.banner) && bannerInputType === 'url' && (
            <Text style={styles.errorText}>⚠️ URL inválida</Text>
          )}
        </View>

        {/* Campo Trailer */}
        <View style={styles.formField}>
          <Text style={styles.label}>Trailer (Opcional)</Text>
          
          <View style={styles.toggleContainer}>
            <TouchableOpacity
              style={[styles.toggleButton, trailerInputType === 'url' && styles.toggleButtonActive]}
              onPress={() => setTrailerInputType('url')}
            >
              <Text style={[styles.toggleButtonText, trailerInputType === 'url' && styles.toggleButtonTextActive]}>
                URL
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.toggleButton, trailerInputType === 'gallery' && styles.toggleButtonActive]}
              onPress={() => setTrailerInputType('gallery')}
            >
              <Text style={[styles.toggleButtonText, trailerInputType === 'gallery' && styles.toggleButtonTextActive]}>
                Galeria
              </Text>
            </TouchableOpacity>
          </View>

          {trailerInputType === 'url' ? (
            <TextInput
              style={[styles.input, !validateUrl(newMovie.trailer) && newMovie.trailer.length > 0 && styles.inputError]}
              placeholder="https://youtube.com/..."
              placeholderTextColor="#999"
              value={newMovie.trailer}
              onChangeText={(text) => setNewMovie({...newMovie, trailer: text})}
            />
          ) : (
            <TouchableOpacity
              style={styles.galleryButton}
              onPress={() => pickImage('trailer')}
            >
              <Ionicons name="image-outline" size={24} color="#FF6B35" />
              <Text style={styles.galleryButtonText}>
                {trailerImage ? '✓ Imagem selecionada' : 'Selecionar da Galeria'}
              </Text>
            </TouchableOpacity>
          )}

          {trailerImage && (
            <Image source={{ uri: trailerImage }} style={styles.selectedImage} />
          )}
        </View>

        <Text style={styles.formSectionTitle}>📋 Detalhes</Text>

        <View style={styles.formField}>
          <Text style={styles.label}>Gêneros (separados por vírgula)</Text>
          <TextInput
            style={styles.input}
            placeholder="Ação, Aventura, Ficção"
            placeholderTextColor="#999"
            value={newMovie.genre}
            onChangeText={(text) => setNewMovie({...newMovie, genre: text})}
          />
        </View>

        <View style={styles.formField}>
          <Text style={styles.label}>Diretor</Text>
          <TextInput
            style={styles.input}
            placeholder="Nome do diretor"
            placeholderTextColor="#999"
            value={newMovie.director}
            onChangeText={(text) => setNewMovie({...newMovie, director: text})}
          />
        </View>

        <View style={styles.formField}>
          <Text style={styles.label}>Elenco (separados por vírgula)</Text>
          <TextInput
            style={styles.input}
            placeholder="Ator 1, Ator 2, Ator 3"
            placeholderTextColor="#999"
            value={newMovie.cast}
            onChangeText={(text) => setNewMovie({...newMovie, cast: text})}
          />
        </View>

        <View style={styles.formField}>
          <Text style={styles.label}>Sinopse</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Descrição do filme..."
            placeholderTextColor="#999"
            value={newMovie.synopsis}
            onChangeText={(text) => setNewMovie({...newMovie, synopsis: text})}
            multiline
            numberOfLines={4}
          />
        </View>

        <Text style={styles.formSectionTitle}>📅 Sessões e Horários</Text>
        
        <SessionPicker
          sessions={movieSessions}
          onSessionsChange={setMovieSessions}
        />

        <View style={styles.buttonRow}>
          <TouchableOpacity style={styles.previewButton} onPress={previewMovie}>
            <Ionicons name="eye-outline" size={20} color="#FFFFFF" />
            <Text style={styles.previewButtonText}>
              {showPreview ? 'Ocultar' : 'Preview'}
            </Text>
          </TouchableOpacity>
          
          {editingMovie && (
            <TouchableOpacity style={styles.cancelButton} onPress={resetMovieForm}>
              <Ionicons name="close-circle-outline" size={20} color="#FFFFFF" />
              <Text style={styles.cancelButtonText}>Cancelar</Text>
            </TouchableOpacity>
          )}
          
          <TouchableOpacity style={styles.addButton} onPress={addOrUpdateMovie}>
            <Ionicons name={editingMovie ? "checkmark-circle" : "add-circle"} size={20} color="#FFFFFF" />
            <Text style={styles.addButtonText}>
              {editingMovie ? 'Atualizar' : 'Adicionar'}
            </Text>
          </TouchableOpacity>
        </View>

        {showPreview && (
          <View style={styles.moviePreview}>
            <Text style={styles.previewTitle}>🎬 Preview do Filme</Text>
            <View style={styles.previewCard}>
              {(newMovie.banner && validateUrl(newMovie.banner)) || bannerImage ? (
                <Image 
                  source={{ uri: bannerImage || newMovie.banner }} 
                  style={styles.previewCardImage} 
                />
              ) : (
                <View style={styles.noImagePlaceholder}>
                  <Ionicons name="image-outline" size={48} color="#999" />
                  <Text style={styles.noImageText}>Sem banner</Text>
                </View>
              )}
              <View style={styles.previewInfo}>
                <Text style={styles.previewMovieTitle}>
                  {newMovie.title || 'Título do Filme'}
                </Text>
                <Text style={styles.previewMovieGenre}>
                  {newMovie.genre || 'Gênero'}
                </Text>
                <Text style={styles.previewMovieDetails}>
                  {newMovie.duration || '120'}min • {newMovie.age_rating} • ⭐ {newMovie.rating}
                </Text>
                <Text style={styles.previewMoviePrice}>
                  Ingresso: R$ {newMovie.price || '0,00'}
                </Text>
                {newMovie.release_date && (
                  <Text style={styles.previewMovieRelease}>
                    🗓️ Lançamento: {new Date(newMovie.release_date + 'T00:00:00').toLocaleDateString('pt-BR', {
                      day: '2-digit',
                      month: 'long',
                      year: 'numeric'
                    })}
                  </Text>
                )}
                {newMovie.synopsis && (
                  <Text style={styles.previewSynopsis}>
                    {newMovie.synopsis}
                  </Text>
                )}
              </View>
            </View>
          </View>
        )}
      </View>

      <Text style={styles.sectionTitle}>🎬 Filmes Cadastrados ({movies.length})</Text>
      
      {movies.map((movie) => (
        <View key={movie.id} style={styles.movieCard}>
          <View style={styles.movieBannerContainer}>
            {movie.banner ? (
              <Image source={{ uri: movie.banner }} style={styles.movieBanner} />
            ) : (
              <View style={styles.noBannerPlaceholder}>
                <Ionicons name="image-outline" size={32} color="#999" />
              </View>
            )}
          </View>
          
          <View style={styles.movieInfo}>
            <Text style={styles.movieTitle}>{movie.title}</Text>
            <Text style={styles.movieGenre}>{movie.genre.join(' • ')}</Text>
            <View style={styles.movieDetailsRow}>
              <Text style={styles.movieDetails}>
                {movie.duration}min • {movie.age_rating} • ⭐ {movie.rating}
              </Text>
            </View>
            <Text style={styles.moviePrice}>💵 Ingresso: R$ {movie.price.toFixed(2)}</Text>
            
            {movie.release_date && (
              <Text style={styles.movieReleaseDate}>
                🗓️ {new Date(movie.release_date + 'T00:00:00').toLocaleDateString('pt-BR', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric'
                })}
              </Text>
            )}
            
            {movie.trailer && (
              <View style={styles.trailerInfo}>
                <Ionicons name="play-circle-outline" size={16} color="#4CAF50" />
                <Text style={styles.trailerText}>Trailer disponível</Text>
              </View>
            )}
            
            {movie.is_premiere && (
              <View style={styles.premiereBadge}>
                <Text style={styles.premiereText}>ESTREIA</Text>
              </View>
            )}
            
            {movie.sessions && movie.sessions.length > 0 && (
              <View style={styles.sessionsInfo}>
                <Ionicons name="calendar-outline" size={14} color="#2196F3" />
                <Text style={styles.sessionsText}>
                  {movie.sessions.length} sessões agendadas
                </Text>
              </View>
            )}
          </View>
          
          <View style={styles.movieActions}>
            <TouchableOpacity
              style={styles.editButton}
              onPress={() => loadMovieForEdit(movie)}
            >
              <Ionicons name="create-outline" size={22} color="#2196F3" />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.deleteButton}
              onPress={() => deleteMovie(movie.id)}
            >
              <Ionicons name="trash-outline" size={22} color="#F44336" />
            </TouchableOpacity>
          </View>
        </View>
      ))}
    </View>
  );

  const renderReservations = () => (
    <View>
      <Text style={styles.sectionTitle}>🎫 Gerenciar Reservas ({reservations.length})</Text>
      
      {reservations.map((reservation) => (
        <View key={reservation.id} style={styles.reservationFullCard}>
          <View style={styles.reservationHeader}>
            <View style={styles.reservationHeaderLeft}>
              <Ionicons name="person-circle-outline" size={24} color="#FF6B35" />
              <Text style={styles.reservationHeaderTitle}>{reservation.customerName}</Text>
            </View>
            <View style={[
              styles.statusBadgeLarge,
              { backgroundColor: reservation.status === 'paid' ? '#4CAF50' : 
                               reservation.status === 'pending' ? '#FF9800' : '#F44336' }
            ]}>
              <Text style={styles.statusTextLarge}>
                {reservation.status === 'paid' ? 'Pago' : 
                 reservation.status === 'pending' ? 'Pendente' : 'Cancelado'}
              </Text>
            </View>
          </View>

          <View style={styles.reservationBody}>
            <View style={styles.reservationInfoRow}>
              <Ionicons name="film-outline" size={18} color="#666" />
              <Text style={styles.reservationInfoText}>{reservation.movieTitle}</Text>
            </View>
            <View style={styles.reservationInfoRow}>
              <Ionicons name="location-outline" size={18} color="#666" />
              <Text style={styles.reservationInfoText}>Assento {reservation.seatNumber}</Text>
            </View>
            <View style={styles.reservationInfoRow}>
              <Ionicons name="calendar-outline" size={18} color="#666" />
              <Text style={styles.reservationInfoText}>{reservation.date} às {reservation.time}</Text>
            </View>
            <View style={styles.reservationInfoRow}>
              <Ionicons name="cash-outline" size={18} color="#666" />
              <Text style={styles.reservationPriceText}>R$ {reservation.totalPrice.toFixed(2)}</Text>
            </View>
          </View>

          <View style={styles.reservationActions}>
            <TouchableOpacity
              style={[styles.actionButton, styles.actionButtonPaid]}
              onPress={() => updateReservationStatus(reservation.id, 'paid')}
              disabled={reservation.status === 'paid'}
            >
              <Ionicons name="checkmark-circle-outline" size={18} color="#FFFFFF" />
              <Text style={styles.actionButtonText}>Pago</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionButton, styles.actionButtonCancel]}
              onPress={() => updateReservationStatus(reservation.id, 'cancelled')}
              disabled={reservation.status === 'cancelled'}
            >
              <Ionicons name="close-circle-outline" size={18} color="#FFFFFF" />
              <Text style={styles.actionButtonText}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}
    </View>
  );

  const renderPrices = () => (
    <View>
      <Text style={styles.sectionTitle}>💰 Loja - Configurar Preços</Text>
      
      <View style={styles.priceCategory}>
        <View style={styles.priceCategoryHeader}>
          <Ionicons name="restaurant-outline" size={24} color="#FF6B35" />
          <Text style={styles.priceCategoryTitle}>Pipocas</Text>
        </View>
        
        {storePrices.filter(item => item.category === 'snack').map((item) => (
          <View key={item.id} style={styles.priceItem}>
            <View style={styles.priceItemLeft}>
              <Ionicons name={item.icon as any} size={24} color="#FF6B35" />
              <Text style={styles.priceItemName}>{item.name}</Text>
            </View>
            <View style={styles.priceItemRight}>
              <Text style={styles.priceSymbol}>R$</Text>
              <TextInput
                style={styles.priceInput}
                value={item.price.toFixed(2)}
                onChangeText={(text) => updateStorePrice(item.id, text)}
                keyboardType="numeric"
              />
            </View>
          </View>
        ))}
      </View>

      <View style={styles.priceCategory}>
        <View style={styles.priceCategoryHeader}>
          <Ionicons name="wine-outline" size={24} color="#2196F3" />
          <Text style={styles.priceCategoryTitle}>Refrigerantes</Text>
        </View>
        
        {storePrices.filter(item => item.category === 'drink').map((item) => (
          <View key={item.id} style={styles.priceItem}>
            <View style={styles.priceItemLeft}>
              <Ionicons name={item.icon as any} size={24} color="#2196F3" />
              <Text style={styles.priceItemName}>{item.name}</Text>
            </View>
            <View style={styles.priceItemRight}>
              <Text style={styles.priceSymbol}>R$</Text>
              <TextInput
                style={styles.priceInput}
                value={item.price.toFixed(2)}
                onChangeText={(text) => updateStorePrice(item.id, text)}
                keyboardType="numeric"
              />
            </View>
          </View>
        ))}
      </View>

      <TouchableOpacity 
        style={styles.saveButton} 
        onPress={() => Alert.alert('Sucesso', 'Preços da loja atualizados com sucesso!')}
      >
        <Ionicons name="save-outline" size={20} color="#FFFFFF" />
        <Text style={styles.saveButtonText}>Salvar Alterações</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <ThemedView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#FFFFFF" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Painel Administrativo</Text>
          <Text style={styles.headerSubtitle}>Fastcine</Text>
        </View>
        <TouchableOpacity style={styles.refreshButton} onPress={onRefresh}>
          <Ionicons name="refresh" size={24} color="#333" />
        </TouchableOpacity>
      </View>

      {/* Navigation Tabs */}
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.tabContainer}
        contentContainerStyle={styles.tabContent}
      >
        {[
          { key: 'dashboard', label: 'Dashboard', icon: 'grid-outline' },
          { key: 'movies', label: 'Filmes', icon: 'film-outline' },
          { key: 'reservations', label: 'Reservas', icon: 'ticket-outline' },
          { key: 'prices', label: 'Loja', icon: 'storefront-outline' }
        ].map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tab, activeTab === tab.key && styles.activeTab]}
            onPress={() => setActiveTab(tab.key)}
          >
            <Ionicons 
              name={tab.icon as any} 
              size={22} 
              color={activeTab === tab.key ? '#FFFFFF' : '#666'} 
            />
            <Text style={[styles.tabText, activeTab === tab.key && styles.activeTabText]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Content */}
      <ScrollView 
        style={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        showsVerticalScrollIndicator={false}
      >
        {activeTab === 'dashboard' && renderDashboard()}
        {activeTab === 'movies' && renderMovies()}
        {activeTab === 'reservations' && renderReservations()}
        {activeTab === 'prices' && renderPrices()}
      </ScrollView>

      {/* Date Picker Modal */}
      <DatePickerModal
        visible={showDatePicker}
        selectedDate={newMovie.release_date}
        onDateSelect={(date) => setNewMovie({...newMovie, release_date: date})}
        onClose={() => setShowDatePicker(false)}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: (StatusBar.currentHeight || 0) + 15,
    paddingBottom: 15,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  backButton: {
    padding: 8,
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    color: '#333',
    fontWeight: 'bold',
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  refreshButton: {
    padding: 8,
  },
  tabContainer: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    maxHeight: '6%',
  },
  tabContent: {
    paddingHorizontal: 15,
    paddingVertical: 12,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    marginRight: 10,
    borderRadius: 25,
    backgroundColor: '#F5F5F5',
    gap: 8,
  },
  activeTab: {
    backgroundColor: '#FF6B35',
  },
  tabText: {
    color: '#666',
    fontSize: 14,
    fontWeight: '600',
  },
  activeTabText: {
    color: '#FFFFFF',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  sectionTitle: {
    fontSize: 22,
    color: '#333',
    fontWeight: 'bold',
    marginBottom: 20,
    marginTop: 10,
  },
  sectionSubtitle: {
    fontSize: 18,
    color: '#333',
    fontWeight: 'bold',
    marginBottom: 15,
    marginTop: 20,
  },
  
  // Dashboard
  dashboard: {
    marginBottom: 20,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  statCard: {
    width: (width - 60) / 2,
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 15,
    marginBottom: 15,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  statIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  statValue: {
    fontSize: 24,
    color: '#333',
    fontWeight: 'bold',
    marginBottom: 5,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  recentSection: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  reservationCard: {
    flexDirection: 'row',
    padding: 15,
    backgroundColor: '#F9F9F9',
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  reservationInfo: {
    flex: 1,
  },
  reservationName: {
    fontSize: 16,
    color: '#333',
    fontWeight: 'bold',
    marginBottom: 4,
  },
  reservationMovie: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  reservationDetails: {
    fontSize: 12,
    color: '#999',
  },
  reservationRight: {
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  reservationPrice: {
    fontSize: 16,
    color: '#FF6B35',
    fontWeight: 'bold',
    marginBottom: 8,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: 'bold',
  },
  
  // Movies
  form: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 15,
    marginBottom: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  editingBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFF3E0',
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
  },
  editingText: {
    fontSize: 14,
    color: '#F57C00',
    fontWeight: 'bold',
  },
  formSectionTitle: {
    fontSize: 16,
    color: '#333',
    fontWeight: 'bold',
    marginTop: 15,
    marginBottom: 15,
  },
  formRow: {
    flexDirection: 'row',
    marginBottom: 0,
  },
  formField: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    color: '#333',
    fontWeight: '600',
    marginBottom: 8,
  },
  required: {
    color: '#F44336',
  },
  input: {
    backgroundColor: '#F9F9F9',
    padding: 15,
    borderRadius: 10,
    color: '#333',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    fontSize: 14,
  },
  inputError: {
    borderColor: '#F44336',
    borderWidth: 2,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  toggleContainer: {
    flexDirection: 'row',
    marginBottom: 12,
    backgroundColor: '#F0F0F0',
    borderRadius: 8,
    padding: 3,
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 6,
    alignItems: 'center',
  },
  toggleButtonActive: {
    backgroundColor: '#FF6B35',
  },
  toggleButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  toggleButtonTextActive: {
    color: '#FFFFFF',
  },
  galleryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF3E0',
    borderWidth: 2,
    borderColor: '#FF6B35',
    borderStyle: 'dashed',
    borderRadius: 10,
    paddingVertical: 18,
    paddingHorizontal: 20,
    gap: 12,
  },
  galleryButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FF6B35',
  },
  selectedImage: {
    width: '100%',
    height: 150,
    borderRadius: 10,
    marginTop: 12,
  },
  errorText: {
    color: '#F44336',
    fontSize: 12,
    marginTop: 5,
  },
  helperText: {
    color: '#4CAF50',
    fontSize: 12,
    marginTop: 8,
    fontWeight: '600',
  },
  datePickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    padding: 15,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    gap: 10,
  },
  datePickerButtonText: {
    flex: 1,
    fontSize: 15,
    color: '#999',
  },
  datePickerButtonTextSelected: {
    color: '#333',
    fontWeight: '600',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 20,
  },
  previewButton: {
    flex: 1,
    backgroundColor: '#2196F3',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 15,
    borderRadius: 12,
    gap: 8,
  },
  previewButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#9E9E9E',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 15,
    borderRadius: 12,
    gap: 8,
  },
  cancelButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
  addButton: {
    flex: 1,
    backgroundColor: '#4CAF50',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 15,
    borderRadius: 12,
    gap: 8,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
  moviePreview: {
    backgroundColor: '#F9F9F9',
    borderRadius: 12,
    padding: 20,
    marginTop: 20,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  previewTitle: {
    fontSize: 16,
    color: '#333',
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
  },
  previewCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  previewCardImage: {
    width: '100%',
    height: 200,
  },
  noImagePlaceholder: {
    height: 200,
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  noImageText: {
    color: '#999',
    fontSize: 14,
    marginTop: 10,
  },
  previewInfo: {
    padding: 15,
  },
  previewMovieTitle: {
    fontSize: 18,
    color: '#333',
    fontWeight: 'bold',
    marginBottom: 5,
  },
  previewMovieGenre: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  previewMovieDetails: {
    fontSize: 12,
    color: '#999',
    marginBottom: 8,
  },
  previewMoviePrice: {
    fontSize: 16,
    color: '#4CAF50',
    fontWeight: 'bold',
    marginBottom: 8,
  },
  previewMovieRelease: {
    fontSize: 13,
    color: '#2196F3',
    fontWeight: '600',
    marginBottom: 10,
  },
  previewSynopsis: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  movieCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    padding: 15,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  movieBannerContainer: {
    width: 80,
    height: 120,
    borderRadius: 8,
    overflow: 'hidden',
    marginRight: 15,
  },
  movieBanner: {
    width: '100%',
    height: '100%',
  },
  noBannerPlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: '#F0F0F0',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  movieInfo: {
    flex: 1,
  },
  movieTitle: {
    fontSize: 16,
    color: '#333',
    fontWeight: 'bold',
    marginBottom: 4,
  },
  movieGenre: {
    fontSize: 13,
    color: '#666',
    marginBottom: 4,
  },
  movieDetailsRow: {
    marginBottom: 6,
  },
  movieDetails: {
    fontSize: 12,
    color: '#999',
  },
  moviePrice: {
    fontSize: 14,
    color: '#4CAF50',
    fontWeight: 'bold',
    marginBottom: 6,
  },
  movieReleaseDate: {
    fontSize: 12,
    color: '#2196F3',
    fontWeight: '600',
    marginBottom: 6,
  },
  trailerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 5,
    gap: 5,
  },
  trailerText: {
    color: '#4CAF50',
    fontSize: 11,
  },
  premiereBadge: {
    backgroundColor: '#FF6B35',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    marginTop: 8,
    alignSelf: 'flex-start',
  },
  premiereText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  sessionsInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    gap: 5,
  },
  sessionsText: {
    color: '#2196F3',
    fontSize: 11,
    fontWeight: '600',
  },
  movieActions: {
    justifyContent: 'space-around',
    marginLeft: 10,
  },
  editButton: {
    padding: 10,
    borderRadius: 8,
    backgroundColor: '#E3F2FD',
    marginBottom: 8,
  },
  deleteButton: {
    padding: 10,
    borderRadius: 8,
    backgroundColor: '#FFEBEE',
  },
  
  // Reservations
  reservationFullCard: {
    backgroundColor: '#FFFFFF',
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  reservationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  reservationHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  reservationHeaderTitle: {
    fontSize: 16,
    color: '#333',
    fontWeight: 'bold',
  },
  statusBadgeLarge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
  },
  statusTextLarge: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  reservationBody: {
    marginBottom: 15,
  },
  reservationInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    gap: 12,
  },
  reservationInfoText: {
    fontSize: 14,
    color: '#666',
  },
  reservationPriceText: {
    fontSize: 16,
    color: '#4CAF50',
    fontWeight: 'bold',
  },
  reservationActions: {
    flexDirection: 'row',
    gap: 10,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 10,
    gap: 6,
  },
  actionButtonPaid: {
    backgroundColor: '#4CAF50',
  },
  actionButtonCancel: {
    backgroundColor: '#F44336',
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: 'bold',
  },
  
  // Prices
  priceCategory: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 15,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  priceCategoryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 12,
  },
  priceCategoryTitle: {
    fontSize: 18,
    color: '#333',
    fontWeight: 'bold',
  },
  priceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  priceItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  priceItemName: {
    fontSize: 15,
    color: '#333',
    fontWeight: '500',
  },
  priceItemRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  priceSymbol: {
    fontSize: 16,
    color: '#666',
    fontWeight: 'bold',
  },
  priceInput: {
    backgroundColor: '#F9F9F9',
    padding: 12,
    borderRadius: 8,
    color: '#333',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    fontSize: 16,
    fontWeight: 'bold',
    minWidth: 90,
    textAlign: 'center',
  },
  saveButton: {
    backgroundColor: '#4CAF50',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 18,
    borderRadius: 12,
    gap: 10,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});


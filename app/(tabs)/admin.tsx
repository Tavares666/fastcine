import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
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

import { ThemedView } from '@/components/ThemedView';
import { currentMovies } from '@/lib/moviesData';

const { width } = Dimensions.get('window');

interface Movie {
  id: string;
  title: string;
  trailer: string;
  banner: string;
  trailerImage?: string; // Para imagem da galeria do trailer
  bannerImage?: string; // Para imagem da galeria do banner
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

export default function AdminScreen() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [movies, setMovies] = useState<Movie[]>(currentMovies);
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
  const [prices, setPrices] = useState({
    seat: 25.90,
    popcorn: 12.90,
    drink: 8.50
  });
  const [refreshing, setRefreshing] = useState(false);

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
    age_rating: 'L'
  });

  const [showPreview, setShowPreview] = useState(false);
  
  // Estados para controlar tipo de entrada (URL ou Galeria)
  const [bannerInputType, setBannerInputType] = useState<'url' | 'gallery'>('url');
  const [trailerInputType, setTrailerInputType] = useState<'url' | 'gallery'>('url');
  const [bannerImage, setBannerImage] = useState<string | null>(null);
  const [trailerImage, setTrailerImage] = useState<string | null>(null);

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
    // Simular refresh
    setTimeout(() => setRefreshing(false), 1000);
  };

  // Função para selecionar imagem da galeria
  const pickImage = async (type: 'banner' | 'trailer') => {
    try {
      // Solicitar permissão
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (permissionResult.granted === false) {
        Alert.alert('Permissão necessária', 'Precisamos de permissão para acessar a galeria de fotos.');
        return;
      }

      // Abrir galeria
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [9, 16], // Formato vertical 9:16 para todos
        quality: 0.8,
        allowsMultipleSelection: false,
        selectionLimit: 1,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        const selectedAsset = result.assets[0];
        
        // Validar se é uma imagem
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

  const addMovie = () => {
    if (!newMovie.title || !newMovie.price) {
      Alert.alert('Erro', 'Preencha todos os campos obrigatórios (Título e Preço)');
      return;
    }

    // Verificar se tem banner (URL ou galeria)
    if (!newMovie.banner && !bannerImage) {
      Alert.alert('Erro', 'Banner é obrigatório (URL ou Galeria)');
      return;
    }

    const movie: Movie = {
      id: Date.now().toString(),
      title: newMovie.title,
      trailer: newMovie.trailer,
      banner: newMovie.banner,
      trailerImage: trailerImage || undefined,
      bannerImage: bannerImage || undefined,
      synopsis: newMovie.synopsis,
      price: parseFloat(newMovie.price),
      duration: parseInt(newMovie.duration) || 120,
      genre: newMovie.genre.split(',').map(g => g.trim()).filter(g => g.length > 0),
      rating: 8.0,
      release_date: new Date().toISOString().split('T')[0],
      director: newMovie.director,
      cast: newMovie.cast.split(',').map(c => c.trim()).filter(c => c.length > 0),
      age_rating: newMovie.age_rating,
      is_3d: false,
      is_imax: false,
      is_premiere: true
    };

    setMovies([...movies, movie]);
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
      age_rating: 'L'
    });
    // Limpar imagens da galeria
    setBannerImage(null);
    setTrailerImage(null);
    setBannerInputType('url');
    setTrailerInputType('url');
    setShowPreview(false);
    Alert.alert('Sucesso', 'Filme adicionado com sucesso!');
  };

  const validateUrl = (url: string) => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  const previewMovie = () => {
    if (!newMovie.title) {
      Alert.alert('Erro', 'Digite o título do filme primeiro');
      return;
    }
    setShowPreview(!showPreview);
  };

  const deleteMovie = (id: string) => {
    Alert.alert(
      'Confirmar Exclusão',
      'Tem certeza que deseja excluir este filme?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Excluir', style: 'destructive', onPress: () => {
          setMovies(movies.filter(movie => movie.id !== id));
        }}
      ]
    );
  };

  const updateReservationStatus = (id: string, status: 'pending' | 'paid' | 'cancelled') => {
    setReservations(prev => prev.map(r => 
      r.id === id ? { ...r, status } : r
    ));
  };

  const updatePrices = () => {
    Alert.alert('Sucesso', 'Preços atualizados com sucesso!');
  };

  const renderDashboard = () => (
    <View style={styles.dashboard}>
      <Text style={styles.sectionTitle}>📊 Dashboard</Text>
      
      <View style={styles.statsGridCompact}>
        <TouchableOpacity style={styles.statCardCompact} onPress={() => Alert.alert('Filmes', `Total: ${dashboardStats.totalMovies} filmes em cartaz`)}>
          <Ionicons name="film-outline" size={24} color="#020035" />
          <Text style={styles.statValueCompact}>{dashboardStats.totalMovies}</Text>
          <Text style={styles.statLabelCompact}>Filmes</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.statCardCompact} onPress={() => Alert.alert('Reservas', `Total: ${dashboardStats.totalReservations} reservas`)}>
          <Ionicons name="ticket-outline" size={24} color="#020035" />
          <Text style={styles.statValueCompact}>{dashboardStats.totalReservations}</Text>
          <Text style={styles.statLabelCompact}>Reservas</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.statCardCompact} onPress={() => Alert.alert('Hoje', `${dashboardStats.todayReservations} reservas hoje`)}>
          <Ionicons name="today-outline" size={24} color="#020035" />
          <Text style={styles.statValueCompact}>{dashboardStats.todayReservations}</Text>
          <Text style={styles.statLabelCompact}>Hoje</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.statCardCompact} onPress={() => Alert.alert('Receita', `Total: R$ ${dashboardStats.totalRevenue.toFixed(2)}`)}>
          <Ionicons name="cash-outline" size={24} color="#020035" />
          <Text style={styles.statValueCompact}>R$ {dashboardStats.totalRevenue.toFixed(2)}</Text>
          <Text style={styles.statLabelCompact}>Receita</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.recentReservationsCompact}>
        <Text style={styles.sectionTitleCompact}>🎫 Reservas Recentes</Text>
        {reservations.slice(0, 3).map((reservation) => (
          <TouchableOpacity 
            key={reservation.id} 
            style={styles.reservationCardCompact}
            onPress={() => Alert.alert(
              'Detalhes da Reserva', 
              `Cliente: ${reservation.customerName}\nFilme: ${reservation.movieTitle}\nAssento: ${reservation.seatNumber}\nData: ${reservation.date} às ${reservation.time}\nValor: R$ ${reservation.totalPrice.toFixed(2)}\nStatus: ${reservation.status === 'paid' ? 'Pago' : reservation.status === 'pending' ? 'Pendente' : 'Cancelado'}`
            )}
          >
            <View style={styles.reservationInfoCompact}>
              <Text style={styles.reservationTitleCompact} numberOfLines={1}>
                {reservation.customerName}
              </Text>
              <Text style={styles.reservationDetailsCompact} numberOfLines={1}>
                {reservation.movieTitle} - Assento {reservation.seatNumber}
              </Text>
            </View>
            <View style={styles.reservationActionsCompact}>
              <View style={[
                styles.statusBadgeCompact,
                { backgroundColor: reservation.status === 'paid' ? '#34C759' : 
                                 reservation.status === 'pending' ? '#FF9500' : '#FF3B30' }
              ]}>
                <Text style={styles.statusTextCompact}>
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
      <Text style={styles.sectionTitle}>🎬 Gerenciar Filmes</Text>
      
      <View style={styles.addMovieForm}>
        <Text style={styles.formTitle}>Adicionar Novo Filme</Text>
        
        <View style={styles.formRow}>
          <TextInput
            style={[styles.input, { flex: 1, marginRight: 10 }]}
            placeholder="Título do filme"
            placeholderTextColor="#666"
            value={newMovie.title}
            onChangeText={(text) => setNewMovie({...newMovie, title: text})}
          />
          <TextInput
            style={[styles.input, { flex: 1, marginLeft: 10 }]}
            placeholder="Preço (R$)"
            placeholderTextColor="#666"
            value={newMovie.price}
            onChangeText={(text) => setNewMovie({...newMovie, price: text})}
            keyboardType="numeric"
          />
        </View>
        
        {/* Campo Trailer */}
        <View style={styles.fieldContainer}>
          <Text style={styles.fieldLabel}>Trailer</Text>
          
          {/* Toggle para escolher entre URL e Galeria */}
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
              placeholder="URL do trailer (YouTube, Vimeo, etc.)"
              placeholderTextColor="#666"
              value={newMovie.trailer}
              onChangeText={(text) => setNewMovie({...newMovie, trailer: text})}
            />
          ) : (
            <TouchableOpacity
              style={styles.galleryButton}
              onPress={() => pickImage('trailer')}
            >
              <Ionicons name="image-outline" size={20} color="#020035" />
              <Text style={styles.galleryButtonText}>
                {trailerImage ? 'Imagem selecionada' : 'Selecionar da Galeria'}
              </Text>
            </TouchableOpacity>
          )}

          {trailerImage && (
            <Image source={{ uri: trailerImage }} style={styles.selectedImage} />
          )}
          
          {newMovie.trailer.length > 0 && !validateUrl(newMovie.trailer) && trailerInputType === 'url' && (
            <Text style={styles.errorText}>⚠️ URL inválida</Text>
          )}
        </View>
        
        {/* Campo Banner */}
        <View style={styles.fieldContainer}>
          <Text style={styles.fieldLabel}>Banner <Text style={styles.required}>*</Text></Text>
          
          {/* Toggle para escolher entre URL e Galeria */}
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
              placeholder="URL do banner (imagem) - OBRIGATÓRIO"
              placeholderTextColor="#666"
              value={newMovie.banner}
              onChangeText={(text) => setNewMovie({...newMovie, banner: text})}
            />
          ) : (
            <TouchableOpacity
              style={styles.galleryButton}
              onPress={() => pickImage('banner')}
            >
              <Ionicons name="image-outline" size={20} color="#020035" />
              <Text style={styles.galleryButtonText}>
                {bannerImage ? 'Imagem selecionada' : 'Selecionar da Galeria'}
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
        
        {newMovie.banner && validateUrl(newMovie.banner) && (
          <View style={styles.imagePreview}>
            <Text style={styles.previewLabel}>📸 Preview do Banner:</Text>
            <Image 
              source={{ uri: newMovie.banner }} 
              style={styles.previewImage}
              resizeMode="cover"
            />
          </View>
        )}
        
        <View style={styles.formRow}>
          <TextInput
            style={[styles.input, { flex: 1, marginRight: 10 }]}
            placeholder="Duração (min)"
            placeholderTextColor="#666"
            value={newMovie.duration}
            onChangeText={(text) => setNewMovie({...newMovie, duration: text})}
            keyboardType="numeric"
          />
          <TextInput
            style={[styles.input, { flex: 1, marginLeft: 10 }]}
            placeholder="Classificação (L, 10, 12, 14, 16, 18)"
            placeholderTextColor="#666"
            value={newMovie.age_rating}
            onChangeText={(text) => setNewMovie({...newMovie, age_rating: text})}
          />
        </View>
        
        <TextInput
          style={styles.input}
          placeholder="Gêneros (separados por vírgula)"
          placeholderTextColor="#666"
          value={newMovie.genre}
          onChangeText={(text) => setNewMovie({...newMovie, genre: text})}
        />
        
        <TextInput
          style={styles.input}
          placeholder="Diretor"
          placeholderTextColor="#666"
          value={newMovie.director}
          onChangeText={(text) => setNewMovie({...newMovie, director: text})}
        />
        
        <TextInput
          style={styles.input}
          placeholder="Elenco (separados por vírgula)"
          placeholderTextColor="#666"
          value={newMovie.cast}
          onChangeText={(text) => setNewMovie({...newMovie, cast: text})}
        />
        
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Sinopse"
          placeholderTextColor="#666"
          value={newMovie.synopsis}
          onChangeText={(text) => setNewMovie({...newMovie, synopsis: text})}
          multiline
          numberOfLines={4}
        />
        
        <View style={styles.buttonRow}>
          <TouchableOpacity style={styles.previewButton} onPress={previewMovie}>
            <Ionicons name="eye-outline" size={20} color="#FFFFFF" />
            <Text style={styles.previewButtonText}>
              {showPreview ? 'Ocultar' : 'Preview'}
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.addButton} onPress={addMovie}>
            <Ionicons name="add-circle" size={20} color="#FFFFFF" />
            <Text style={styles.addButtonText}>Adicionar Filme</Text>
          </TouchableOpacity>
        </View>

        {showPreview && (
          <View style={styles.moviePreview}>
            <Text style={styles.previewTitle}>🎬 Preview do Filme</Text>
            <View style={styles.previewCard}>
              {newMovie.banner && validateUrl(newMovie.banner) ? (
                <Image source={{ uri: newMovie.banner }} style={styles.previewCardImage} />
              ) : (
                <View style={styles.noImagePlaceholder}>
                  <Ionicons name="image-outline" size={40} color="#666" />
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
                  {newMovie.duration || '120'}min • {newMovie.age_rating} • R$ {newMovie.price || '0,00'}
                </Text>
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

      <Text style={styles.sectionTitle}>📋 Filmes Cadastrados</Text>
      
      {movies.map((movie) => (
        <View key={movie.id} style={styles.movieCard}>
          <View style={styles.movieBannerContainer}>
            {movie.banner ? (
              <Image source={{ uri: movie.banner }} style={styles.movieBanner} />
            ) : (
              <View style={styles.noBannerPlaceholder}>
                <Ionicons name="image-outline" size={30} color="#666" />
              </View>
            )}
          </View>
          
          <View style={styles.movieInfo}>
            <Text style={styles.movieTitle}>{movie.title}</Text>
            <Text style={styles.movieGenre}>{movie.genre.join(' • ')}</Text>
            <Text style={styles.movieDetails}>
              {movie.duration}min • {movie.age_rating} • R$ {movie.price.toFixed(2)}
            </Text>
            
            {movie.trailer && (
              <View style={styles.trailerInfo}>
                <Ionicons name="play-circle-outline" size={16} color="#FF6B35" />
                <Text style={styles.trailerText}>Trailer disponível</Text>
              </View>
            )}
            
            {movie.is_premiere && (
              <View style={styles.premiereBadge}>
                <Text style={styles.premiereText}>ESTREIA</Text>
              </View>
            )}
          </View>
          
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => deleteMovie(movie.id)}
          >
            <Ionicons name="trash-outline" size={20} color="#FF3B30" />
          </TouchableOpacity>
        </View>
      ))}
    </View>
  );

  const renderReservations = () => (
    <View>
      <Text style={styles.sectionTitle}>🎫 Gerenciar Reservas</Text>
      
      {reservations.map((reservation) => (
        <View key={reservation.id} style={styles.reservationCard}>
          <View style={styles.reservationInfo}>
            <Text style={styles.reservationTitle}>
              {reservation.customerName}
            </Text>
            <Text style={styles.reservationDetails}>
              {reservation.movieTitle} - Assento {reservation.seatNumber}
            </Text>
            <Text style={styles.reservationTime}>
              {reservation.date} às {reservation.time}
            </Text>
          </View>
          <View style={styles.reservationActions}>
            <Text style={styles.reservationPrice}>
              R$ {reservation.totalPrice.toFixed(2)}
            </Text>
            <View style={styles.statusButtons}>
              <TouchableOpacity
                style={[styles.statusButton, { backgroundColor: '#34C759' }]}
                onPress={() => updateReservationStatus(reservation.id, 'paid')}
              >
                <Text style={styles.statusButtonText}>Pago</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.statusButton, { backgroundColor: '#FF3B30' }]}
                onPress={() => updateReservationStatus(reservation.id, 'cancelled')}
              >
                <Text style={styles.statusButtonText}>Cancelar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      ))}
    </View>
  );

  const renderPrices = () => (
    <View>
      <Text style={styles.sectionTitle}>💰 Configurar Preços</Text>
      
      <View style={styles.priceSection}>
        <View style={styles.priceItem}>
          <Ionicons name="ticket-outline" size={24} color="#FF6B35" />
          <View style={styles.priceInfo}>
            <Text style={styles.priceLabel}>Preço do Ingresso</Text>
            <TextInput
              style={styles.priceInput}
              value={prices.seat.toString()}
              onChangeText={(text) => setPrices({...prices, seat: parseFloat(text) || 0})}
              keyboardType="numeric"
            />
          </View>
        </View>
        
        <View style={styles.priceItem}>
          <Ionicons name="restaurant-outline" size={24} color="#FF6B35" />
          <View style={styles.priceInfo}>
            <Text style={styles.priceLabel}>Preço da Pipoca</Text>
            <TextInput
              style={styles.priceInput}
              value={prices.popcorn.toString()}
              onChangeText={(text) => setPrices({...prices, popcorn: parseFloat(text) || 0})}
              keyboardType="numeric"
            />
          </View>
        </View>
        
        <View style={styles.priceItem}>
          <Ionicons name="wine-outline" size={24} color="#FF6B35" />
          <View style={styles.priceInfo}>
            <Text style={styles.priceLabel}>Preço do Refrigerante</Text>
            <TextInput
              style={styles.priceInput}
              value={prices.drink.toString()}
              onChangeText={(text) => setPrices({...prices, drink: parseFloat(text) || 0})}
              keyboardType="numeric"
            />
          </View>
        </View>
      </View>
      
      <TouchableOpacity style={styles.updateButton} onPress={updatePrices}>
        <Ionicons name="checkmark-circle" size={20} color="#FFFFFF" />
        <Text style={styles.updateButtonText}>Atualizar Preços</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <ThemedView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#020035" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🎬 Painel Administrativo</Text>
        <Text style={styles.headerSubtitle}>Fastcine</Text>
      </View>

      {/* Navigation Tabs */}
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.tabContainer}
      >
        {[
          { key: 'dashboard', label: 'Dashboard', icon: 'grid-outline' },
          { key: 'movies', label: 'Filmes', icon: 'film-outline' },
          { key: 'reservations', label: 'Reservas', icon: 'ticket-outline' },
          { key: 'prices', label: 'Preços', icon: 'cash-outline' }
        ].map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tab, activeTab === tab.key && styles.activeTab]}
            onPress={() => setActiveTab(tab.key)}
          >
            <Ionicons 
              name={tab.icon as any} 
              size={20} 
              color={activeTab === tab.key ? '#fff' : '#888'} 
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
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'rgba(2, 0, 53, 0.9)',
  },
  header: {
    padding: 20,
    paddingTop: StatusBar.currentHeight  + 10,
    backgroundColor: '#1A1F3A',
  },
  headerTitle: {
    fontSize: 24,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#888',
    marginTop: 2,
  },
  tabContainer: {
    backgroundColor: '#1A1F3A',
    maxHeight: 60,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    marginRight: 10,
    borderRadius: 20,
    backgroundColor: '#2A2F4A',
  },
  activeTab: {
    backgroundColor: '#FF6B35',
  },
  tabText: {
    color: '#888',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  activeTabText: {
    color: '#FFFFFF',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  sectionTitle: {
    fontSize: 20,
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginBottom: 20,
  },
  dashboard: {
    marginBottom: 20,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 15,
    marginBottom: 30,
  },
  statCard: {
    width: (width - 60) / 2,
    backgroundColor: '#1A1F3A',
    padding: 20,
    borderRadius: 15,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginTop: 10,
  },
  statLabel: {
    fontSize: 12,
    color: '#888',
    marginTop: 5,
    textAlign: 'center',
  },
  recentReservations: {
    marginTop: 20,
  },
  reservationCard: {
    backgroundColor: '#1A1F3A',
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  reservationInfo: {
    flex: 1,
  },
  reservationTitle: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginBottom: 4,
  },
  reservationDetails: {
    fontSize: 14,
    color: '#888',
    marginBottom: 2,
  },
  reservationTime: {
    fontSize: 12,
    color: '#666',
  },
  reservationActions: {
    alignItems: 'flex-end',
  },
  reservationPrice: {
    fontSize: 16,
    color: '#FF6B35',
    fontWeight: 'bold',
    marginBottom: 8,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  statusButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  statusButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
  },
  statusButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  addMovieForm: {
    backgroundColor: '#1A1F3A',
    padding: 20,
    borderRadius: 15,
    marginBottom: 30,
  },
  formTitle: {
    fontSize: 18,
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginBottom: 20,
  },
  formRow: {
    flexDirection: 'row',
    marginBottom: 15,
  },
  input: {
    backgroundColor: '#2A2F4A',
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    color: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#333',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  addButton: {
    backgroundColor: '#FF6B35',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 15,
    borderRadius: 25,
    gap: 10,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  movieCard: {
    backgroundColor: '#1A1F3A',
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  movieInfo: {
    flex: 1,
  },
  movieTitle: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginBottom: 4,
  },
  movieGenre: {
    fontSize: 14,
    color: '#888',
    marginBottom: 4,
  },
  movieDetails: {
    fontSize: 12,
    color: '#666',
  },
  premiereBadge: {
    backgroundColor: '#FF6B35',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    marginTop: 8,
    alignSelf: 'flex-start',
  },
  premiereText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  deleteButton: {
    padding: 10,
  },
  priceSection: {
    backgroundColor: '#1A1F3A',
    padding: 20,
    borderRadius: 15,
    marginBottom: 20,
  },
  priceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  priceInfo: {
    flex: 1,
    marginLeft: 15,
  },
  priceLabel: {
    fontSize: 16,
    color: '#FFFFFF',
    marginBottom: 8,
  },
  priceInput: {
    backgroundColor: '#2A2F4A',
    padding: 12,
    borderRadius: 8,
    color: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#333',
    textAlign: 'center',
    fontSize: 16,
    fontWeight: 'bold',
  },
  updateButton: {
    backgroundColor: '#007AFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 15,
    borderRadius: 25,
    gap: 10,
  },
  updateButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  // Novos estilos para preview e banners
  inputError: {
    borderColor: '#FF3B30',
    borderWidth: 2,
  },
  errorText: {
    color: '#FF3B30',
    fontSize: 12,
    marginTop: -10,
    marginBottom: 10,
    marginLeft: 5,
  },
  imagePreview: {
    marginBottom: 15,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: '#2A2F4A',
  },
  previewLabel: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 10,
    paddingHorizontal: 15,
    paddingTop: 15,
  },
  previewImage: {
    width: '100%',
    height: 150,
    borderRadius: 8,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 15,
    marginBottom: 20,
  },
  previewButton: {
    backgroundColor: '#007AFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 15,
    borderRadius: 25,
    flex: 1,
    gap: 10,
  },
  previewButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  moviePreview: {
    backgroundColor: '#2A2F4A',
    borderRadius: 15,
    padding: 20,
    marginTop: 20,
  },
  previewTitle: {
    fontSize: 18,
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
  },
  previewCard: {
    backgroundColor: '#1A1F3A',
    borderRadius: 12,
    overflow: 'hidden',
  },
  previewCardImage: {
    width: '100%',
    height: 200,
  },
  noImagePlaceholder: {
    height: 200,
    backgroundColor: '#333',
    justifyContent: 'center',
    alignItems: 'center',
  },
  noImageText: {
    color: '#666',
    fontSize: 14,
    marginTop: 10,
  },
  previewInfo: {
    padding: 15,
  },
  previewMovieTitle: {
    fontSize: 18,
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginBottom: 5,
  },
  previewMovieGenre: {
    fontSize: 14,
    color: '#888',
    marginBottom: 5,
  },
  previewMovieDetails: {
    fontSize: 12,
    color: '#666',
    marginBottom: 10,
  },
  previewSynopsis: {
    fontSize: 14,
    color: '#ccc',
    lineHeight: 20,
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
    backgroundColor: '#333',
    justifyContent: 'center',
    alignItems: 'center',
  },
  trailerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 5,
  },
  trailerText: {
    color: '#FF6B35',
    fontSize: 12,
    marginLeft: 5,
  },
  // Novos estilos para galeria
  fieldContainer: {
    marginBottom: 15,
  },
  fieldLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#020035',
    marginBottom: 8,
  },
  required: {
    color: '#e74c3c',
  },
  toggleContainer: {
    flexDirection: 'row',
    marginBottom: 10,
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    padding: 2,
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    alignItems: 'center',
  },
  toggleButtonActive: {
    backgroundColor: '#020035',
  },
  toggleButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
  },
  toggleButtonTextActive: {
    color: '#ffffff',
  },
  galleryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f8f9fa',
    borderWidth: 2,
    borderColor: '#020035',
    borderStyle: 'dashed',
    borderRadius: 8,
    paddingVertical: 15,
    paddingHorizontal: 20,
    marginBottom: 10,
  },
  galleryButtonText: {
    marginLeft: 8,
    fontSize: 14,
    fontWeight: '500',
    color: '#020035',
  },
  selectedImage: {
    width: '100%',
    height: 120,
    borderRadius: 8,
    marginTop: 10,
  },
  // Estilos para dashboard compacto
  statsGridCompact: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  statCardCompact: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    width: '48%',
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  statValueCompact: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#020035',
    marginTop: 4,
  },
  statLabelCompact: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
    textAlign: 'center',
  },
  recentReservationsCompact: {
    marginTop: 10,
  },
  sectionTitleCompact: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 10,
  },
  reservationCardCompact: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  reservationInfoCompact: {
    flex: 1,
  },
  reservationTitleCompact: {
    fontSize: 14,
    fontWeight: '600',
    color: '#020035',
  },
  reservationDetailsCompact: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  reservationActionsCompact: {
    alignItems: 'flex-end',
  },
  statusBadgeCompact: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    minWidth: 60,
    alignItems: 'center',
  },
  statusTextCompact: {
    fontSize: 10,
    fontWeight: '600',
    color: '#ffffff',
  },
});
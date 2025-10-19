import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  Alert,
  Dimensions,
  ScrollView,
  Share,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';

import { ThemedView } from '@/components/ThemedView';
import { currentMovies, showtimes } from '@/lib/moviesData';

const { width, height } = Dimensions.get('window');

export default function FilmeScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  
  const movie = currentMovies.find(m => m.id === id);

  if (!movie) {
    return (
      <ThemedView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#1A1A1A" />
        <View style={styles.errorContainer}>
          <Ionicons name="film-outline" size={64} color="#666" />
          <Text style={styles.errorTitle}>Filme não encontrado</Text>
          <Text style={styles.errorText}>O filme que você está procurando não existe.</Text>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Text style={styles.backButtonText}>Voltar</Text>
          </TouchableOpacity>
        </View>
      </ThemedView>
    );
  }

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Confira ${movie.title} no CinemaMax! 🎬\n\n${movie.synopsis}\n\nIngressos a partir de R$ ${movie.price.toFixed(2)}`,
        title: movie.title,
      });
    } catch (error) {
      console.error('Erro ao compartilhar:', error);
    }
  };

  const handleBookTicket = () => {
    router.push({
      pathname: '/seats',
      params: {
        movieId: movie.id,
        movieTitle: movie.title,
        price: movie.price.toString()
      }
    });
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}min`;
  };

  return (
    <ThemedView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1A1A1A" />
      
      {/* Header com imagem de fundo */}
      <View style={styles.header}>
        <Image
          source={{ uri: movie.banner_url }}
          style={styles.backgroundImage}
          contentFit="cover"
        />
        <View style={styles.headerOverlay} />
        
        {/* Botões do header */}
        <View style={styles.headerButtons}>
          <TouchableOpacity 
            style={styles.headerButton}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.headerButton}
            onPress={handleShare}
          >
            <Ionicons name="share-outline" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        {/* Badges */}
        <View style={styles.badgesContainer}>
          {movie.is_premiere && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>ESTREIA</Text>
            </View>
          )}
          {movie.is_3d && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>3D</Text>
            </View>
          )}
          {movie.is_imax && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>IMAX</Text>
            </View>
          )}
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Informações principais */}
        <View style={styles.movieInfo}>
          <Text style={styles.movieTitle}>{movie.title}</Text>
          <Text style={styles.movieGenre}>{movie.genre.join(' • ')}</Text>
          
          <View style={styles.movieMeta}>
            <View style={styles.metaItem}>
              <Ionicons name="star" size={16} color="#FFD700" />
              <Text style={styles.metaText}>{movie.rating}/10</Text>
            </View>
            <View style={styles.metaItem}>
              <Ionicons name="time-outline" size={16} color="#888" />
              <Text style={styles.metaText}>{formatDuration(movie.duration)}</Text>
            </View>
            <View style={styles.metaItem}>
              <Ionicons name="person-outline" size={16} color="#888" />
              <Text style={styles.metaText}>{movie.age_rating}</Text>
            </View>
          </View>

          {/* Botão de Trailer */}
          <TouchableOpacity 
            style={styles.trailerButton}
            onPress={() => {
              Alert.alert('Trailer', `Abrindo trailer de ${movie.title}`);
            }}
          >
            <Ionicons name="play" size={20} color="#FFFFFF" />
            <Text style={styles.trailerButtonText}>Assistir Trailer</Text>
          </TouchableOpacity>
        </View>

        {/* Sinopse */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Sinopse</Text>
          <Text style={styles.synopsis}>{movie.synopsis}</Text>
        </View>

        {/* Informações técnicas */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Informações</Text>
          <View style={styles.infoGrid}>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Diretor</Text>
              <Text style={styles.infoValue}>{movie.director}</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Data de Lançamento</Text>
              <Text style={styles.infoValue}>
                {new Date(movie.release_date).toLocaleDateString('pt-BR')}
              </Text>
            </View>
          </View>
          
          <View style={styles.castContainer}>
            <Text style={styles.castTitle}>Elenco Principal</Text>
            <Text style={styles.castText}>{movie.cast.join(', ')}</Text>
          </View>
        </View>

        {/* Horários */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Horários Disponíveis</Text>
          <View style={styles.showtimesGrid}>
            {showtimes.map((time) => (
              <TouchableOpacity
                key={time}
                style={styles.showtimeButton}
                onPress={() => {
                  router.push({
                    pathname: '/seats',
                    params: {
                      movieId: movie.id,
                      movieTitle: movie.title,
                      showtime: time,
                      price: movie.price.toString()
                    }
                  });
                }}
              >
                <Text style={styles.showtimeText}>{time}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Botão de reserva fixo */}
        <View style={styles.bookSection}>
          <View style={styles.priceContainer}>
            <Text style={styles.priceLabel}>A partir de</Text>
            <Text style={styles.priceValue}>R$ {movie.price.toFixed(2)}</Text>
          </View>
          <TouchableOpacity 
            style={styles.bookButton}
            onPress={handleBookTicket}
          >
            <Ionicons name="ticket" size={20} color="#FFFFFF" />
            <Text style={styles.bookButtonText}>Reservar Ingresso</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1A1A1A',
  },
  header: {
    height: height * 0.4,
    position: 'relative',
  },
  backgroundImage: {
    width: '100%',
    height: '100%',
  },
  headerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  headerButtons: {
    position: 'absolute',
    top: (StatusBar.currentHeight || 0) + 10,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgesContainer: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    flexDirection: 'row',
    gap: 10,
  },
  badge: {
    backgroundColor: '#DC2626',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
    marginTop: -50,
    backgroundColor: '#1A1A1A',
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
  },
  movieInfo: {
    padding: 20,
    paddingTop: 30,
  },
  movieTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  movieGenre: {
    fontSize: 16,
    color: '#888',
    marginBottom: 15,
  },
  movieMeta: {
    flexDirection: 'row',
    gap: 20,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  metaText: {
    color: '#FFFFFF',
    fontSize: 14,
  },
  trailerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FF6B35',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    marginTop: 15,
    alignSelf: 'flex-start',
    gap: 8,
  },
  trailerButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 15,
  },
  synopsis: {
    fontSize: 16,
    lineHeight: 24,
    color: '#CCC',
  },
  infoGrid: {
    flexDirection: 'row',
    gap: 20,
    marginBottom: 20,
  },
  infoItem: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 14,
    color: '#888',
    marginBottom: 5,
  },
  infoValue: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  castContainer: {
    marginTop: 10,
  },
  castTitle: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '600',
    marginBottom: 8,
  },
  castText: {
    fontSize: 14,
    color: '#CCC',
    lineHeight: 20,
  },
  showtimesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  showtimeButton: {
    backgroundColor: '#1A1F3A',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: '#333',
  },
  showtimeText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  bookSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    backgroundColor: '#1A1F3A',
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 15,
  },
  priceContainer: {
    flex: 1,
  },
  priceLabel: {
    fontSize: 14,
    color: '#888',
    marginBottom: 5,
  },
  priceValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FF6B35',
  },
  bookButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FF6B35',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 25,
    gap: 8,
  },
  bookButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 20,
    marginBottom: 10,
  },
  errorText: {
    fontSize: 16,
    color: '#888',
    textAlign: 'center',
    marginBottom: 30,
  },
  backButton: {
    backgroundColor: '#FF6B35',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 25,
  },
  backButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient as ExpoLinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  Dimensions,
  Image,
  ScrollView,
  StatusBar,
  StyleSheet,
  TouchableOpacity,
  View
} from 'react-native';

import MovieHeroInfo from '@/components/MovieHeroInfo';
import { ThemedText } from '@/components/ThemedText';
import { useAuth } from '@/lib/auth-context';

const { width } = Dimensions.get('window');

// Configurações do cinema
const TOTAL_SEATS = 100; // Total de poltronas
const SEATS_PER_ROW = 10; // Quantidade de assentos por fileira
const TOTAL_ROWS = Math.ceil(TOTAL_SEATS / SEATS_PER_ROW); // Calcula automaticamente as fileiras necessárias


interface Seat {
  id: number;
  row: string;
  number: number;
  isOccupied: boolean;
  isSelected: boolean;
  isPremium?: boolean;
}

export default function SeatsScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { 
    movieId, 
    movieTitle, 
    showtime, 
    price,
    horarios,
    availableDates,
    moviePoster,
    movieDescription,
    movieClassification,
    movieStatus,
    movieDuration,
    movieGenre,
    movieDirector,
    movieCast,
    movieRating,
    movieYear,
    trailer,
  } = useLocalSearchParams();
  // Parse seguro de params potencialmente string[]
  // Estados das etapas
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedSeats, setSelectedSeats] = useState<number[]>([]);
  const [popcornQuantity, setPopcornQuantity] = useState(0);
  const [drinkQuantity, setDrinkQuantity] = useState(0);
  const [seats, setSeats] = useState<Seat[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedDate, setSelectedDate] = useState(0);
  const [selectedTime, setSelectedTime] = useState(0);
  const parsedDates: string[] = (() => {
    try {
      const arr = availableDates ? JSON.parse(availableDates as string) : null;
      if (Array.isArray(arr) && arr.every(v => typeof v === 'string')) return arr as string[];
      return ['HOJE','AMANHÃ','QUA 25','QUI 26','SEX 27'];
    } catch {
      return ['HOJE','AMANHÃ','QUA 25','QUI 26','SEX 27'];
    }
  })();

  const parsedHorarios: string[] = (() => {
    try {
      const arr = horarios ? JSON.parse(horarios as string) : null;
      if (Array.isArray(arr) && arr.every(v => typeof v === 'string')) return arr as string[];
      return ['14:30', '16:00', '18:30', '20:00', '22:30'];
    } catch {
      return ['14:30', '16:00', '18:30', '20:00', '22:30'];
    }
  })();

  // Dados do filme vindos via parâmetros
  const movie = {
    id: movieId,
    title: movieTitle || 'Filme Demonstração',
    duration: parseInt(movieDuration as string) || 120,
    age_rating: movieClassification || '14',
    genre: movieGenre ? (movieGenre as string).split(',') : ['Ação', 'Aventura'],
    price: parseFloat(price as string) || 25.90,
    director: movieDirector || 'Diretor',
    cast: movieCast ? (movieCast as string).split(',') : ['Elenco'],
    release_year: movieYear || '2024',
    rating: parseFloat(movieRating as string) || 8.5,
    synopsis: movieDescription || 'Sinopse do filme não disponível.',
    trailer_url: trailer as string,
    poster_url: moviePoster || 'https://example.com/poster.jpg',
    cartaz: moviePoster ? { uri: moviePoster as string } : null,
    is_3d: true,
    is_imax: false,
    is_premiere: movieStatus === 'PRÉ-ESTREIA',
    languages: ['Português', 'Inglês'],
    subtitles: ['Português', 'Inglês']
  };
  useEffect(() => {
    if (!user) {
      Alert.alert('Erro', 'Usuário não autenticado', [
        { text: 'OK', onPress: () => router.push('/auth/login') }
      ]);
      return;
    }
    generateSeats();
    checkSeatAvailability();
  }, [user]);

  const generateSeats = () => {
    const newSeats: Seat[] = [];
    let seatCounter = 1; // Contador sequencial para todos os assentos
    
    for (let rowIndex = 0; rowIndex < TOTAL_ROWS; rowIndex++) {
      const row = String.fromCharCode(65 + rowIndex); // 'A', 'B', 'C', etc.
      for (let colIndex = 1; colIndex <= SEATS_PER_ROW; colIndex++) {
        newSeats.push({
          id: seatCounter,
          row,
          number: colIndex,
          isOccupied: false, // Inicialmente todos disponíveis
          isSelected: false,
          isPremium: rowIndex >= 3 && rowIndex <= 6 // Fileiras D, E, F, G são premium (centro)
        });
        seatCounter++;
      }
    }
    
    setSeats(newSeats);
  };

  const checkSeatAvailability = async () => {
    try {
      // Simulação de alguns assentos ocupados para demonstração
      const occupiedSeats = new Set<number>();
      
      // Simular alguns assentos ocupados aleatoriamente
      for (let i = 0; i < 15; i++) {
        occupiedSeats.add(Math.floor(Math.random() * (TOTAL_ROWS * SEATS_PER_ROW)) + 1);
      }

      // Marcar assentos ocupados
      setSeats(prev => prev.map(seat => ({
        ...seat,
        isOccupied: occupiedSeats.has(seat.id)
      })));
    } catch (error) {
      console.error('Erro ao verificar disponibilidade:', error);
    }
  };

  const toggleSeat = (seatId: number) => {
    const seat = seats.find(s => s.id === seatId);
    if (!seat || seat.isOccupied) return;

    setSelectedSeats(prev => {
      if (prev.includes(seatId)) {
        return prev.filter(id => id !== seatId);
      } else {
        return [...prev, seatId];
      }
    });
  };

  const calculateSeatPrice = (seatId: number) => {
    const seat = seats.find(s => s.id === seatId);
    if (!seat) return 0;
    
    const basePrice = movie.price;
    return seat.isPremium ? basePrice * 1.5 : basePrice;
  };

  const calculateTotal = () => {
    const seatTotal = selectedSeats.reduce((total, seatId) => total + calculateSeatPrice(seatId), 0);
    const popcornPrice = popcornQuantity * 12.90;
    const drinkPrice = drinkQuantity * 8.50;
    return seatTotal + popcornPrice + drinkPrice;
  };

  // Formata duração (ex.: 2h 10min)
  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}min`;
  };

  // Funções de navegação entre etapas
  const nextStep = () => {
    if (currentStep < 4) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleCheckout = async () => {
    if (selectedSeats.length === 0) {
      Alert.alert('Erro', 'Selecione pelo menos um assento');
      return;
    }

    if (!user) {
      Alert.alert('Erro', 'Usuário não autenticado');
      return;
    }

    setIsLoading(true);

    try {
      // Simulação de criação de reserva
      console.log('Criando reserva para assentos:', selectedSeats);
      
      // Simular delay de processamento
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Redirecionar para pagamento
      const seatNumbersText = selectedSeats.map(s => s.toString()).join(',');
      const reservationId = `demo-${Date.now()}`;
      
      router.push({
        pathname: '/payment',
        params: {
          reservationId,
          amount: calculateTotal().toString(),
          movieTitle: movie.title,
          seatNumbers: seatNumbersText,
        }
      });

    } catch (error) {
      Alert.alert('Erro', 'Erro ao criar reserva');
    } finally {
      setIsLoading(false);
    }
  };

  // Renderizar indicador de progresso
  const renderProgressIndicator = () => {
    const steps = [
      { number: 1, title: 'Filme' },
      { number: 2, title: 'Assentos' },
      { number: 3, title: 'Concessões' },
      { number: 4, title: 'Confirmação' }
    ];

    return (
      <View style={styles.progressContainer}>
        {steps.map((step, index) => (
          <View key={step.number} style={styles.progressStep}>
            <View style={[
              styles.progressCircle,
              currentStep >= step.number && styles.progressCircleActive
            ]}>
              <ThemedText style={[
                styles.progressNumber,
                currentStep >= step.number && styles.progressNumberActive
              ]}>
                {step.number}
              </ThemedText>
            </View>
            <ThemedText style={[
              styles.progressTitle,
              currentStep >= step.number && styles.progressTitleActive
            ]}>
              {step.title}
            </ThemedText>
            {index < steps.length - 1 && (
              <View style={[
                styles.progressLine,
                currentStep > step.number && styles.progressLineActive
              ]} />
            )}
          </View>
        ))}
      </View>
    );
  };
  const back_step = () => {
    if (currentStep === 1) {
      router.back();
    } else {
      setCurrentStep(currentStep - 1);
    }
  };
  const renderSeat = (seat: Seat) => {
    const isSelected = selectedSeats.includes(seat.id);
    const seatPrice = calculateSeatPrice(seat.id);
    
    return (
      <TouchableOpacity
        key={seat.id}
        style={[
          styles.seat,
          seat.isOccupied && styles.seatOccupied,
          isSelected && styles.seatSelected,
          seat.isPremium && styles.seatPremium
        ]}
        onPress={() => toggleSeat(seat.id)}
        disabled={seat.isOccupied}
      >
        <ThemedText style={[
          styles.seatNumber,
          seat.isOccupied && styles.seatNumberOccupied,
          isSelected && styles.seatNumberSelected
        ]}>
          {seat.number}
        </ThemedText>
        {seat.isPremium && !seat.isOccupied && !isSelected && (
          <ThemedText style={styles.premiumLabel}>★</ThemedText>
        )}
      </TouchableOpacity>
    );
  };

  // Etapa 1: Informações do filme e seleção de data/horário
  const renderStep1 = () => (
    <ScrollView style={styles.stepContent} showsVerticalScrollIndicator={false}>
      <MovieHeroInfo
        imageUri={movie.cartaz ? (movie.cartaz as any).uri : String(movie.poster_url)}
        trailerUrl={movie.trailer_url as string}
        isPremiere={movie.is_premiere}  
        is3d={movie.is_3d}
        isImax={movie.is_imax}
        title={typeof movie.title === 'string' ? (movie.title as string) : Array.isArray(movie.title) ? (movie.title as string[])[0] : ''}
        genres={movie.genre}
        rating={movie.rating}
        duration={movie.duration}
        ageRating={typeof movie.age_rating === 'string' ? (movie.age_rating as string) : Array.isArray(movie.age_rating) ? (movie.age_rating as string[])[0] : ''}
        director={typeof movie.director === 'string' ? (movie.director as string) : Array.isArray(movie.director) ? (movie.director as string[])[0] : ''}
        price={movie.price}
        onPressTrailer={() => Alert.alert('Trailer', `Abrindo trailer de ${movie.title}`)}
        synopsis={typeof movie.synopsis === 'string' ? (movie.synopsis as string) : Array.isArray(movie.synopsis) ? (movie.synopsis as string[])[0] : ''}
        releaseDate={typeof movie.release_year === 'string' ? (movie.release_year as string) : Array.isArray(movie.release_year) ? (movie.release_year as string[])[0] : ''}
        cast={movie.cast as string[]}
      />
     

      {/* Seleção de data */}
      <View style={styles.dateContainer}>
        <ThemedText style={styles.sectionTitle}>Selecionar Data</ThemedText>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {parsedDates.map((date, index) => (
            <TouchableOpacity 
              key={index}
              style={[
                styles.dateButton,
                index === selectedDate && styles.dateButtonSelected
              ]}
              onPress={() => setSelectedDate(index)}
            >
              <ThemedText style={[
                styles.dateText,
                index === selectedDate && styles.dateTextSelected
              ]}>
                {date}
              </ThemedText>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Seleção de horário */}
      <View style={styles.timeContainer}>
        <ThemedText style={styles.sectionTitle}>Selecionar Horário</ThemedText>
        <View style={styles.timeGrid}>
          {parsedHorarios.map((time, index) => (
            <TouchableOpacity 
              key={index}
              style={[
                styles.timeButton,
                index === selectedTime && styles.timeButtonSelected
              ]}
              onPress={() => setSelectedTime(index)}
            >
              <ThemedText style={[
                styles.timeText,
                index === selectedTime && styles.timeTextSelected
              ]}>
                {time}
              </ThemedText>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </ScrollView>
  );

  // Etapa 2: Seleção de assentos
  const renderStep2 = () => (
    <ScrollView style={styles.stepContent} showsVerticalScrollIndicator={false}>
      {/* Screen */}
      <View style={styles.screenContainer}>
        <View style={styles.screen}>
          <ThemedText style={styles.screenText}>TELA</ThemedText>
        </View>
        <ThemedText style={styles.screenSubtext}>Toque nos assentos para selecionar</ThemedText>
      </View>

      {/* Seats Layout */}
      <View style={styles.seatsContainer}>
        {Array.from({ length: TOTAL_ROWS }, (_, rowIndex) => (
          <View key={rowIndex} style={styles.row}>
            <ThemedText style={styles.rowLabel}>
              {String.fromCharCode(65 + rowIndex)}
            </ThemedText>
            <View style={styles.seatsRow}>
              {Array.from({ length: SEATS_PER_ROW }, (_, colIndex) => {
                const seat = seats.find(s => s.row === String.fromCharCode(65 + rowIndex) && s.number === colIndex + 1);
                if (!seat) return null;
                return renderSeat(seat);
              })}
            </View>
          </View>
        ))}
      </View>

      {/* Legend */}
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendBox, styles.seatAvailableLegend]} />
          <ThemedText style={styles.legendText}>Disponível</ThemedText>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendBox, styles.seatSelectedLegend]} />
          <ThemedText style={styles.legendText}>Selecionado</ThemedText>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendBox, styles.seatOccupiedLegend]} />
          <ThemedText style={styles.legendText}>Ocupado</ThemedText>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendBox, styles.seatPremiumLegend]} />
          <ThemedText style={styles.legendText}>Premium</ThemedText>
        </View>
      </View>
    </ScrollView>
  );

  // Etapa 3: Seleção de concessões
  const renderStep3 = () => (
    <ScrollView style={styles.stepContent} showsVerticalScrollIndicator={false}>
      <View style={styles.concessionsSection}>
        <ThemedText style={styles.sectionTitle}>🍿 Concessões</ThemedText>
        
        {/* Popcorn */}
        <View style={styles.concessionItem}>
          <View style={styles.concessionInfo}>
            <ThemedText style={styles.concessionName}>Pipoca Grande</ThemedText>
            <ThemedText style={styles.concessionPrice}>R$ 12,90</ThemedText>
          </View>
          <View style={styles.concessionControls}>
            <TouchableOpacity 
              style={[styles.concessionButton, popcornQuantity === 0 && styles.concessionButtonDisabled]} 
              onPress={() => setPopcornQuantity(Math.max(0, popcornQuantity - 1))}
              disabled={popcornQuantity === 0}
            >
              <Ionicons name="remove" size={20} color={popcornQuantity === 0 ? "#666" : "#FF6B35"} />
            </TouchableOpacity>
            <ThemedText style={styles.concessionQuantity}>{popcornQuantity}</ThemedText>
            <TouchableOpacity 
              style={styles.concessionButton} 
              onPress={() => setPopcornQuantity(popcornQuantity + 1)}
            >
              <Ionicons name="add" size={20} color="#FF6B35" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Drink */}
        <View style={styles.concessionItem}>
          <View style={styles.concessionInfo}>
            <ThemedText style={styles.concessionName}>Refrigerante 500ml</ThemedText>
            <ThemedText style={styles.concessionPrice}>R$ 8,50</ThemedText>
          </View>
          <View style={styles.concessionControls}>
            <TouchableOpacity 
              style={[styles.concessionButton, drinkQuantity === 0 && styles.concessionButtonDisabled]} 
              onPress={() => setDrinkQuantity(Math.max(0, drinkQuantity - 1))}
              disabled={drinkQuantity === 0}
            >
              <Ionicons name="remove" size={20} color={drinkQuantity === 0 ? "#666" : "#FF6B35"} />
            </TouchableOpacity>
            <ThemedText style={styles.concessionQuantity}>{drinkQuantity}</ThemedText>
            <TouchableOpacity 
              style={styles.concessionButton} 
              onPress={() => setDrinkQuantity(drinkQuantity + 1)}
            >
              <Ionicons name="add" size={20} color="#FF6B35" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </ScrollView>
  );

  // Etapa 4: Confirmação da reserva
  const renderStep4 = () => (
    <ScrollView style={styles.stepContent} showsVerticalScrollIndicator={false}>
      <View style={styles.confirmationSection}>
        <ThemedText style={styles.sectionTitle}>Confirmação da Reserva</ThemedText>
        
        {/* Resumo do filme */}
        <View style={[styles.confirmationCard, { flexDirection: 'row', justifyContent: 'space-between' }]}>
          <View style={styles.infoCardHeader}>
          <ThemedText style={styles.confirmationCardTitle}>Filme</ThemedText>
          <ThemedText style={styles.confirmationCardValue}>{movie.title}</ThemedText>
          <ThemedText style={styles.confirmationCardSubtitle}>
            {parsedDates[selectedDate]} • 
            {parsedHorarios[selectedTime]}
          </ThemedText>
            </View>
          <View style={styles.moviePosterContainer}>
            <Image
              source={{ uri: movie.cartaz ? (movie.cartaz as any).uri : String(movie.poster_url) }}
              style={styles.moviePosterImage}
            />
          </View>
        </View>

        {/* Resumo dos assentos */}
        <View style={styles.confirmationCard}>
          <ThemedText style={styles.confirmationCardTitle}>Assentos Selecionados</ThemedText>
          {selectedSeats.map(seatId => {
            const seat = seats.find(s => s.id === seatId);
            const seatPrice = calculateSeatPrice(seatId);
            return (
              <View key={seatId} style={styles.confirmationRow}>
                <ThemedText style={styles.confirmationLabel}>
                  Assento {seat?.row}{seat?.number} {seat?.isPremium ? '(Premium)' : ''}
                </ThemedText>
                <ThemedText style={styles.confirmationValue}>R$ {seatPrice.toFixed(2)}</ThemedText>
              </View>
            );
          })}
        </View>

        {/* Resumo das concessões */}
        {(popcornQuantity > 0 || drinkQuantity > 0) && (
          <View style={styles.confirmationCard}>
            <ThemedText style={styles.confirmationCardTitle}>Concessões</ThemedText>
            {popcornQuantity > 0 && (
              <View style={styles.confirmationRow}>
                <ThemedText style={styles.confirmationLabel}>Pipoca Grande x{popcornQuantity}</ThemedText>
                <ThemedText style={styles.confirmationValue}>R$ {(popcornQuantity * 12.90).toFixed(2)}</ThemedText>
              </View>
            )}
            {drinkQuantity > 0 && (
              <View style={styles.confirmationRow}>
                <ThemedText style={styles.confirmationLabel}>Refrigerante x{drinkQuantity}</ThemedText>
                <ThemedText style={styles.confirmationValue}>R$ {(drinkQuantity * 8.50).toFixed(2)}</ThemedText>
              </View>
            )}
          </View>
        )}

        {/* Total */}
        <View style={styles.totalCard}>
          <View style={styles.confirmationRow}>
            <ThemedText style={styles.totalLabel}>Total</ThemedText>
            <ThemedText style={styles.totalValue}>R$ {calculateTotal().toFixed(2)}</ThemedText>
          </View>
        </View>
      </View>
    </ScrollView>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#020035" />
      
      {/* Header com gradiente */}
      {currentStep !== 1 && (
      <ExpoLinearGradient
        colors={['#020035', '#030047', '#040059']}
        style={styles.headerGradient}
      >
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => back_step()}
          >
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <View style={styles.headerInfo}>
            <ThemedText style={[styles.movieTitle, { color: '#fff' }]}>{movie.title}</ThemedText>
          </View>
          <TouchableOpacity style={styles.helpButton}>
            <Ionicons name="help-circle-outline" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </ExpoLinearGradient>
      )}
      {/* Indicador de progresso 
      {renderProgressIndicator()}
      */}

      {/* Conteúdo da etapa atual */}
      {currentStep === 1 && renderStep1()}
      {currentStep === 2 && renderStep2()}
      {currentStep === 3 && renderStep3()}
      {currentStep === 4 && renderStep4()}

      {/* Botões de navegação */}
        {currentStep > 1 && (
          <TouchableOpacity 
            style={styles.navButton_back}
            onPress={prevStep}
          >
            <Ionicons name="arrow-back" size={20} color="#020035" />
            <ThemedText style={styles.navButtonText}>Voltar</ThemedText>
          </TouchableOpacity>
        )}
        
        
        {currentStep < 4 ? (
          <TouchableOpacity 
            style={[
              styles.navButton,
              styles.navButtonPrimary,
              (currentStep === 2 && selectedSeats.length === 0) && styles.navButtonDisabled
            ]}
            onPress={nextStep}
            disabled={currentStep === 2 && selectedSeats.length === 0}
          >
            <ThemedText style={[
              styles.navButtonText,
              styles.navButtonTextPrimary
            ]}>
              Continuar
            </ThemedText>
            <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity 
            style={[
              styles.navButton,
              styles.navButtonPrimary,
              selectedSeats.length === 0 && styles.navButtonDisabled
            ]}
            onPress={handleCheckout}
            disabled={selectedSeats.length === 0 || isLoading}
          >
            <Ionicons name="checkmark" size={20} color="#FFFFFF" />
            <ThemedText style={[
              styles.navButtonText,
              styles.navButtonTextPrimary
            ]}>
              {isLoading ? 'Processando...' : 'Confirmar Reserva'}
            </ThemedText>
          </TouchableOpacity>
        )}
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
    paddingBottom: 0,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  backButton: {
    padding: 8,
    marginRight: 10,
  },
  headerInfo: {
    flex: 1,
  },
  cinemaName: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    fontWeight: '500',
    marginBottom: 2,
  },
  showtime: {
    fontSize: 14,
    color: '#FF6B35',
    marginTop: 2,
  },
  helpButton: {
    padding: 8,
  },
  content: {
    flex: 1,
  },
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: '#F5F5F5',
    marginHorizontal: 20,
    marginTop: 20,
    borderRadius: 8,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 6,
    alignItems: 'center',
  },
  tabActive: {
    backgroundColor: '#020035',
  },
  tabText: {
    color: '#666',
    fontSize: 14,
    fontWeight: '600',
  },
  tabTextActive: {
    color: '#FFFFFF',
  },
  dateContainer: {
    paddingHorizontal: 20,
    marginTop: 20,
  },
  dateButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 12,
    borderRadius: 6,
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  dateButtonSelected: {
    backgroundColor: '#020035',
    borderColor: '#020035',
  },
  dateText: {
    color: '#666',
    fontSize: 14,
    fontWeight: '600',
  },
  dateTextSelected: {
    color: '#FFFFFF',
  },
  timeContainer: {
    paddingHorizontal: 20,
    marginTop: 20,
  },
  timeTitle: {
    color: '#333',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  timeGrid: {
    maxWidth:'80%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  timeButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 6,
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    minWidth: 80,
    alignItems: 'center',
  },
  timeButtonSelected: {
    backgroundColor: '#020035',
    borderColor: '#020035',
  },
  timeText: {
    color: '#666',
    fontSize: 14,
    fontWeight: '600',
  },
  timeTextSelected: {
    color: '#FFFFFF',
  },
  screenContainer: {
    alignItems: 'center',
    paddingVertical: 30,
  },
  screen: {
    backgroundColor: '#020035',
    paddingHorizontal: 60,
    paddingVertical: 20,
    borderRadius: 15,
    borderWidth: 3,
    borderColor: '#FF6B35',
    marginBottom: 10,
  },
  screenText: {
    color: '#FF6B35',
    fontSize: 18,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  screenSubtext: {
    color: '#666',
    fontSize: 14,
  },
  movieInfoCard: {
    backgroundColor: '#F5F5F5',
    padding: 15,
    borderRadius: 12,
    marginTop: 20,
    alignItems: 'center',
  },
  movieInfoTitle: {
    color: '#333',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  movieInfoDetails: {
    color: '#666',
    fontSize: 14,
  },
  seatsContainer: {
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  rowLabel: {
    width: 30,
    color: '#333',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  seatsRow: {
    flexDirection: 'row',
    flex: 1,
    justifyContent: 'center',
    gap: 8,
  },
  seat: {
    width: 32,
    height: 32,
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  seatSelected: {
    backgroundColor: '#FF6B35',
    borderColor: '#FF6B35',
  },
  seatOccupied: {
    backgroundColor: '#E0E0E0',
    borderColor: '#CCCCCC',
  },
  seatPremium: {
    borderColor: '#FF6B35',
  },
  seatNumber: {
    fontSize: 12,
    color: '#333',
    fontWeight: 'bold',
  },
  seatNumberOccupied: {
    color: '#999',
  },
  seatNumberSelected: {
    color: '#FFFFFF',
  },
  premiumLabel: {
    position: 'absolute',
    top: -2,
    right: -2,
    fontSize: 8,
    color: '#FF6B35',
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendBox: {
    width: 16,
    height: 16,
    borderRadius: 4,
    marginRight: 6,
  },
  seatAvailableLegend: {
    backgroundColor: '#F5F5F5',
  },
  seatSelectedLegend: {
    backgroundColor: '#FF6B35',
  },
  seatOccupiedLegend: {
    backgroundColor: '#E0E0E0',
  },
  seatPremiumLegend: {
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: '#FF6B35',
  },
  legendText: {
    color: '#333',
    fontSize: 12,
  },
  concessionsSection: {
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  concessionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F5F5F5',
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
  },
  concessionInfo: {
    flex: 1,
  },
  concessionName: {
    fontSize: 16,
    color: '#333',
    fontWeight: '600',
    marginBottom: 4,
  },
  concessionPrice: {
    fontSize: 14,
    color: '#FF6B35',
    fontWeight: 'bold',
  },
  concessionControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
  },
  concessionButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  concessionButtonDisabled: {
    backgroundColor: '#F5F5F5',
  },
  concessionQuantity: {
    fontSize: 16,
    color: '#333',
    fontWeight: 'bold',
    minWidth: 20,
    textAlign: 'center',
  },
  summary: {
    backgroundColor: '#F5F5F5',
    margin: 20,
    padding: 20,
    borderRadius: 15,
  },
  summaryTitle: {
    fontSize: 18,
    color: '#333',
    fontWeight: 'bold',
    marginBottom: 15,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  summaryLabel: {
    color: '#666',
    fontSize: 14,
  },
  summaryValue: {
    color: '#333',
    fontSize: 14,
    fontWeight: '600',
  },
  summaryTotalRow: {
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    paddingTop: 10,
    marginTop: 10,
  },
  summaryTotalLabel: {
    color: '#333',
    fontSize: 16,
    fontWeight: 'bold',
  },
  summaryTotalValue: {
    color: '#FF6B35',
    fontSize: 18,
    fontWeight: 'bold',
  },
  checkoutContainer: {
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  checkoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FF6B35',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 10,
    shadowColor: '#FF6B35',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  checkoutButtonDisabled: {
    backgroundColor: '#E0E0E0',
    shadowOpacity: 0,
    elevation: 0,
  },
  checkoutButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  // Estilos para o sistema de etapas
  progressContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 20,
    backgroundColor: '#F5F5F5',
  },
  progressStep: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
  },
  progressCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E0E0E0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  progressCircleActive: {
    backgroundColor: '#FF6B35',
  },
  progressNumber: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#666',
  },
  progressNumberActive: {
    color: '#FFFFFF',
  },
  progressTitle: {
    fontSize: 12,
    color: '#666',
    fontWeight: '600',
  },
  progressTitleActive: {
    color: '#FF6B35',
  },
  progressLine: {
    width: 40,
    height: 2,
    backgroundColor: '#E0E0E0',
    marginHorizontal: 10,
  },
  progressLineActive: {
    backgroundColor: '#FF6B35',
  },
  stepContent: {
    flex: 1,
    paddingHorizontal: 0,
  },
  // Estilos para a etapa 1 - Sistema melhorado de informações do filme
  movieHero: {
    height: 0.4 * (Dimensions.get('window').height),
    position: 'relative',
  },
  movieHeroImage: {
    width: '100%',
    height: '100%',
  },
  movieHeroOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  movieHeroBadges: {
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
  moviePosterContainer: {
    alignItems: 'center',
    marginBottom: 15,
  },
  moviePosterPlaceholder: {
    width: 120,
    height: 160,
    backgroundColor: '#E0E0E0',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  moviePosterImage: {
    width: 120,
    height: 160,
    borderRadius: 12,
  },
  formatBadges: {
    position: 'absolute',
    top: 8,
    right: 8,
    flexDirection: 'row',
    gap: 4,
  },
  formatBadge: {
    backgroundColor: '#020035',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  premiereBadge: {
    backgroundColor: '#FF6B35',
  },
  formatBadgeText: {
    fontSize: 10,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  movieMainInfo: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  movieTitle: {
    fontSize: 22,
    color: '#333',
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
  },
  movieGenre: {
    fontSize: 16,
    color: '#888',
    marginBottom: 15,
  },
  movieMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    gap: 12,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  metaText: {
    color: '#888',
    fontSize: 14,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  ratingText: {
    fontSize: 14,
    color: '#333',
    fontWeight: 'bold',
    marginLeft: 4,
  },
  movieYear: {
    fontSize: 14,
    color: '#666',
    fontWeight: '600',
  },
  ageRatingBadge: {
    backgroundColor: '#FF6B35',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  ageRatingText: {
    fontSize: 12,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  movieDuration: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
    textAlign: 'center',
  },
  movieDirector: {
    fontSize: 14,
    color: '#666',
    marginBottom: 10,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  moviePrice: {
    fontSize: 18,
    color: '#FF6B35',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  synopsisSection: {
    backgroundColor: '#1A1A1A',
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
  },
  infoSection: {
    backgroundColor: '#F5F5F5',
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
  },
  synopsisText: {
    fontSize: 16,
    lineHeight: 24,
    color: '#CCC',
  },
  castSection: {
    backgroundColor: '#1A1A1A',
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
  },
  castList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  castItem: {
    backgroundColor: '#1A1F3A',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#333',
  },
  castName: {
    fontSize: 12,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  technicalInfoSection: {
    backgroundColor: '#1A1A1A',
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
  },
  technicalGrid: {
    gap: 12,
  },
  technicalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1A1F3A',
    padding: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#333',
  },
  technicalLabel: {
    fontSize: 14,
    color: '#888',
    marginLeft: 10,
    marginRight: 10,
    minWidth: 80,
  },
  technicalValue: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '600',
    flex: 1,
  },
  trailerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#020035',
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 12,
    marginBottom: 20,
    gap: 10,
  },
  trailerButtonText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  sectionTitle: {
    fontSize: 18,
    color: '#333',
    fontWeight: 'bold',
    marginBottom: 15,
  },
  // Estilos para a etapa 4
  confirmationSection: {
    paddingVertical: 20,
  },
  confirmationCard: {
    backgroundColor: '#F5F5F5',

    padding: 20,
    borderRadius: 12,
    marginBottom: 15,
  },
  confirmationCardTitle: {
    fontSize: 16,
    color: '#333',
    fontWeight: 'bold',
    marginBottom: 10,
  },
  confirmationCardValue: {
    fontSize: 18,
    color: '#333',
    fontWeight: '600',
    marginBottom: 5,
  },
  confirmationCardSubtitle: {
    fontSize: 14,
    color: '#666',
  },
  confirmationRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  confirmationLabel: {
    color: '#666',
    fontSize: 14,
  },
  confirmationValue: {
    color: '#333',
    fontSize: 14,
    fontWeight: '600',
  },
  totalCard: {
    backgroundColor: '#020035',
    padding: 20,
    borderRadius: 12,
    marginTop: 10,
  },
  totalLabel: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  totalValue: {
    color: '#FF6B35',
    fontSize: 20,
    fontWeight: 'bold',
  },
  navButton: {
    flexDirection: 'row',
    position: 'absolute',
    right: 10,
    bottom: 10,
    paddingHorizontal: 20,
    zIndex: 2,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    gap: 8,
  },
  navButton_back: {
    flexDirection: 'row',
    position: 'absolute',
    left: 10,
    bottom: 10,
    paddingHorizontal: 20,
    zIndex: 2,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    gap: 8,
  },
  navButtonPrimary: {
    backgroundColor: '#FF6B35',
    borderColor: '#FF6B35',
  },
  navButtonDisabled: {
    backgroundColor: '#E0E0E0',
    borderColor: '#E0E0E0',
  },
  navButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#020035',
  },
  navButtonTextPrimary: {
    color: '#FFFFFF',
  },
  navSpacer: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    backgroundColor: 'transparent',
    zIndex: 1,
  },
  infoCardHeader: {
    flexDirection: 'column',
    alignItems: 'flex-start',
  },
});
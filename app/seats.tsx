import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    Alert,
    Dimensions,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

import { ThemedView } from '@/components/ThemedView';
import { authService } from '@/lib/auth';
import { currentMovies } from '@/lib/moviesData';

const { width } = Dimensions.get('window');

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
  const { movieId, movieTitle, showtime, price } = useLocalSearchParams();
  
  const [selectedSeats, setSelectedSeats] = useState<number[]>([]);
  const [popcornQuantity, setPopcornQuantity] = useState(0);
  const [drinkQuantity, setDrinkQuantity] = useState(0);
  const [seats, setSeats] = useState<Seat[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);

  const movie = currentMovies.find(m => m.id === movieId);

  useEffect(() => {
    checkCurrentUser();
    generateSeats();
    checkSeatAvailability();
  }, []);

  const checkCurrentUser = async () => {
    const { user } = await authService.getCurrentUser();
    if (!user) {
      Alert.alert('Erro', 'Usuário não autenticado', [
        { text: 'OK', onPress: () => router.push('/auth/login') }
      ]);
      return;
    }
    setCurrentUser(user);
  };

  const generateSeats = () => {
    const newSeats: Seat[] = [];
    const rows = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];
    
    rows.forEach((row, rowIndex) => {
      for (let col = 1; col <= 8; col++) {
        const seatNumber = rowIndex * 8 + col;
        newSeats.push({
          id: seatNumber,
          row,
          number: col,
          isOccupied: Math.random() < 0.3, // 30% chance de estar ocupado
          isSelected: false,
          isPremium: rowIndex >= 6 // Últimas 4 fileiras são premium
        });
      }
    });
    
    setSeats(newSeats);
  };

  const checkSeatAvailability = async () => {
    if (!showtime) return;

    try {
      // Simulação local de verificação de disponibilidade
      // Em um app real, isso seria uma chamada para a API
      console.log('Verificando disponibilidade para:', showtime);
      
      // Simular alguns assentos ocupados baseado no horário
      const occupiedSeats = new Set<number>();
      const hour = parseInt(showtime.split(':')[0]);
      
      // Horários mais populares têm mais assentos ocupados
      if (hour >= 18 && hour <= 22) {
        // Horário de pico - mais assentos ocupados
        for (let i = 0; i < 20; i++) {
          occupiedSeats.add(Math.floor(Math.random() * 80) + 1);
        }
      } else {
        // Horários menos populares - menos assentos ocupados
        for (let i = 0; i < 10; i++) {
          occupiedSeats.add(Math.floor(Math.random() * 80) + 1);
        }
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
    
    const basePrice = parseFloat(price as string) || 25.90;
    return seat.isPremium ? basePrice * 1.5 : basePrice;
  };

  const calculateTotal = () => {
    const seatTotal = selectedSeats.reduce((total, seatId) => total + calculateSeatPrice(seatId), 0);
    const popcornPrice = popcornQuantity * 12.90;
    const drinkPrice = drinkQuantity * 8.50;
    return seatTotal + popcornPrice + drinkPrice;
  };

  const handleCheckout = async () => {
    if (selectedSeats.length === 0) {
      Alert.alert('Erro', 'Selecione pelo menos um assento');
      return;
    }

    if (!currentUser) {
      Alert.alert('Erro', 'Usuário não autenticado');
      return;
    }

    setIsLoading(true);

    try {
      // Simulação de criação de reserva (sem dependência de rede)
      console.log('Criando reserva para assentos:', selectedSeats);
      
      // Simular delay de processamento
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Redirecionar para pagamento
      const seatNumbersText = selectedSeats.map(s => s.toString()).join(', ');
      const reservationId = `demo-${Date.now()}`;
      
      router.push({
        pathname: '/payment',
        params: {
          reservationId,
          amount: calculateTotal().toString(),
          movieTitle: movieTitle as string,
          seatNumbers: seatNumbersText,
        }
      });

    } catch (error) {
      Alert.alert('Erro', 'Erro ao criar reserva');
    } finally {
      setIsLoading(false);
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
        <Text style={[
          styles.seatNumber,
          seat.isOccupied && styles.seatNumberOccupied,
          isSelected && styles.seatNumberSelected
        ]}>
          {seat.number}
        </Text>
        {seat.isPremium && !seat.isOccupied && !isSelected && (
          <Text style={styles.premiumLabel}>★</Text>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <ThemedView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1A1A1A" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <Text style={styles.cinemaName}>CinemaMax</Text>
          <Text style={styles.movieTitle}>{movieTitle}</Text>
          <Text style={styles.showtime}>{showtime}</Text>
        </View>
        <TouchableOpacity style={styles.helpButton}>
          <Ionicons name="help-circle-outline" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Tabs */}
        <View style={styles.tabsContainer}>
          <TouchableOpacity style={[styles.tab, styles.tabActive]}>
            <Text style={[styles.tabText, styles.tabTextActive]}>COMPRAR ENTRADA</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.tab}>
            <Text style={styles.tabText}>INFORMACIÓN</Text>
          </TouchableOpacity>
        </View>

        {/* Date Selection */}
        <View style={styles.dateContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {['LU 23', 'MA 24', 'MI 25', 'JU 26', 'VI 27'].map((date, index) => (
              <TouchableOpacity 
                key={index}
                style={[
                  styles.dateButton,
                  index === 0 && styles.dateButtonSelected
                ]}
              >
                <Text style={[
                  styles.dateText,
                  index === 0 && styles.dateTextSelected
                ]}>
                  {date}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Screen */}
        <View style={styles.screenContainer}>
          <View style={styles.screen}>
            <Text style={styles.screenText}>TELA</Text>
          </View>
          <Text style={styles.screenSubtext}>Toque nos assentos para selecionar</Text>
          
          {/* Movie Info */}
          {movie && (
            <View style={styles.movieInfoCard}>
              <Text style={styles.movieInfoTitle}>{movie.title}</Text>
              <Text style={styles.movieInfoDetails}>
                {movie.duration} min • {movie.age_rating} • {movie.genre[0]}
              </Text>
            </View>
          )}
        </View>

        {/* Time Selection */}
        <View style={styles.timeContainer}>
          <Text style={styles.timeTitle}>Seleccionar horario</Text>
          <View style={styles.timeGrid}>
            {['4:30 P.M', '5:00 P.M', '6:30 P.M', '7:40 P.M', '9:30 P.M', '10:00 P.M'].map((time, index) => (
              <TouchableOpacity 
                key={index}
                style={[
                  styles.timeButton,
                  index === 2 && styles.timeButtonSelected
                ]}
              >
                <Text style={[
                  styles.timeText,
                  index === 2 && styles.timeTextSelected
                ]}>
                  {time}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Seats Layout */}
        <View style={styles.seatsContainer}>
          {Array.from({ length: 10 }, (_, rowIndex) => (
            <View key={rowIndex} style={styles.row}>
              <Text style={styles.rowLabel}>
                {String.fromCharCode(65 + rowIndex)}
              </Text>
              <View style={styles.seatsRow}>
                {Array.from({ length: 8 }, (_, colIndex) => {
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
            <View style={[styles.legendBox, styles.seatAvailable]} />
            <Text style={styles.legendText}>Disponível</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendBox, styles.seatSelected]} />
            <Text style={styles.legendText}>Selecionado</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendBox, styles.seatOccupied]} />
            <Text style={styles.legendText}>Ocupado</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendBox, styles.seatPremium]} />
            <Text style={styles.legendText}>Premium</Text>
          </View>
        </View>

        {/* Concessions */}
        <View style={styles.concessionsSection}>
          <Text style={styles.sectionTitle}>🍿 Concessões</Text>
          
          {/* Popcorn */}
          <View style={styles.concessionItem}>
            <View style={styles.concessionInfo}>
              <Text style={styles.concessionName}>Pipoca Grande</Text>
              <Text style={styles.concessionPrice}>R$ 12,90</Text>
            </View>
            <View style={styles.concessionControls}>
              <TouchableOpacity 
                style={[styles.concessionButton, popcornQuantity === 0 && styles.concessionButtonDisabled]} 
                onPress={() => setPopcornQuantity(Math.max(0, popcornQuantity - 1))}
                disabled={popcornQuantity === 0}
              >
                <Ionicons name="remove" size={20} color={popcornQuantity === 0 ? "#666" : "#FF6B35"} />
              </TouchableOpacity>
              <Text style={styles.concessionQuantity}>{popcornQuantity}</Text>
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
              <Text style={styles.concessionName}>Refrigerante 500ml</Text>
              <Text style={styles.concessionPrice}>R$ 8,50</Text>
            </View>
            <View style={styles.concessionControls}>
              <TouchableOpacity 
                style={[styles.concessionButton, drinkQuantity === 0 && styles.concessionButtonDisabled]} 
                onPress={() => setDrinkQuantity(Math.max(0, drinkQuantity - 1))}
                disabled={drinkQuantity === 0}
              >
                <Ionicons name="remove" size={20} color={drinkQuantity === 0 ? "#666" : "#FF6B35"} />
              </TouchableOpacity>
              <Text style={styles.concessionQuantity}>{drinkQuantity}</Text>
              <TouchableOpacity 
                style={styles.concessionButton} 
                onPress={() => setDrinkQuantity(drinkQuantity + 1)}
              >
                <Ionicons name="add" size={20} color="#FF6B35" />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Summary */}
        <View style={styles.summary}>
          <Text style={styles.summaryTitle}>Resumo do Pedido</Text>
          
          {selectedSeats.map(seatId => {
            const seat = seats.find(s => s.id === seatId);
            const seatPrice = calculateSeatPrice(seatId);
            return (
              <View key={seatId} style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>
                  Assento {seat?.row}{seat?.number} {seat?.isPremium ? '(Premium)' : ''}
                </Text>
                <Text style={styles.summaryValue}>R$ {seatPrice.toFixed(2)}</Text>
              </View>
            );
          })}
          
          {popcornQuantity > 0 && (
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Pipoca Grande x{popcornQuantity}</Text>
              <Text style={styles.summaryValue}>R$ {(popcornQuantity * 12.90).toFixed(2)}</Text>
            </View>
          )}
          
          {drinkQuantity > 0 && (
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Refrigerante x{drinkQuantity}</Text>
              <Text style={styles.summaryValue}>R$ {(drinkQuantity * 8.50).toFixed(2)}</Text>
            </View>
          )}
          
          <View style={[styles.summaryRow, styles.summaryTotalRow]}>
            <Text style={styles.summaryTotalLabel}>Total</Text>
            <Text style={styles.summaryTotalValue}>R$ {calculateTotal().toFixed(2)}</Text>
          </View>
        </View>
      </ScrollView>

      {/* Checkout Button */}
      <View style={styles.checkoutContainer}>
        <TouchableOpacity 
          style={[
            styles.checkoutButton,
            selectedSeats.length === 0 && styles.checkoutButtonDisabled
          ]}
          onPress={handleCheckout}
          disabled={selectedSeats.length === 0 || isLoading}
        >
          <Ionicons name="ticket" size={20} color="#FFFFFF" />
          <Text style={styles.checkoutButtonText}>
            {isLoading ? 'Processando...' : `COMPRAR ENTRADAS | R$ ${calculateTotal().toFixed(2)}`}
          </Text>
        </TouchableOpacity>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'rgba(2, 0, 53, 0.9)',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    paddingTop: StatusBar.currentHeight + 10,
    backgroundColor: '#2A2A2A',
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
    color: '#CCCCCC',
    fontWeight: '500',
    marginBottom: 2,
  },
  movieTitle: {
    fontSize: 18,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  showtime: {
    fontSize: 14,
    color: '#FFD700',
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
    backgroundColor: '#2A2A2A',
    marginHorizontal: 16,
    marginTop: 16,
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
    backgroundColor: '#FFD700',
  },
  tabText: {
    color: '#CCCCCC',
    fontSize: 14,
    fontWeight: '600',
  },
  tabTextActive: {
    color: '#1A1A1A',
  },
  dateContainer: {
    paddingHorizontal: 16,
    marginTop: 20,
  },
  dateButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 12,
    borderRadius: 6,
    backgroundColor: '#2A2A2A',
    borderWidth: 1,
    borderColor: '#333',
  },
  dateButtonSelected: {
    backgroundColor: '#FFD700',
    borderColor: '#FFD700',
  },
  dateText: {
    color: '#CCCCCC',
    fontSize: 14,
    fontWeight: '600',
  },
  dateTextSelected: {
    color: '#1A1A1A',
  },
  timeContainer: {
    paddingHorizontal: 16,
    marginTop: 20,
  },
  timeTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  timeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  timeButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 6,
    backgroundColor: '#2A2A2A',
    borderWidth: 1,
    borderColor: '#333',
    minWidth: 80,
    alignItems: 'center',
  },
  timeButtonSelected: {
    backgroundColor: '#FFD700',
    borderColor: '#FFD700',
  },
  timeText: {
    color: '#CCCCCC',
    fontSize: 14,
    fontWeight: '600',
  },
  timeTextSelected: {
    color: '#1A1A1A',
  },
  screenContainer: {
    alignItems: 'center',
    paddingVertical: 30,
  },
  screen: {
    backgroundColor: '#1A1F3A',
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
    color: '#888',
    fontSize: 14,
  },
  movieInfoCard: {
    backgroundColor: '#1A1F3A',
    padding: 15,
    borderRadius: 12,
    marginTop: 20,
    alignItems: 'center',
  },
  movieInfoTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  movieInfoDetails: {
    color: '#888',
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
    color: '#FFFFFF',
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
    backgroundColor: '#2A2F4A',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#444',
  },
  seatSelected: {
    backgroundColor: '#FF6B35',
    borderColor: '#FF6B35',
  },
  seatOccupied: {
    backgroundColor: '#1A1F3A',
    borderColor: '#333',
  },
  seatPremium: {
    borderColor: '#FFD700',
  },
  seatNumber: {
    fontSize: 12,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  seatNumberOccupied: {
    color: '#666',
  },
  seatNumberSelected: {
    color: '#FFFFFF',
  },
  premiumLabel: {
    position: 'absolute',
    top: -2,
    right: -2,
    fontSize: 8,
    color: '#FFD700',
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
  seatAvailable: {
    backgroundColor: '#2A2F4A',
  },
  seatSelected: {
    backgroundColor: '#FF6B35',
  },
  seatOccupied: {
    backgroundColor: '#1A1F3A',
  },
  seatPremium: {
    backgroundColor: '#2A2F4A',
    borderWidth: 1,
    borderColor: '#FFD700',
  },
  legendText: {
    color: '#FFFFFF',
    fontSize: 12,
  },
  concessionsSection: {
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 18,
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginBottom: 20,
  },
  concessionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#1A1F3A',
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
  },
  concessionInfo: {
    flex: 1,
  },
  concessionName: {
    fontSize: 16,
    color: '#FFFFFF',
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
    backgroundColor: '#2A2F4A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  concessionButtonDisabled: {
    backgroundColor: '#1A1F3A',
  },
  concessionQuantity: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: 'bold',
    minWidth: 20,
    textAlign: 'center',
  },
  summary: {
    backgroundColor: '#1A1F3A',
    margin: 20,
    padding: 20,
    borderRadius: 15,
  },
  summaryTitle: {
    fontSize: 18,
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginBottom: 15,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  summaryLabel: {
    color: '#CCC',
    fontSize: 14,
  },
  summaryValue: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  summaryTotalRow: {
    borderTopWidth: 1,
    borderTopColor: '#333',
    paddingTop: 10,
    marginTop: 10,
  },
  summaryTotalLabel: {
    color: '#FFFFFF',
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
    backgroundColor: 'rgba(2, 0, 53, 0.9)',
  },
  checkoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#DC2626',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 10,
    shadowColor: '#DC2626',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  checkoutButtonDisabled: {
    backgroundColor: '#333',
    shadowOpacity: 0,
    elevation: 0,
  },
  checkoutButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
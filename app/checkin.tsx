import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    Alert,
    Dimensions,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';

import { ThemedView } from '@/components/ThemedView';
import { useAuth } from '@/lib/auth-context';
import { paymentService, ReservationData } from '@/lib/payment-real';

const { width } = Dimensions.get('window');

interface CheckInData {
  reservationId: string;
  seatNumbers: number[];
  movieTitle: string;
  showtime: string;
  date: string;
  customerName: string;
  status: 'validated' | 'pending' | 'invalid';
  validatedAt?: string;
}

export default function CheckInScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [reservationCode, setReservationCode] = useState('');
  const [foundReservation, setFoundReservation] = useState<ReservationData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [checkInHistory, setCheckInHistory] = useState<CheckInData[]>([]);

  useEffect(() => {
    loadCheckInHistory();
  }, []);

  const loadCheckInHistory = async () => {
    try {
      // Carregar histórico de check-ins (simulado)
      const historyData = await AsyncStorage.getItem('checkin_history');
      if (historyData) {
        setCheckInHistory(JSON.parse(historyData));
      }
    } catch (error) {
      console.error('Erro ao carregar histórico de check-in:', error);
    }
  };

  const searchReservation = async () => {
    if (!reservationCode.trim()) {
      Alert.alert('Erro', 'Digite um código de reserva');
      return;
    }

    setIsLoading(true);
    try {
      // Buscar reserva pelo ID ou código
      const reservations = await paymentService.getReservationHistory();
      const reservation = reservations.find(r => 
        r.id.includes(reservationCode) || 
        r.id === reservationCode ||
        reservationCode.includes(r.id)
      );

      if (reservation) {
        setFoundReservation(reservation);
      } else {
        Alert.alert('Reserva não encontrada', 'Verifique o código digitado');
        setFoundReservation(null);
      }
    } catch (error) {
      Alert.alert('Erro', 'Erro ao buscar reserva');
    } finally {
      setIsLoading(false);
    }
  };

  const validateReservation = async (reservation: ReservationData) => {
    try {
      // Verificar se a reserva já foi validada
      const existingCheckIn = checkInHistory.find(c => c.reservationId === reservation.id);
      if (existingCheckIn) {
        Alert.alert('Reserva já validada', 'Esta reserva já foi validada anteriormente');
        return;
      }

      // Verificar se o pagamento foi confirmado
      if (reservation.status !== 'paid') {
        Alert.alert('Pagamento pendente', 'Esta reserva ainda não foi paga');
        return;
      }

      // Verificar se a sessão ainda não começou
      const sessionDateTime = new Date(`${reservation.date}T${reservation.showtime}`);
      const now = new Date();
      
      if (sessionDateTime < now) {
        Alert.alert('Sessão já iniciada', 'Esta sessão já começou');
        return;
      }

      // Validar reserva
      const checkInData: CheckInData = {
        reservationId: reservation.id,
        seatNumbers: reservation.seatNumbers,
        movieTitle: reservation.movieTitle,
        showtime: reservation.showtime,
        date: reservation.date,
        customerName: 'Cliente', // Em produção, viria do banco
        status: 'validated',
        validatedAt: new Date().toISOString(),
      };

      // Salvar check-in
      const newHistory = [...checkInHistory, checkInData];
      setCheckInHistory(newHistory);
      await AsyncStorage.setItem('checkin_history', JSON.stringify(newHistory));

      Alert.alert(
        'Check-in realizado!',
        `Reserva validada com sucesso!\n\nFilme: ${reservation.movieTitle}\nAssentos: ${reservation.seatNumbers.join(', ')}\nHorário: ${reservation.showtime}`,
        [
          { 
            text: 'OK', 
            onPress: () => {
              setFoundReservation(null);
              setReservationCode('');
            }
          }
        ]
      );

    } catch (error) {
      Alert.alert('Erro', 'Erro ao validar reserva');
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR');
  };

  const formatTime = (timeString: string) => {
    return timeString;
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
        <Text style={styles.headerTitle}>Check-in de Reservas</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Busca de Reserva */}
        <View style={styles.searchContainer}>
          <Text style={styles.sectionTitle}>🔍 Buscar Reserva</Text>
          
          <View style={styles.searchInputContainer}>
            <TextInput
              style={styles.searchInput}
              placeholder="Digite o código da reserva"
              placeholderTextColor="#888"
              value={reservationCode}
              onChangeText={setReservationCode}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <TouchableOpacity 
              style={styles.searchButton}
              onPress={searchReservation}
              disabled={isLoading}
            >
              <Ionicons name="search" size={20} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Reserva Encontrada */}
        {foundReservation && (
          <View style={styles.reservationContainer}>
            <Text style={styles.sectionTitle}>🎬 Reserva Encontrada</Text>
            
            <View style={styles.reservationCard}>
              <View style={styles.reservationHeader}>
                <Ionicons name="film-outline" size={24} color="#FF6B35" />
                <View style={styles.reservationInfo}>
                  <Text style={styles.movieTitle}>{foundReservation.movieTitle}</Text>
                  <Text style={styles.reservationId}>ID: {foundReservation.id}</Text>
                </View>
                <View style={[
                  styles.statusBadge, 
                  { backgroundColor: foundReservation.status === 'paid' ? '#4CAF50' : '#FF9800' }
                ]}>
                  <Text style={styles.statusText}>
                    {foundReservation.status === 'paid' ? 'Pago' : 'Pendente'}
                  </Text>
                </View>
              </View>

              <View style={styles.reservationDetails}>
                <View style={styles.detailItem}>
                  <Ionicons name="calendar-outline" size={16} color="#888" />
                  <Text style={styles.detailLabel}>Data:</Text>
                  <Text style={styles.detailValue}>{formatDate(foundReservation.date)}</Text>
                </View>
                
                <View style={styles.detailItem}>
                  <Ionicons name="time-outline" size={16} color="#888" />
                  <Text style={styles.detailLabel}>Horário:</Text>
                  <Text style={styles.detailValue}>{formatTime(foundReservation.showtime)}</Text>
                </View>
                
                <View style={styles.detailItem}>
                  <Ionicons name="ticket-outline" size={16} color="#888" />
                  <Text style={styles.detailLabel}>Assentos:</Text>
                  <Text style={styles.detailValue}>{foundReservation.seatNumbers.join(', ')}</Text>
                </View>
                
                <View style={styles.detailItem}>
                  <Ionicons name="cash-outline" size={16} color="#888" />
                  <Text style={styles.detailLabel}>Total:</Text>
                  <Text style={styles.detailValue}>R$ {foundReservation.totalPrice.toFixed(2)}</Text>
                </View>
              </View>

              <TouchableOpacity 
                style={[
                  styles.validateButton,
                  foundReservation.status !== 'paid' && styles.validateButtonDisabled
                ]}
                onPress={() => validateReservation(foundReservation)}
                disabled={foundReservation.status !== 'paid'}
              >
                <Ionicons name="checkmark-circle" size={20} color="#FFFFFF" />
                <Text style={styles.validateButtonText}>
                  {foundReservation.status === 'paid' ? 'Validar Check-in' : 'Pagamento Pendente'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Histórico de Check-ins */}
        {checkInHistory.length > 0 && (
          <View style={styles.historyContainer}>
            <Text style={styles.sectionTitle}>📋 Histórico de Check-ins</Text>
            
            {checkInHistory.map((checkIn, index) => (
              <View key={index} style={styles.historyItem}>
                <View style={styles.historyHeader}>
                  <Text style={styles.historyMovie}>{checkIn.movieTitle}</Text>
                  <View style={[styles.historyStatus, { backgroundColor: '#4CAF50' }]}>
                    <Text style={styles.historyStatusText}>Validado</Text>
                  </View>
                </View>
                
                <View style={styles.historyDetails}>
                  <Text style={styles.historyDetail}>
                    Assentos: {checkIn.seatNumbers.join(', ')}
                  </Text>
                  <Text style={styles.historyDetail}>
                    {formatDate(checkIn.date)} às {formatTime(checkIn.showtime)}
                  </Text>
                  <Text style={styles.historyDetail}>
                    Validado em: {new Date(checkIn.validatedAt!).toLocaleString('pt-BR')}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Instruções */}
        <View style={styles.instructionsContainer}>
          <Text style={styles.sectionTitle}>ℹ️ Como usar</Text>
          <View style={styles.instructionsList}>
            <View style={styles.instructionItem}>
              <View style={styles.instructionNumber}>
                <Text style={styles.instructionNumberText}>1</Text>
              </View>
              <Text style={styles.instructionText}>Digite o código da reserva</Text>
            </View>
            <View style={styles.instructionItem}>
              <View style={styles.instructionNumber}>
                <Text style={styles.instructionNumberText}>2</Text>
              </View>
              <Text style={styles.instructionText}>Verifique os dados da reserva</Text>
            </View>
            <View style={styles.instructionItem}>
              <View style={styles.instructionNumber}>
                <Text style={styles.instructionNumberText}>3</Text>
              </View>
              <Text style={styles.instructionText}>Clique em "Validar Check-in"</Text>
            </View>
          </View>
        </View>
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    paddingTop: (StatusBar.currentHeight || 0) + 10,
    backgroundColor: '#1A1F3A',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  placeholder: {
    width: 40,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginBottom: 15,
  },
  searchContainer: {
    marginBottom: 20,
  },
  searchInputContainer: {
    flexDirection: 'row',
    backgroundColor: '#1A1F3A',
    borderRadius: 12,
    padding: 4,
  },
  searchInput: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  searchButton: {
    backgroundColor: '#FF6B35',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  reservationContainer: {
    marginBottom: 20,
  },
  reservationCard: {
    backgroundColor: '#1A1F3A',
    padding: 20,
    borderRadius: 15,
  },
  reservationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  reservationInfo: {
    flex: 1,
    marginLeft: 15,
  },
  movieTitle: {
    fontSize: 18,
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginBottom: 4,
  },
  reservationId: {
    fontSize: 14,
    color: '#888',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  reservationDetails: {
    marginBottom: 20,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  detailLabel: {
    color: '#888',
    fontSize: 14,
    marginLeft: 12,
    marginRight: 8,
    minWidth: 60,
  },
  detailValue: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
  },
  validateButton: {
    backgroundColor: '#4CAF50',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 10,
  },
  validateButtonDisabled: {
    backgroundColor: '#666',
  },
  validateButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  historyContainer: {
    marginBottom: 20,
  },
  historyItem: {
    backgroundColor: '#1A1F3A',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  historyMovie: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: 'bold',
    flex: 1,
  },
  historyStatus: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  historyStatusText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  historyDetails: {
    gap: 4,
  },
  historyDetail: {
    color: '#888',
    fontSize: 14,
  },
  instructionsContainer: {
    marginBottom: 20,
  },
  instructionsList: {
    backgroundColor: '#1A1F3A',
    padding: 20,
    borderRadius: 15,
  },
  instructionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  instructionNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FF6B35',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  instructionNumberText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  instructionText: {
    color: '#FFFFFF',
    fontSize: 14,
    flex: 1,
  },
});

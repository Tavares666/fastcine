import { Ionicons } from '@expo/vector-icons';
import { LinearGradient as ExpoLinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Alert,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';

import { ThemedView } from '@/components/ThemedView';
import { useAuth } from '@/lib/auth-context';
import { PaymentData, paymentService, ReservationData } from '@/lib/payment-real';

interface HistoryItemProps {
  reservation: ReservationData;
  payment: PaymentData | null;
  onPress: () => void;
  onOpenCheckin: () => void;
}

const HistoryItem = ({ reservation, payment, onPress, onOpenCheckin }: HistoryItemProps) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return '#4CAF50';
      case 'pending': return '#FF9800';
      case 'cancelled': return '#F44336';
      default: return '#888';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'paid': return 'Pago';
      case 'pending': return 'Pendente';
      case 'cancelled': return 'Cancelado';
      default: return 'Desconhecido';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <TouchableOpacity style={styles.historyItem} onPress={onPress} activeOpacity={0.9}>
      <View style={styles.historyHeader}>
        <View style={styles.movieInfo}>
          <Ionicons name="film-outline" size={20} color="#FF6B35" />
          <View style={styles.movieDetails}>
            <Text style={styles.movieTitle}>{reservation.movieTitle}</Text>
            <Text style={styles.movieDate}>Sessão: {formatDate(reservation.date + 'T' + reservation.showtime)}</Text>
          </View>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(reservation.status) }]}>
          <Text style={styles.statusText}>{getStatusText(reservation.status)}</Text>
        </View>
      </View>

      <View style={styles.historyContent}>
        <View style={styles.seatInfo}>
          <Ionicons name="ticket-outline" size={16} color="#888" />
          <Text style={styles.seatText}>
            Assentos: {reservation.seatNumbers.join(', ')}
          </Text>
        </View>
        
        <View style={styles.priceInfo}>
          <Text style={styles.priceLabel}>Total:</Text>
          <Text style={styles.priceValue}>R$ {reservation.totalPrice.toFixed(2)}</Text>
        </View>
      </View>

      {payment && (
        <View style={styles.paymentInfo}>
          <View style={styles.paymentMethod}>
            <Ionicons 
              name={payment.method === 'pix' ? 'qr-code-outline' : 'card-outline'} 
              size={16} 
              color="#888" 
            />
            <Text style={styles.paymentMethodText}>
              {payment.method === 'pix' ? 'PIX' : 'Cartão'}
            </Text>
          </View>
          <Text style={styles.paymentDate}>
            {formatDate(payment.createdAt)}
          </Text>
        </View>
      )}

      {/* Ações */}
      <View style={styles.itemActions}>
        <TouchableOpacity style={styles.openCheckinButton} onPress={onOpenCheckin}>
          <Ionicons name="qr-code" size={18} color="#FFFFFF" />
          <Text style={styles.openCheckinText}>Abrir Check-in</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.detailsButton} onPress={onPress}>
          <Ionicons name="information-circle-outline" size={18} color="#FF6B35" />
          <Text style={styles.detailsButtonText}>Detalhes</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
};

export default function HistoryScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [reservations, setReservations] = useState<ReservationData[]>([]);
  const [payments, setPayments] = useState<PaymentData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const [reservationsData, paymentsData] = await Promise.all([
        paymentService.getReservationHistory(),
        paymentService.getPaymentHistory()
      ]);

      // Ordenar por data mais recente
      const sortedReservations = reservationsData.sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );

      setReservations(sortedReservations);
      setPayments(paymentsData);
    } catch (error) {
      Alert.alert('Erro', 'Erro ao carregar histórico');
    } finally {
      setIsLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadHistory();
    setRefreshing(false);
  };

  const handleItemPress = (reservation: ReservationData) => {
    const payment = payments.find(p => p.reservationId === reservation.id);
    
    Alert.alert(
      'Detalhes da Reserva',
      `Filme: ${reservation.movieTitle}\nAssentos: ${reservation.seatNumbers.join(', ')}\nHorário: ${reservation.showtime}\nData: ${reservation.date}\nStatus: ${reservation.status}\nTotal: R$ ${reservation.totalPrice.toFixed(2)}`,
      [
        { text: 'OK', style: 'default' }
      ]
    );
  };

  const getTotalSpent = () => {
    return reservations
      .filter(r => r.status === 'paid')
      .reduce((total, r) => total + r.totalPrice, 0);
  };

  const getTotalReservations = () => {
    return reservations.length;
  };

  const getPaidReservations = () => {
    return reservations.filter(r => r.status === 'paid').length;
  };

  if (isLoading) {
    return (
      <ThemedView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="rgba(2, 0, 53, 0.9)" />
        <View style={styles.loadingContainer}>
          <Ionicons name="hourglass-outline" size={64} color="#FF6B35" />
          <Text style={styles.loadingText}>Carregando histórico...</Text>
        </View>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="rgba(2, 0, 53, 0.9)" />
      
      {/* Header com Gradiente */}
      <ExpoLinearGradient
        colors={[ 'rgba(2, 0, 53, 0.9)', '#030047', 'transparent' ]}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle}>🎬 Meu Histórico</Text>
            <Text style={styles.headerSubtitle}>Suas compras e reservas</Text>
          </View>
          <View style={styles.placeholder} />
        </View>
      </ExpoLinearGradient>

      {/* Estatísticas */}
      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Ionicons name="ticket-outline" size={24} color="#FF6B35" />
          <Text style={styles.statValue}>{getTotalReservations()}</Text>
          <Text style={styles.statLabel}>Total Reservas</Text>
        </View>
        <View style={styles.statItem}>
          <Ionicons name="checkmark-circle-outline" size={24} color="#4CAF50" />
          <Text style={styles.statValue}>{getPaidReservations()}</Text>
          <Text style={styles.statLabel}>Pagas</Text>
        </View>
        <View style={styles.statItem}>
          <Ionicons name="cash-outline" size={24} color="#FFD700" />
          <Text style={styles.statValue}>R$ {getTotalSpent().toFixed(0)}</Text>
          <Text style={styles.statLabel}>Total Gasto</Text>
        </View>
      </View>

      {/* Lista de Histórico */}
      <ScrollView 
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {reservations.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="film-outline" size={64} color="#888" />
            <Text style={styles.emptyTitle}>Nenhuma reserva encontrada</Text>
            <Text style={styles.emptySubtitle}>
              Faça sua primeira reserva no cinema!
            </Text>
            <TouchableOpacity 
              style={styles.browseButton}
              onPress={() => router.push('/(tabs)/')}
            >
              <Ionicons name="search-outline" size={20} color="#FFFFFF" />
              <Text style={styles.browseButtonText}>Ver Filmes</Text>
            </TouchableOpacity>
          </View>
        ) : (
          reservations.map((reservation) => {
            const payment = payments.find(p => p.reservationId === reservation.id);
            return (
              <HistoryItem
                key={reservation.id}
                reservation={reservation}
                payment={payment || null}
                onPress={() => handleItemPress(reservation)}
                onOpenCheckin={() => router.push({ pathname: '/checkin', params: { reservation: JSON.stringify(reservation) } })}
              />
            );
          })
        )}
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'rgba(2, 0, 53, 0.9)',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#FFFFFF',
    fontSize: 18,
    marginTop: 20,
  },
  header: {
    padding: 20,
    paddingTop: (StatusBar.currentHeight || 0) + 20,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    padding: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 8,
  },
  headerCenter: {
    alignItems: 'center',
    flex: 1,
  },
  placeholder: {
    width: 40,
  },
  headerTitle: {
    fontSize: 28,
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginBottom: 5,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#888',
  },
  statsContainer: {
    flexDirection: 'row',
    padding: 20,
    backgroundColor: '#1A1F3A',
    marginBottom: 20,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginTop: 8,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#888',
    textAlign: 'center',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 20,
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginTop: 20,
    marginBottom: 10,
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#888',
    textAlign: 'center',
    marginBottom: 30,
  },
  browseButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FF6B35',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 25,
    gap: 8,
  },
  browseButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  historyItem: {
    backgroundColor: 'rgba(26, 31, 58, 0.9)',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  movieInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  movieDetails: {
    marginLeft: 12,
    flex: 1,
  },
  movieTitle: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginBottom: 4,
  },
  movieDate: {
    fontSize: 14,
    color: '#888',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  historyContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  seatInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  seatText: {
    color: '#888',
    fontSize: 14,
    marginLeft: 8,
  },
  priceInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  priceLabel: {
    color: '#888',
    fontSize: 14,
    marginRight: 8,
  },
  priceValue: {
    color: '#FFD700',
    fontSize: 16,
    fontWeight: 'bold',
  },
  paymentInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#333',
  },
  itemActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  openCheckinButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FF6B35',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
  },
  openCheckinText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  detailsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255, 107, 53, 0.15)',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: 'rgba(255, 107, 53, 0.5)'
  },
  detailsButtonText: {
    color: '#FF6B35',
    fontSize: 14,
    fontWeight: 'bold',
  },
  paymentMethod: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  paymentMethodText: {
    color: '#888',
    fontSize: 14,
    marginLeft: 8,
  },
  paymentDate: {
    color: '#888',
    fontSize: 12,
  },
});

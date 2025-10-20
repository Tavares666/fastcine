import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { LinearGradient as ExpoLinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Alert,
  Dimensions,
  Modal,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import QRCode from 'react-native-qrcode-svg';

import { ThemedText } from '@/components/ThemedText';
import { useAuth } from '@/lib/auth-context';
import { currentMovies } from '@/lib/moviesData';
import type { ReservationData } from '@/lib/payment-real';
import { paymentService } from '@/lib/payment-real';

const { width, height } = Dimensions.get('window');

interface MovieSession {
  id: string;
  movieId: string;
  movieTitle: string;
  date: string;
  time: string;
  totalSeats: number;
  availableSeats: number;
}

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
  const [permission, requestPermission] = useCameraPermissions();
  
  // Estados gerais
  const [activeTab, setActiveTab] = useState<'scan' | 'manual'>('scan');
  const [manualCode, setManualCode] = useState('');
  const [checkInHistory, setCheckInHistory] = useState<CheckInData[]>([]);
  const [selectedSession, setSelectedSession] = useState<MovieSession | null>(null);
  const [showSessionSelector, setShowSessionSelector] = useState(false);
  const [isScannerActive, setIsScannerActive] = useState(true);
  
  // Estados para usuário comum
  const [userReservations, setUserReservations] = useState<ReservationData[]>([]);
  const [selectedReservation, setSelectedReservation] = useState<ReservationData | null>(null);
  const [showQRModal, setShowQRModal] = useState(false);
  
  // Mock de sessões disponíveis (em produção, viria do banco)
  const [availableSessions, setAvailableSessions] = useState<MovieSession[]>([]);
  
  // Estados de busca e filtro
  const [sessionSearchQuery, setSessionSearchQuery] = useState('');
  const [sessionDateFilter, setSessionDateFilter] = useState<'today' | 'all'>('today');
  const [reservationSearchQuery, setReservationSearchQuery] = useState('');
  const [reservationDateFilter, setReservationDateFilter] = useState<'today' | 'all'>('all');

  const isStaff = user?.role === 'admin' || user?.role === 'super' || (user as any)?.role === 'auxiliar';

  useEffect(() => {
    loadData();
  }, [user]);

  const loadData = async () => {
    await loadCheckInHistory();
    
    if (isStaff) {
      await loadAvailableSessions();
    } else {
      await loadUserReservations();
    }
  };

  const loadAvailableSessions = async () => {
    // Gerar sessões baseadas nos filmes disponíveis e nas reservas
    const sessions: MovieSession[] = [];
    const today = new Date();
    
    // Buscar reservas para calcular assentos disponíveis
    let allReservations: ReservationData[] = [];
    try {
      const reservations = await paymentService.getReservationHistory();
      allReservations = reservations.filter(r => r.status === 'paid');
    } catch {
      allReservations = [];
    }
    
    currentMovies.forEach((movie) => {
      // Gerar 5 sessões para cada filme nos próximos dias
      for (let day = 0; day < 5; day++) {
        const sessionDate = new Date(today);
        sessionDate.setDate(today.getDate() + day);
        const dateStr = sessionDate.toISOString().split('T')[0];
        
        ['14:00', '16:30', '19:00', '21:30'].forEach((time) => {
          // Contar quantos assentos foram reservados para esta sessão específica
          const reservedSeats = allReservations.filter(r =>
            r.movieTitle?.toLowerCase().includes(movie.title.toLowerCase()) &&
            r.date === dateStr &&
            r.showtime === time &&
            r.status === 'paid'
          ).reduce((sum, r) => {
            // Lidar com diferentes formatos de seatNumbers
            if (Array.isArray(r.seatNumbers)) {
              return sum + r.seatNumbers.filter(seat => seat !== null && seat !== undefined).length;
            }
            return sum + 1; // Assumir 1 assento se não for array
          }, 0);

          const totalSeats = 100;
          const availableSeats = Math.max(0, totalSeats - reservedSeats);
          
          sessions.push({
            id: `${movie.id}-${dateStr}-${time}`,
            movieId: movie.id,
            movieTitle: movie.title,
            date: dateStr,
            time: time,
            totalSeats: totalSeats,
            availableSeats: availableSeats,
          });
        });
      }
    });
    
    setAvailableSessions(sessions.sort((a, b) => {
      const dateA = new Date(`${a.date}T${a.time}`);
      const dateB = new Date(`${b.date}T${b.time}`);
      return dateA.getTime() - dateB.getTime();
    }));
  };

  const loadUserReservations = async () => {
    try {
      if (!user) return;
      
      // Criar reservas de teste sincronizadas com sessões disponíveis
      const today = new Date();
      
      const testReservations: ReservationData[] = [
        {
          id: 'RES-2025-001',
          userId: user.id,
          movieId: '1',
          movieTitle: 'Duna: Parte Dois',
          date: new Date(today.getTime() + 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          showtime: '19:00',
          seatNumbers: [45, 46],
          totalPrice: 51.80,
          status: 'paid',
          createdAt: new Date().toISOString(),
        },
        {
          id: 'RES-2025-002',
          userId: user.id,
          movieId: '2',
          movieTitle: 'Deadpool & Wolverine',
          date: new Date(today.getTime() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          showtime: '21:30',
          seatNumbers: [23, 24, 25],
          totalPrice: 86.70,
          status: 'paid',
          createdAt: new Date().toISOString(),
        },
        {
          id: 'RES-2025-003',
          userId: user.id,
          movieId: '3',
          movieTitle: 'Wicked',
          date: new Date(today.getTime() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          showtime: '16:30',
          seatNumbers: [12, 13],
          totalPrice: 49.80,
          status: 'paid',
          createdAt: new Date().toISOString(),
        },
        {
          id: 'RES-2025-004',
          userId: user.id,
          movieId: '4',
          movieTitle: 'Furiosa: Uma Saga Mad Max',
          date: new Date(today.getTime() + 4 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          showtime: '14:00',
          seatNumbers: [67, 68, 69, 70],
          totalPrice: 107.60,
          status: 'paid',
          createdAt: new Date().toISOString(),
        },
      ];
      
      // Tentar carregar reservas reais, caso existam
      try {
        const realReservations = await paymentService.getReservationHistory();
        const paidReservations = realReservations.filter(r => {
          if (r.status !== 'paid') return false;
          
          const sessionDateTime = new Date(`${r.date}T${r.showtime}`);
          return sessionDateTime > new Date();
        });
        
        // Combinar reservas reais com teste
        setUserReservations([...paidReservations, ...testReservations]);
      } catch {
        // Se falhar, usar apenas reservas de teste
        setUserReservations(testReservations);
      }
    } catch (error) {
      console.error('Erro ao carregar reservas:', error);
    }
  };

  const loadCheckInHistory = async () => {
    try {
      const historyData = await AsyncStorage.getItem('checkin_history');
      if (historyData) {
        setCheckInHistory(JSON.parse(historyData));
      }
    } catch (error) {
      console.error('Erro ao carregar histórico:', error);
    }
  };

  const handleBarcodeScanned = ({ data }: { type: string; data: string }) => {
    if (!isScannerActive) return;
    
    setIsScannerActive(false);
    
    // Tentar parsear QR Code estruturado em JSON
    try {
      const qrData = JSON.parse(data);
      console.log('qrData', qrData);
      // Validar estrutura do QR Code
      if (qrData.reservationId && qrData.movieId && qrData.date && qrData.showtime) {
        console.log('qrData.reservationId', qrData.reservationId);
        validateCheckIn(qrData.reservationId);
      } else {
        // QR Code incompleto
        Alert.alert('QR Code Inválido', 'Dados incompletos no QR Code');
        setIsScannerActive(true);
      }
    } catch {
      // Se não for JSON, tentar usar como ID direto (compatibilidade)
      console.log('data', data);
      validateCheckIn(data);
    }
    
    // Reativar scanner após 2 segundos
    setTimeout(() => {
      setIsScannerActive(true);
    }, 2000);
  };

  const handleManualSubmit = () => {
    if (!manualCode.trim()) {
      Alert.alert('Erro', 'Digite um código de reserva');
      return;
    }
    
    validateCheckIn(manualCode.trim());
  };

  const validateCheckIn = async (reservationId: string) => {
    try {
      if (!selectedSession) {
        Alert.alert('Erro', 'Selecione uma sessão antes de validar check-ins');
        return;
      }

      // Buscar todas as reservas (reais + teste)
      let allReservations: ReservationData[] = [];

      try {
        //const realReservations = await paymentService.getReservationHistory();
        //allReservations = [...realReservations];
        allReservations = [];
      } catch {
        allReservations = [];
      }

      // Adicionar reservas de teste se for usuário comum
      if (user) {
        const today = new Date();
        const testReservations: ReservationData[] = [
          {
            id: 'RES-2025-001',
            reservationId: 'RES-2025-001',
            userId: user.id,
            movieId: '1',
            movieTitle: 'Duna: Parte Dois',
            date: new Date(today.getTime() + 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            showtime: '19:00',
            seatNumbers: [45, 46],
            totalPrice: 51.80,
            status: 'paid',
            createdAt: new Date().toISOString(),
          },
          {
            id: 'RES-2025-002',
            reservationId: 'RES-2025-002',
            userId: user.id,
            movieId: '2',
            movieTitle: 'Deadpool & Wolverine',
            date: new Date(today.getTime() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            showtime: '21:30',
            seatNumbers: [23, 24, 25],
            totalPrice: 86.70,
            status: 'paid',
            createdAt: new Date().toISOString(),
          },
          {
            id: 'RES-2025-003',
            reservationId: 'RES-2025-003',
            userId: user.id,
            movieId: '3',
            movieTitle: 'Wicked',
            date: new Date(today.getTime() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            showtime: '16:30',
            seatNumbers: [12, 13],
            totalPrice: 49.80,
            status: 'paid',
            createdAt: new Date().toISOString(),
          },
          {
            id: 'RES-2025-004',
            reservationId: 'RES-2025-004',
            userId: user.id,
            movieId: '4',
            movieTitle: 'Furiosa: Uma Saga Mad Max',
            date: new Date(today.getTime() + 4 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            showtime: '14:00',
            seatNumbers: [67, 68, 69, 70],
            totalPrice: 107.60,
            status: 'paid',
            createdAt: new Date().toISOString(),
          },
        ];
        console.log('allReservations', testReservations)
        allReservations = testReservations;
      }
      console.log('allReservations', allReservations)
      // Buscar reserva (busca mais flexível)
      let reservation = allReservations.find(r => r.id === reservationId);

      // Se não encontrou, tentar busca parcial (útil para reservas reais)
      if (!reservation) {
        reservation = allReservations.find(r =>
          r.id.includes(reservationId) ||
          reservationId.includes(r.id)
        );
      }

      // Se ainda não encontrou, buscar por dados similares (mais flexível)
      if (!reservation && (user && !isStaff)) {
        // Tentar buscar por filme, data e horário aproximados
        const today = new Date();
        const tomorrow = new Date(today.getTime() + 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

        reservation = allReservations.find(r =>
          r.movieTitle?.toLowerCase().includes('duna') &&
          r.date === tomorrow &&
          r.showtime === '19:00' &&
          Array.isArray(r.seatNumbers) &&
          r.seatNumbers.length > 0 &&
          r.status === 'paid'
        );
      }

      console.log('reservation encontrada', reservation);
      if (!reservation) {
        Alert.alert(
          '❌ Reserva não encontrada', 
          'Código inválido ou reserva não existe no sistema'
        );
        return;
      }

      // Validações
      if (reservation.status !== 'paid') {
        Alert.alert(
          '⚠️ Pagamento Pendente', 
          `Esta reserva ainda não foi paga.\n\nStatus: ${reservation.status}`
        );
        return;
      }

      // Verificar se é a sessão correta (validação mais flexível)
      let sessionMatch = false;

      // Verificação principal: filme, data e horário
      if (reservation.movieId === selectedSession.movieId &&
          reservation.date === selectedSession.date &&
          reservation.showtime === selectedSession.time) {
        sessionMatch = true;
      }
      // Fallback: comparação por título e horário aproximado
      else if (reservation.movieTitle?.toLowerCase().includes(selectedSession.movieTitle.toLowerCase()) &&
               reservation.date === selectedSession.date) {
        // Comparar horários aproximadamente (30 minutos de diferença)
        const time1 = new Date(`2000-01-01T${reservation.showtime}`).getTime();
        const time2 = new Date(`2000-01-01T${selectedSession.time}`).getTime();
        if (Math.abs(time1 - time2) < 30 * 60 * 1000) { // 30 minutos de diferença
          sessionMatch = true;
        }
      }

      if (!sessionMatch) {
        Alert.alert(
          '⚠️ Sessão Incorreta',
          `Esta reserva é para:\n\n🎬 ${reservation.movieTitle}\n📅 ${formatDate(reservation.date)}\n🕐 ${reservation.showtime}\n\n` +
          `Sessão selecionada:\n\n🎬 ${selectedSession.movieTitle}\n📅 ${formatDate(selectedSession.date)}\n🕐 ${selectedSession.time}\n\n` +
          `Por favor, selecione a sessão correta antes de validar.`
        );
        return;
      }

      // Verificar se já foi validado
      const existingCheckIn = checkInHistory.find(c => c.reservationId === reservation.id);
      if (existingCheckIn) {
        const validatedDate = new Date(existingCheckIn.validatedAt!);
        Alert.alert(
          '⚠️ Check-in já realizado',
          `Esta reserva foi validada em:\n${validatedDate.toLocaleDateString('pt-BR')} às ${validatedDate.toLocaleTimeString('pt-BR')}\n\nValidado por: ${existingCheckIn.customerName}`
        );
        return;
      }

      // Validar check-in com sucesso
      const checkInData: CheckInData = {
        reservationId: reservation.id,
        seatNumbers: reservation.seatNumbers,
        movieTitle: reservation.movieTitle,
        showtime: reservation.showtime,
        date: reservation.date,
        customerName: user?.name || 'Admin',
        status: 'validated',
        validatedAt: new Date().toISOString(),
      };

      const newHistory = [checkInData, ...checkInHistory];
      setCheckInHistory(newHistory);
      await AsyncStorage.setItem('checkin_history', JSON.stringify(newHistory));

      // Atualizar contagem de assentos da sessão
      await loadAvailableSessions();

      Alert.alert(
        '✅ Check-in Validado com Sucesso!',
        `🎬 ${reservation.movieTitle}\n\n` +
        `📅 ${formatDate(reservation.date)} às ${reservation.showtime}\n` +
        `🎫 Assentos: ${reservation.seatNumbers.join(', ')}\n` +
        `👤 Cliente: ${user?.name || 'Cliente'}\n` +
        `💰 Total: R$ ${reservation.totalPrice.toFixed(2)}`,
        [{ text: 'OK', onPress: () => setManualCode('') }]
      );

    } catch (error) {
      Alert.alert('❌ Erro', 'Erro ao validar check-in. Tente novamente.');
      console.error(error);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString + 'T00:00:00').toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const formatTime = (timeString: string) => {
    return timeString;
  };

  const isToday = (dateString: string) => {
    const today = new Date();
    const checkDate = new Date(dateString + 'T00:00:00');
    return (
      checkDate.getDate() === today.getDate() &&
      checkDate.getMonth() === today.getMonth() &&
      checkDate.getFullYear() === today.getFullYear()
    );
  };

  const getFilteredSessions = () => {
    let filtered = availableSessions;
    
    // Filtro por data
    if (sessionDateFilter === 'today') {
      filtered = filtered.filter(session => isToday(session.date));
    }
    
    // Filtro por busca
    if (sessionSearchQuery.trim()) {
      const query = sessionSearchQuery.toLowerCase();
      filtered = filtered.filter(session => 
        session.movieTitle.toLowerCase().includes(query) ||
        session.date.includes(query) ||
        session.time.includes(query)
      );
    }
    
    return filtered;
  };

  const getFilteredReservations = () => {
    let filtered = userReservations;
    
    // Filtro por data
    if (reservationDateFilter === 'today') {
      filtered = filtered.filter(reservation => isToday(reservation.date));
    }
    
    // Filtro por busca
    if (reservationSearchQuery.trim()) {
      const query = reservationSearchQuery.toLowerCase();
      filtered = filtered.filter(reservation => 
        reservation.movieTitle.toLowerCase().includes(query) ||
        reservation.id.toLowerCase().includes(query) ||
        reservation.date.includes(query) ||
        reservation.showtime.includes(query)
      );
    }
    
    return filtered;
  };

  // Renderização para Admin/Auxiliar
  const renderStaffView = () => {
    if (!permission) {
      return (
        <View style={styles.permissionContainer}>
          <Ionicons name="camera-outline" size={64} color="#999" />
          <ThemedText style={styles.permissionText}>Carregando câmera...</ThemedText>
        </View>
      );
    }

    if (!permission.granted) {
      return (
        <View style={styles.permissionContainer}>
          <Ionicons name="camera-outline" size={64} color="#FF6B35" />
          <ThemedText style={styles.permissionText}>Permissão de câmera necessária</ThemedText>
          <TouchableOpacity style={styles.permissionButton} onPress={requestPermission}>
            <ThemedText style={styles.permissionButtonText}>Permitir Câmera</ThemedText>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <>
        {/* Seleção de Sessão */}
        <TouchableOpacity
          style={styles.sessionSelector}
          onPress={() => setShowSessionSelector(true)}
        >
          <View style={styles.sessionSelectorContent}>
            <Ionicons name="film-outline" size={24} color="#FF6B35" />
            <View style={styles.sessionInfo}>
              {selectedSession ? (
                <>
                  <ThemedText style={styles.sessionTitle}>{selectedSession.movieTitle}</ThemedText>
                  <ThemedText style={styles.sessionDetails}>
                    {formatDate(selectedSession.date)} às {selectedSession.time}
                  </ThemedText>
                </>
              ) : (
                <ThemedText style={styles.sessionPlaceholder}>Selecione a sessão para validar</ThemedText>
              )}
            </View>
            <Ionicons name="chevron-forward" size={24} color="#999" />
          </View>
        </TouchableOpacity>

        {/* Tabs */}
        <View style={styles.tabs}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'scan' && styles.tabActive]}
            onPress={() => setActiveTab('scan')}
          >
            <Ionicons 
              name="qr-code-outline" 
              size={20} 
              color={activeTab === 'scan' ? '#FF6B35' : '#999'} 
            />
            <Text style={[styles.tabText, activeTab === 'scan' && styles.tabTextActive]}>
              Scanner QR
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.tab, activeTab === 'manual' && styles.tabActive]}
            onPress={() => setActiveTab('manual')}
          >
            <Ionicons 
              name="keypad-outline" 
              size={20} 
              color={activeTab === 'manual' ? '#FF6B35' : '#999'} 
            />
            <Text style={[styles.tabText, activeTab === 'manual' && styles.tabTextActive]}>
              Código Manual
            </Text>
          </TouchableOpacity>
        </View>

        {/* Conteúdo */}
        {activeTab === 'scan' ? (
          <View style={styles.scannerContainer}>
            {selectedSession ? (
              <>
                <View style={styles.scannerWrapper}>
                  <CameraView
                    style={styles.scanner}
                    facing="back"
                    onBarcodeScanned={isScannerActive ? handleBarcodeScanned : undefined}
                    barcodeScannerSettings={{
                      barcodeTypes: ['qr'],
                    }}
                  />
                  <View style={styles.scannerOverlay}>
                    <View style={styles.scannerFrame} />
                  </View>
                </View>
                <Text style={styles.scannerHint}>
                  Posicione o QR Code dentro da área marcada
                </Text>
              </>
            ) : (
              <View style={styles.emptyState}>
                <Ionicons name="film-outline" size={64} color="#999" />
                <Text style={styles.emptyStateText}>Selecione uma sessão primeiro</Text>
                <Text style={styles.emptyStateSubtext}>
                  Escolha qual sessão você está validando antes de escanear QR Codes
                </Text>
              </View>
            )}
          </View>
        ) : (
          <View style={styles.manualContainer}>
            <Text style={styles.manualLabel}>Digite o código da reserva:</Text>
            <View style={styles.manualInputContainer}>
              <TextInput
                style={styles.manualInput}
                placeholder="Código da reserva"
                placeholderTextColor="#999"
                value={manualCode}
                onChangeText={setManualCode}
                autoCapitalize="characters"
                autoCorrect={false}
              />
              <TouchableOpacity 
                style={styles.manualButton}
                onPress={handleManualSubmit}
                disabled={!selectedSession}
              >
                <Ionicons name="checkmark-circle" size={24} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
            {!selectedSession && (
              <Text style={styles.manualHint}>
                ⚠️ Selecione uma sessão antes de validar
              </Text>
            )}
          </View>
        )}

        {/* Histórico de Check-ins */}
        {checkInHistory.length > 0 && (
          <View style={styles.historyContainer}>
            <Text style={styles.historyTitle}>✅ Últimos Check-ins</Text>
            {checkInHistory.slice(0, 5).map((checkIn, index) => (
              <View key={index} style={styles.historyItem}>
                <View style={styles.historyHeader}>
                  <Text style={styles.historyMovie}>{checkIn.movieTitle}</Text>
                  <View style={styles.historyBadge}>
                    <Ionicons name="checkmark-circle" size={14} color="#4CAF50" />
                  </View>
                </View>
                <Text style={styles.historyDetail}>
                  Assentos: {checkIn.seatNumbers.join(', ')} • {formatTime(checkIn.showtime)}
                </Text>
                <Text style={styles.historyTime}>
                  {new Date(checkIn.validatedAt!).toLocaleTimeString('pt-BR', {
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </Text>
              </View>
            ))}
          </View>
        )}
      </>
    );
  };

  // Renderização para Usuário Comum
  const renderUserView = () => {
    const filteredReservations = getFilteredReservations();
    
    return (
      <>
        <ThemedText style={styles.userTitle}>🎬 Minhas Reservas</ThemedText>
        
        {/* Barra de Busca */}
        <View style={styles.searchContainer}>
          <View style={styles.searchInputWrapper}>
            <Ionicons name="search" size={20} color="#666" />
            <TextInput
              style={styles.searchInput}
              placeholder="Buscar por filme, código, data..."
              placeholderTextColor="#666"
              value={reservationSearchQuery}
              onChangeText={setReservationSearchQuery}
            />
            {reservationSearchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setReservationSearchQuery('')}>
                <Ionicons name="close-circle" size={20} color="#999" />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Filtro de Data */}
        <View style={styles.filterContainer}>
          <TouchableOpacity
            style={[
              styles.filterButton,
              reservationDateFilter === 'today' && styles.filterButtonActive
            ]}
            onPress={() => setReservationDateFilter('today')}
          >
            <ThemedText style={[
              styles.filterButtonText,
              reservationDateFilter === 'today' && styles.filterButtonTextActive
            ]}>
              Apenas Hoje
            </ThemedText>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.filterButton,
              reservationDateFilter === 'all' && styles.filterButtonActive
            ]}
            onPress={() => setReservationDateFilter('all')}
          >
            <ThemedText style={[
              styles.filterButtonText,
              reservationDateFilter === 'all' && styles.filterButtonTextActive
            ]}>
              Todas as Datas
            </ThemedText>
          </TouchableOpacity>
        </View>

        {filteredReservations.length === 0 ? (
          <View style={styles.emptyStateUser}>
            <Ionicons name="ticket-outline" size={80} color="#999" />
            <ThemedText style={styles.emptyStateTextUser}>
              {reservationSearchQuery || reservationDateFilter === 'today' 
                ? 'Nenhuma reserva encontrada' 
                : 'Nenhuma reserva futura'}
            </ThemedText>
            <ThemedText style={styles.emptyStateSubtextUser}>
              {reservationSearchQuery
                ? 'Tente buscar com outros termos'
                : reservationDateFilter === 'today'
                ? 'Você não tem reservas para hoje'
                : 'Compre ingressos para exibir seus QR Codes de check-in'}
            </ThemedText>
            {!reservationSearchQuery && (
              <TouchableOpacity 
                style={styles.buyButton}
                onPress={() => router.push('/(tabs)')}
              >
                <ThemedText style={styles.buyButtonText}>Ver Filmes</ThemedText>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          <>
            {filteredReservations.map((reservation) => (
              <View key={reservation.id} style={styles.reservationCard}>
                <View style={styles.reservationHeader}>
                  <Ionicons name="film" size={28} color="#FF6B35" />
                  <View style={styles.reservationContent}>
                    <ThemedText style={styles.reservationMovie}>{reservation.movieTitle}</ThemedText>
                    <View style={styles.reservationDetails}>
                      <View style={styles.reservationDetailItem}>
                        <Ionicons name="calendar-outline" size={14} color="#999" />
                        <ThemedText style={styles.reservationDetailText}>
                          {formatDate(reservation.date)}
                        </ThemedText>
                      </View>
                      <View style={styles.reservationDetailItem}>
                        <Ionicons name="time-outline" size={14} color="#999" />
                        <ThemedText style={styles.reservationDetailText}>
                          {reservation.showtime}
                        </ThemedText>
                      </View>
                    </View>
                    <View style={styles.reservationDetailItem}>
                      <Ionicons name="location-outline" size={14} color="#999" />
                      <ThemedText style={styles.reservationDetailText}>
                        Assentos: {reservation.seatNumbers.join(', ')}
                      </ThemedText>
                    </View>
                  </View>
                </View>
                
                <View style={styles.reservationActions}>
                  <TouchableOpacity
                    style={styles.qrButton}
                    onPress={() => {
                      setSelectedReservation(reservation);
                      setShowQRModal(true);
                    }}
                  >
                    <Ionicons name="qr-code" size={20} color="#FFFFFF" />
                    <ThemedText style={styles.qrButtonText}>Exibir QR Code</ThemedText>
                  </TouchableOpacity>
                  
                  <TouchableOpacity
                    style={styles.codeButton}
                    onPress={() => {
                      Alert.alert(
                        'Código da Reserva',
                        reservation.id,
                        [
                          { text: 'Copiar', onPress: () => {} },
                          { text: 'Fechar' }
                        ]
                      );
                    }}
                  >
                    <Ionicons name="keypad-outline" size={20} color="#FF6B35" />
                    <ThemedText style={styles.codeButtonText}>Ver Código</ThemedText>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </>
        )}
      </>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#020035" />
      
      {/* Header com Gradiente */}
      <ExpoLinearGradient
        colors={['#020035', '#030047', 'transparent']}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={24} color="#FFF" />
          </TouchableOpacity>
          <ThemedText style={styles.headerTitle}>
            {isStaff ? 'Validação de Check-in' : 'Meus Ingressos'}
          </ThemedText>
          <View style={styles.placeholder} />
        </View>
      </ExpoLinearGradient>

      <ScrollView 
        style={styles.content} 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.contentContainer}
      >
        {isStaff ? renderStaffView() : renderUserView()}
      </ScrollView>

      {/* Modal de Seleção de Sessão (Admin) */}
      <Modal
        visible={showSessionSelector}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowSessionSelector(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <ThemedText style={styles.modalTitle}>Selecionar Sessão</ThemedText>
              <TouchableOpacity onPress={() => setShowSessionSelector(false)}>
                <Ionicons name="close" size={28} color="#333" />
              </TouchableOpacity>
            </View>

            {/* Barra de Busca no Modal */}
            <View style={styles.modalSearchContainer}>
              <View style={styles.searchInputWrapper}>
                <Ionicons name="search" size={20} color="#999" />
                <TextInput
                  style={styles.modalSearchInput}
                  placeholder="Buscar filme, data ou horário..."
                  placeholderTextColor="#000"
                  value={sessionSearchQuery}
                  onChangeText={setSessionSearchQuery}
                />
                {sessionSearchQuery.length > 0 && (
                  <TouchableOpacity onPress={() => setSessionSearchQuery('')}>
                    <Ionicons name="close-circle" size={20} color="#999" />
                  </TouchableOpacity>
                )}
              </View>
            </View>

            {/* Filtro de Data */}
            <View style={styles.modalFilterContainer}>
              <TouchableOpacity
                style={[
                  styles.modalFilterButton,
                  sessionDateFilter === 'today' && styles.modalFilterButtonActive
                ]}
                onPress={() => setSessionDateFilter('today')}
              >
                <ThemedText style={[
                  styles.modalFilterButtonText,
                  sessionDateFilter === 'today' && styles.modalFilterButtonTextActive
                ]}>
                  Apenas Hoje
                </ThemedText>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.modalFilterButton,
                  sessionDateFilter === 'all' && styles.modalFilterButtonActive
                ]}
                onPress={() => setSessionDateFilter('all')}
              >
                <ThemedText style={[
                  styles.modalFilterButtonText,
                  sessionDateFilter === 'all' && styles.modalFilterButtonTextActive
                ]}>
                  Todas as Datas
                </ThemedText>
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.sessionList} showsVerticalScrollIndicator={false}>
              {getFilteredSessions().length === 0 ? (
                <View style={styles.emptySessionList}>
                  <Ionicons name="film-outline" size={64} color="#999" />
                  <ThemedText style={styles.emptySessionText}>
                    {sessionSearchQuery 
                      ? 'Nenhuma sessão encontrada' 
                      : sessionDateFilter === 'today'
                      ? 'Nenhuma sessão hoje'
                      : 'Nenhuma sessão disponível'}
                  </ThemedText>
                  <ThemedText style={styles.emptySessionSubtext}>
                    {sessionSearchQuery
                      ? 'Tente buscar com outros termos'
                      : sessionDateFilter === 'today'
                      ? 'Altere o filtro para ver outras datas'
                      : 'Aguarde novas sessões'}
                  </ThemedText>
                </View>
              ) : (
                getFilteredSessions().map((session) => (
                <TouchableOpacity
                  key={session.id}
                  style={[
                    styles.sessionItem,
                    selectedSession?.id === session.id && styles.sessionItemSelected
                  ]}
                  onPress={() => {
                    setSelectedSession(session);
                    setShowSessionSelector(false);
                  }}
                >
                  <View style={styles.sessionItemHeader}>
                    <Text style={styles.sessionItemTitle}>{session.movieTitle}</Text>
                    {selectedSession?.id === session.id && (
                      <Ionicons name="checkmark-circle" size={24} color="#4CAF50" />
                    )}
                  </View>
                  <View style={styles.sessionItemDetails}>
                    <View style={styles.sessionItemDetail}>
                      <Ionicons name="calendar-outline" size={16} color="#666" />
                      <Text style={styles.sessionItemText}>{formatDate(session.date)}</Text>
                    </View>
                    <View style={styles.sessionItemDetail}>
                      <Ionicons name="time-outline" size={16} color="#666" />
                      <Text style={styles.sessionItemText}>{session.time}</Text>
                    </View>
                    <View style={styles.sessionItemDetail}>
                      <Ionicons name="people-outline" size={16} color="#666" />
                      <Text style={styles.sessionItemText}>
                        {session.availableSeats}/{session.totalSeats} lugares
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
                ))
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Modal de QR Code (Usuário) */}
      <Modal
        visible={showQRModal}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setShowQRModal(false)}
      >
        <View style={styles.qrModalOverlay}>
          <View style={styles.qrModalContent}>
            <View style={styles.qrModalHeader}>
              <Text style={styles.qrModalTitle}>Check-in</Text>
              <TouchableOpacity onPress={() => setShowQRModal(false)}>
                <Ionicons name="close-circle" size={32} color="#666" />
              </TouchableOpacity>
            </View>
            
            {selectedReservation && (
              <>
                <View style={styles.qrCodeContainer}>
                  <QRCode
                    value={JSON.stringify({
                      reservationId: selectedReservation.id,
                      userId: selectedReservation.userId,
                      movieId: selectedReservation.movieId,
                      movieTitle: selectedReservation.movieTitle,
                      date: selectedReservation.date,
                      showtime: selectedReservation.showtime,
                      seatNumbers: selectedReservation.seatNumbers,
                      totalPrice: selectedReservation.totalPrice,
                      timestamp: new Date().toISOString(),
                    })}
                    size={width * 0.6}
                    color="#000000"
                    backgroundColor="#FFFFFF"
                  />
                </View>
                
                <View style={styles.qrInfo}>
                  <ThemedText style={styles.qrInfoTitle}>{selectedReservation.movieTitle}</ThemedText>
                  <View style={styles.qrInfoDetails}>
                    <ThemedText style={styles.qrInfoText}>
                      📅 {formatDate(selectedReservation.date)} às {selectedReservation.showtime}
                    </ThemedText>
                    <ThemedText style={styles.qrInfoText}>
                      🎫 Assentos: {selectedReservation.seatNumbers.join(', ')}
                    </ThemedText>
                    <ThemedText style={styles.qrInfoCode}>
                      Código: {selectedReservation.id}
                    </ThemedText>
                  </View>
                  <ThemedText style={styles.qrInfoHint}>
                    Mostre este QR Code na entrada do cinema
                  </ThemedText>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#020035',
  },
  header: {
    paddingTop: (StatusBar.currentHeight || 0) + 10,
    paddingBottom: 20,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  backButton: {
    padding: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 8,
  },
  headerTitle: {
    fontSize: 20,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  placeholder: {
    width: 40,
  },
  content: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  contentContainer: {
    padding: 20,
    backgroundColor: 'transparent',
  },
  
  // Staff View
  sessionSelector: {
    backgroundColor: 'rgba(26, 31, 58, 0.8)',
    borderRadius: 16,
    marginBottom: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 107, 53, 0.4)',
  },
  sessionSelectorContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 18,
  },
  sessionInfo: {
    flex: 1,
    marginLeft: 12,
  },
  sessionTitle: {
    fontSize: 17,
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginBottom: 4,
  },
  sessionDetails: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
  },
  sessionPlaceholder: {
    fontSize: 15,
    color: 'rgba(255, 255, 255, 0.5)',
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: 'rgba(26, 31, 58, 0.8)',
    borderRadius: 16,
    padding: 6,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  tabActive: {
    backgroundColor: 'rgba(255, 107, 53, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(255, 107, 53, 0.4)',
  },
  tabText: {
    fontSize: 15,
    color: 'rgba(255, 255, 255, 0.5)',
    fontWeight: '600',
  },
  tabTextActive: {
    color: '#FF6B35',
  },
  scannerContainer: {
    marginBottom: 20,
  },
  scannerWrapper: {
    height: height * 0.5,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#000',
    position: 'relative',
  },
  scanner: {
    flex: 1,
  },
  scannerOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scannerFrame: {
    width: width * 0.7,
    height: width * 0.7,
    borderWidth: 3,
    borderColor: '#FF6B35',
    borderRadius: 20,
    backgroundColor: 'transparent',
  },
  scannerHint: {
    textAlign: 'center',
    color: '#999',
    fontSize: 14,
    marginTop: 15,
  },
  manualContainer: {
    marginBottom: 20,
  },
  manualLabel: {
    fontSize: 16,
    color: '#FFFFFF',
    marginBottom: 12,
    fontWeight: '600',
  },
  manualInputContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  manualInput: {
    flex: 1,
    backgroundColor: 'rgba(26, 31, 58, 0.8)',
    borderRadius: 16,
    paddingHorizontal: 18,
    paddingVertical: 16,
    fontSize: 16,
    color: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  manualButton: {
    backgroundColor: '#4CAF50',
    borderRadius: 16,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#4CAF50',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  manualHint: {
    fontSize: 14,
    color: '#FF9800',
    marginTop: 12,
    fontWeight: '500',
  },
  historyContainer: {
    marginTop: 10,
  },
  historyTitle: {
    fontSize: 18,
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginBottom: 16,
  },
  historyItem: {
    backgroundColor: 'rgba(26, 31, 58, 0.8)',
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(76, 175, 80, 0.4)',
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  historyMovie: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '600',
    flex: 1,
  },
  historyBadge: {
    marginLeft: 10,
  },
  historyDetail: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
    marginBottom: 4,
  },
  historyTime: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.5)',
  },
  
  // Search and Filter
  searchContainer: {
    marginBottom: 16,
  },
  searchInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 10,
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.15)',
  },
  searchInput: {
    flex: 1,
    color: '#000',
    fontSize: 15,
  },
  filterContainer: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },
  filterButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: 'rgba(26, 31, 58, 0.6)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
  },
  filterButtonActive: {
    backgroundColor: 'rgba(255, 107, 53, 0.2)',
    borderColor: 'rgba(255, 107, 53, 0.5)',
  },
  filterButtonText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.6)',
    fontWeight: '600',
  },
  filterButtonTextActive: {
    color: '#FF6B35',
  },
  
  // User View
  userTitle: {
    fontSize: 22,
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginBottom: 20,
  },
  reservationCard: {
    backgroundColor: 'rgba(26, 31, 58, 0.8)',
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 107, 53, 0.4)',
    elevation: 4,
    shadowColor: '#FF6B35',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  reservationHeader: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  reservationContent: {
    flex: 1,
    marginLeft: 14,
  },
  reservationMovie: {
    fontSize: 18,
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginBottom: 10,
  },
  reservationDetails: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 8,
  },
  reservationDetailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  reservationDetailText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
  },
  reservationActions: {
    flexDirection: 'row',
    gap: 12,
  },
  qrButton: {
    flex: 1,
    backgroundColor: '#FF6B35',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 16,
    gap: 8,
    elevation: 4,
    shadowColor: '#FF6B35',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  qrButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
  codeButton: {
    flex: 1,
    backgroundColor: 'rgba(255, 107, 53, 0.1)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 16,
    gap: 8,
    borderWidth: 2,
    borderColor: 'rgba(255, 107, 53, 0.5)',
  },
  codeButtonText: {
    color: '#FF6B35',
    fontSize: 15,
    fontWeight: 'bold',
  },
  
  // Empty States
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyStateText: {
    fontSize: 20,
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginTop: 20,
    marginBottom: 10,
  },
  emptyStateSubtext: {
    fontSize: 15,
    color: 'rgba(255, 255, 255, 0.6)',
    textAlign: 'center',
    paddingHorizontal: 40,
    lineHeight: 22,
  },
  emptyStateUser: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 100,
  },
  emptyStateTextUser: {
    fontSize: 22,
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginTop: 24,
    marginBottom: 12,
  },
  emptyStateSubtextUser: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.6)',
    textAlign: 'center',
    paddingHorizontal: 40,
    marginBottom: 36,
    lineHeight: 24,
  },
  buyButton: {
    backgroundColor: '#FF6B35',
    paddingHorizontal: 40,
    paddingVertical: 16,
    borderRadius: 30,
    elevation: 6,
    shadowColor: '#FF6B35',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
  },
  buyButtonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: 'bold',
  },
  permissionContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 100,
  },
  permissionText: {
    fontSize: 17,
    color: 'rgba(255, 255, 255, 0.7)',
    marginTop: 24,
    marginBottom: 24,
    textAlign: 'center',
    paddingHorizontal: 40,
  },
  permissionButton: {
    backgroundColor: '#FF6B35',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 25,
    elevation: 4,
    shadowColor: '#FF6B35',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  permissionButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  
  // Modals
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: height * 0.8,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  modalTitle: {
    fontSize: 20,
    color: '#333',
    fontWeight: 'bold',
  },
  modalSearchContainer: {
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  modalSearchInput: {
    flex: 1,
    color: '#000',
    fontSize: 15,
  },
  modalFilterContainer: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  modalFilterButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    alignItems: 'center',
  },
  modalFilterButtonActive: {
    backgroundColor: '#FFE8DF',
    borderColor: '#FF6B35',
  },
  modalFilterButtonText: {
    fontSize: 13,
    color: '#666',
    fontWeight: '600',
  },
  modalFilterButtonTextActive: {
    color: '#FF6B35',
  },
  emptySessionList: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptySessionText: {
    fontSize: 18,
    color: '#333',
    fontWeight: 'bold',
    marginTop: 16,
    textAlign: 'center',
  },
  emptySessionSubtext: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
    textAlign: 'center',
    paddingHorizontal: 30,
  },
  sessionList: {
    padding: 16,
  },
  sessionItem: {
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  sessionItemSelected: {
    backgroundColor: '#E8F5E9',
    borderColor: '#4CAF50',
  },
  sessionItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sessionItemTitle: {
    fontSize: 16,
    color: '#333',
    fontWeight: 'bold',
    flex: 1,
  },
  sessionItemDetails: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  sessionItemDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sessionItemText: {
    fontSize: 13,
    color: '#666',
  },
  qrModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  qrModalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    width: width * 0.9,
    maxWidth: 400,
  },
  qrModalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  qrModalTitle: {
    fontSize: 22,
    color: '#333',
    fontWeight: 'bold',
  },
  qrCodeContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginBottom: 20,
  },
  qrInfo: {
    alignItems: 'center',
  },
  qrInfoTitle: {
    fontSize: 18,
    color: '#333',
    fontWeight: 'bold',
    marginBottom: 12,
    textAlign: 'center',
  },
  qrInfoDetails: {
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  qrInfoText: {
    fontSize: 14,
    color: '#666',
  },
  qrInfoCode: {
    fontSize: 12,
    color: '#999',
    fontFamily: 'monospace',
    marginTop: 4,
  },
  qrInfoHint: {
    fontSize: 13,
    color: '#FF6B35',
    textAlign: 'center',
    fontWeight: '600',
  },
});

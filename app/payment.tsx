import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    Alert,
    Clipboard,
    Dimensions,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

import { ThemedView } from '@/components/ThemedView';
import { PaymentData, paymentService } from '@/lib/payment-real';

const { width } = Dimensions.get('window');

export default function PaymentScreen() {
  const router = useRouter();
  const { reservationId, amount, movieTitle, seatNumbers } = useLocalSearchParams();
  
  const [payment, setPayment] = useState<PaymentData | null>(null);
  const [paymentStatus, setPaymentStatus] = useState<'pending' | 'completed' | 'failed'>('pending');
  const [isLoading, setIsLoading] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(900); // 15 minutos
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<'pix' | 'card'>('pix');

  useEffect(() => {
    if (reservationId && amount) {
      generatePayment();
    }
  }, [reservationId, amount]);

  useEffect(() => {
    if (paymentStatus === 'pending' && timeRemaining > 0) {
      const timer = setInterval(() => {
        setTimeRemaining(prev => prev - 1);
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [paymentStatus, timeRemaining]);

  const generatePayment = async () => {
    try {
      setIsLoading(true);
      
      // Criar pagamento real
      const paymentData = await paymentService.createPixPayment({
        movieTitle: movieTitle as string,
        seatNumbers: (seatNumbers as string).split(',').map(Number),
        amount: parseFloat(amount as string),
        showtime: '20:00', // Horário padrão
        date: new Date().toISOString().split('T')[0],
      });

      setPayment(paymentData);
      setPaymentStatus('pending');
    } catch (error) {
      Alert.alert('Erro', 'Erro ao gerar pagamento');
    } finally {
      setIsLoading(false);
    }
  };

  const checkPaymentStatus = async () => {
    if (!payment) return;

    setIsLoading(true);
    try {
      // Verificar status real do pagamento
      const currentPayment = await paymentService.checkPaymentStatus(payment.id);
      
      if (currentPayment) {
        setPayment(currentPayment);
        setPaymentStatus(currentPayment.status);
        
        if (currentPayment.status === 'completed') {
          Alert.alert('Sucesso!', 'Pagamento confirmado! Sua reserva foi ativada.', [
            { text: 'OK', onPress: () => router.push('/(tabs)/' as any) }
          ]);
        } else {
          Alert.alert('Aguardando', 'Pagamento ainda está pendente. Continue aguardando ou simule o pagamento.');
        }
      }
    } catch (error) {
      Alert.alert('Erro', 'Erro ao verificar status do pagamento');
    } finally {
      setIsLoading(false);
    }
  };

  const simulatePayment = async () => {
    if (!payment) return;

    setIsLoading(true);
    try {
      // Simular confirmação de pagamento
      const success = await paymentService.simulatePaymentConfirmation(payment.id);
      
      if (success) {
        setPaymentStatus('completed');
        Alert.alert('Sucesso!', 'Pagamento confirmado! Sua reserva foi ativada.', [
          { text: 'OK', onPress: () => router.push('/(tabs)/' as any) }
        ]);
      } else {
        Alert.alert('Erro', 'Erro ao confirmar pagamento');
      }
    } catch (error) {
      Alert.alert('Erro', 'Erro ao confirmar pagamento');
    } finally {
      setIsLoading(false);
    }
  };

  const copyPixCode = async () => {
    if (payment?.pixCode) {
      await Clipboard.setString(payment.pixCode);
      Alert.alert('Código PIX copiado!', 'Cole no seu app bancário para pagar.');
    }
  };

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  if (!payment) {
    return (
      <ThemedView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#1A1A1A" />
        <View style={styles.loadingContainer}>
          <Ionicons name="hourglass-outline" size={64} color="#FF6B35" />
          <Text style={styles.loadingText}>Carregando pagamento...</Text>
        </View>
      </ThemedView>
    );
  }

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
        <Text style={styles.headerTitle}>Finalizar Pagamento</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Resumo da Reserva */}
        <View style={styles.reservationSummary}>
          <Text style={styles.summaryTitle}>🎬 Resumo da Reserva</Text>
          <View style={styles.summaryItem}>
            <Ionicons name="film-outline" size={20} color="#FF6B35" />
            <View style={styles.summaryItemContent}>
              <Text style={styles.summaryLabel}>Filme</Text>
              <Text style={styles.summaryValue}>{movieTitle}</Text>
            </View>
          </View>
          <View style={styles.summaryItem}>
            <Ionicons name="ticket-outline" size={20} color="#FF6B35" />
            <View style={styles.summaryItemContent}>
              <Text style={styles.summaryLabel}>Assentos</Text>
              <Text style={styles.summaryValue}>{seatNumbers}</Text>
            </View>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryTotal}>
            <Text style={styles.summaryTotalLabel}>Total</Text>
            <Text style={styles.summaryTotalValue}>R$ {parseFloat(amount as string).toFixed(2)}</Text>
          </View>
        </View>

        {/* Métodos de Pagamento */}
        <View style={styles.paymentMethods}>
          <Text style={styles.sectionTitle}>💳 Método de Pagamento</Text>
          
          <TouchableOpacity 
            style={[styles.paymentMethod, selectedPaymentMethod === 'pix' && styles.paymentMethodSelected]}
            onPress={() => setSelectedPaymentMethod('pix')}
          >
            <View style={styles.paymentMethodInfo}>
              <Ionicons name="qr-code-outline" size={24} color="#FF6B35" />
              <View style={styles.paymentMethodDetails}>
                <Text style={styles.paymentMethodName}>PIX</Text>
                <Text style={styles.paymentMethodDesc}>Pagamento instantâneo</Text>
              </View>
            </View>
            <View style={[styles.radioButton, selectedPaymentMethod === 'pix' && styles.radioButtonSelected]} />
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.paymentMethod, selectedPaymentMethod === 'card' && styles.paymentMethodSelected]}
            onPress={() => setSelectedPaymentMethod('card')}
          >
            <View style={styles.paymentMethodInfo}>
              <Ionicons name="card-outline" size={24} color="#FF6B35" />
              <View style={styles.paymentMethodDetails}>
                <Text style={styles.paymentMethodName}>Cartão de Crédito</Text>
                <Text style={styles.paymentMethodDesc}>Visa, Mastercard, Elo</Text>
              </View>
            </View>
            <View style={[styles.radioButton, selectedPaymentMethod === 'card' && styles.radioButtonSelected]} />
          </TouchableOpacity>
        </View>

        {/* PIX Payment */}
        {selectedPaymentMethod === 'pix' && (
          <View style={styles.pixContainer}>
            <Text style={styles.sectionTitle}>📱 Pagamento PIX</Text>
            
            {/* QR Code */}
            <View style={styles.qrCodeContainer}>
              <View style={styles.qrCodeWrapper}>
                <Ionicons name="qr-code" size={120} color="#333" />
                <Text style={styles.qrCodeText}>QR Code PIX</Text>
                <Text style={styles.qrCodeSubtext}>Escaneie com seu app bancário</Text>
              </View>
            </View>
            
            {/* Código PIX */}
            <View style={styles.pixCodeContainer}>
              <Text style={styles.pixCodeLabel}>Ou copie o código PIX:</Text>
              <TouchableOpacity 
                style={styles.pixCodeButton}
                onPress={copyPixCode}
              >
                <Text style={styles.pixCodeText} numberOfLines={2}>
                  {payment.pixCode}
                </Text>
                <Ionicons name="copy-outline" size={20} color="#FF6B35" />
              </TouchableOpacity>
            </View>

            {/* Instruções */}
            <View style={styles.instructionsContainer}>
              <Text style={styles.instructionsTitle}>Como pagar com PIX:</Text>
              <View style={styles.instructionItem}>
                <View style={styles.instructionNumber}>
                  <Text style={styles.instructionNumberText}>1</Text>
                </View>
                <Text style={styles.instructionText}>Abra o app do seu banco</Text>
              </View>
              <View style={styles.instructionItem}>
                <View style={styles.instructionNumber}>
                  <Text style={styles.instructionNumberText}>2</Text>
                </View>
                <Text style={styles.instructionText}>Escolha "Pagar com PIX"</Text>
              </View>
              <View style={styles.instructionItem}>
                <View style={styles.instructionNumber}>
                  <Text style={styles.instructionNumberText}>3</Text>
                </View>
                <Text style={styles.instructionText}>Escaneie o QR Code ou cole o código</Text>
              </View>
              <View style={styles.instructionItem}>
                <View style={styles.instructionNumber}>
                  <Text style={styles.instructionNumberText}>4</Text>
                </View>
                <Text style={styles.instructionText}>Confirme o pagamento</Text>
              </View>
            </View>
          </View>
        )}

        {/* Card Payment */}
        {selectedPaymentMethod === 'card' && (
          <View style={styles.cardContainer}>
            <Text style={styles.sectionTitle}>💳 Pagamento com Cartão</Text>
            <View style={styles.cardForm}>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Número do Cartão</Text>
                <View style={styles.input}>
                  <Text style={styles.inputPlaceholder}>1234 5678 9012 3456</Text>
                </View>
              </View>
              <View style={styles.inputRow}>
                <View style={[styles.inputGroup, { flex: 1, marginRight: 10 }]}>
                  <Text style={styles.inputLabel}>Validade</Text>
                  <View style={styles.input}>
                    <Text style={styles.inputPlaceholder}>MM/AA</Text>
                  </View>
                </View>
                <View style={[styles.inputGroup, { flex: 1, marginLeft: 10 }]}>
                  <Text style={styles.inputLabel}>CVV</Text>
                  <View style={styles.input}>
                    <Text style={styles.inputPlaceholder}>123</Text>
                  </View>
                </View>
              </View>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Nome no Cartão</Text>
                <View style={styles.input}>
                  <Text style={styles.inputPlaceholder}>JOÃO DA SILVA</Text>
                </View>
              </View>
            </View>
          </View>
        )}

        {/* Timer */}
        <View style={styles.timerContainer}>
          <Ionicons name="time-outline" size={24} color="#FF6B35" />
          <View style={styles.timerContent}>
            <Text style={styles.timerLabel}>Tempo restante para pagamento:</Text>
            <Text style={styles.timerValue}>{formatTime(timeRemaining)}</Text>
          </View>
        </View>

        {/* Botões */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity 
            style={styles.checkButton}
            onPress={checkPaymentStatus}
            disabled={isLoading}
          >
            <Ionicons name="refresh-outline" size={20} color="#FFFFFF" />
            <Text style={styles.checkButtonText}>
              {isLoading ? 'Verificando...' : 'Verificar Pagamento'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.simulateButton}
            onPress={simulatePayment}
            disabled={isLoading}
          >
            <Ionicons name="checkmark-circle-outline" size={20} color="#FFFFFF" />
            <Text style={styles.simulateButtonText}>
              Simular Pagamento (Demo)
            </Text>
          </TouchableOpacity>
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
  reservationSummary: {
    backgroundColor: '#1A1F3A',
    padding: 20,
    borderRadius: 15,
    marginBottom: 20,
  },
  summaryTitle: {
    fontSize: 18,
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginBottom: 15,
  },
  summaryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  summaryItemContent: {
    marginLeft: 15,
    flex: 1,
  },
  summaryLabel: {
    color: '#888',
    fontSize: 14,
    marginBottom: 2,
  },
  summaryValue: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  summaryDivider: {
    height: 1,
    backgroundColor: '#333',
    marginVertical: 15,
  },
  summaryTotal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryTotalLabel: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  summaryTotalValue: {
    color: '#FFD700',
    fontSize: 24,
    fontWeight: 'bold',
  },
  paymentMethods: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginBottom: 15,
  },
  paymentMethod: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#2A2A2A',
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#333',
  },
  paymentMethodSelected: {
    borderColor: '#FFD700',
  },
  paymentMethodInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  paymentMethodDetails: {
    marginLeft: 15,
  },
  paymentMethodName: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  paymentMethodDesc: {
    color: '#888',
    fontSize: 14,
  },
  radioButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#333',
  },
  radioButtonSelected: {
    borderColor: '#FF6B35',
    backgroundColor: '#FF6B35',
  },
  pixContainer: {
    marginBottom: 20,
  },
  qrCodeContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  qrCodeWrapper: {
    backgroundColor: '#FFFFFF',
    padding: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 200,
  },
  qrCodeText: {
    color: '#333',
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 10,
  },
  qrCodeSubtext: {
    color: '#666',
    fontSize: 14,
    marginTop: 5,
  },
  pixCodeContainer: {
    marginBottom: 20,
  },
  pixCodeLabel: {
    color: '#888',
    fontSize: 14,
    marginBottom: 10,
    textAlign: 'center',
  },
  pixCodeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1A1F3A',
    padding: 15,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#333',
  },
  pixCodeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontFamily: 'monospace',
    flex: 1,
    marginRight: 10,
  },
  instructionsContainer: {
    backgroundColor: '#1A1F3A',
    padding: 20,
    borderRadius: 15,
  },
  instructionsTitle: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginBottom: 15,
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
  cardContainer: {
    marginBottom: 20,
  },
  cardForm: {
    backgroundColor: '#1A1F3A',
    padding: 20,
    borderRadius: 15,
  },
  inputGroup: {
    marginBottom: 15,
  },
  inputRow: {
    flexDirection: 'row',
  },
  inputLabel: {
    color: '#FFFFFF',
    fontSize: 14,
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#2A2F4A',
    padding: 15,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#333',
  },
  inputPlaceholder: {
    color: '#888',
    fontSize: 16,
  },
  timerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1A1F3A',
    padding: 20,
    borderRadius: 15,
    marginBottom: 20,
  },
  timerContent: {
    marginLeft: 15,
    flex: 1,
  },
  timerLabel: {
    color: '#888',
    fontSize: 14,
    marginBottom: 5,
  },
  timerValue: {
    color: '#FF6B35',
    fontSize: 24,
    fontWeight: 'bold',
    fontFamily: 'monospace',
  },
  buttonContainer: {
    gap: 15,
    marginBottom: 30,
  },
  checkButton: {
    backgroundColor: '#007AFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 25,
    gap: 10,
  },
  checkButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  simulateButton: {
    backgroundColor: '#FF6B35',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 25,
    gap: 10,
  },
  simulateButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
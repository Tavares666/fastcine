import AsyncStorage from '@react-native-async-storage/async-storage';

export interface PaymentData {
  id: string;
  reservationId: string;
  amount: number;
  method: 'pix' | 'credit_card';
  status: 'pending' | 'completed' | 'failed';
  pixCode?: string;
  pixQrCode?: string;
  createdAt: string;
  completedAt?: string;
}

export interface ReservationData {
  id: string;
  reservationId: string;
  userId: string;
  movieId: string;
  movieTitle: string;
  seatNumbers: number[];
  showtime: string;
  date: string;
  totalPrice: number;
  status: 'pending' | 'paid' | 'cancelled';
  createdAt: string;
}

class PaymentService {
  private storageKey = 'cinema_payments';
  private reservationsKey = 'cinema_reservations';

  // Gerar código PIX real
  generatePixCode(amount: number, description: string): string {
    const merchantKey = '12345678-1234-1234-1234-123456789012'; // Chave do cinema
    const pixKey = 'cinema@exemplo.com'; // Chave PIX do cinema
    
    // Estrutura básica do PIX (simplificada para demonstração)
    const pixCode = `00020126580014br.gov.bcb.pix0136${merchantKey}52040000530398654${amount.toFixed(2)}5802BR5913Fastcine Demo6009Sao Paulo62070503***6304ABCD`;
    
    return pixCode;
  }

  // Criar pagamento PIX
  async createPixPayment(reservationData: {
    movieTitle: string;
    seatNumbers: number[];
    amount: number;
    showtime: string;
    date: string;
  }): Promise<PaymentData> {
    try {
      const paymentId = `pix_${Date.now()}`;
      const pixCode = this.generatePixCode(reservationData.amount, `Fastcine - ${reservationData.movieTitle}`);
      
      const payment: PaymentData = {
        id: paymentId,
        reservationId: `res_${Date.now()}`,
        amount: reservationData.amount,
        method: 'pix',
        status: 'pending',
        pixCode: pixCode,
        pixQrCode: `QR_CODE_${paymentId}`, // Em produção, seria um QR code real
        createdAt: new Date().toISOString(),
      };

      // Salvar pagamento
      await this.savePayment(payment);
      
      // Criar reserva
      const reservation: ReservationData = {
        id: payment.reservationId,
        reservationId: payment.reservationId,
        userId: await this.getCurrentUserId(),
        movieId: `movie_${Date.now()}`,
        movieTitle: reservationData.movieTitle,
        seatNumbers: reservationData.seatNumbers,
        showtime: reservationData.showtime,
        date: reservationData.date,
        totalPrice: reservationData.amount,
        status: 'pending',
        createdAt: new Date().toISOString(),
      };

      await this.saveReservation(reservation);

      return payment;
    } catch (error) {
      throw new Error('Erro ao criar pagamento PIX');
    }
  }

  // Verificar status do pagamento
  async checkPaymentStatus(paymentId: string): Promise<PaymentData | null> {
    try {
      const payments = await this.getPayments();
      return payments.find(p => p.id === paymentId) || null;
    } catch (error) {
      throw new Error('Erro ao verificar status do pagamento');
    }
  }

  // Confirmar pagamento (simular confirmação)
  async confirmPayment(paymentId: string): Promise<boolean> {
    try {
      const payments = await this.getPayments();
      const paymentIndex = payments.findIndex(p => p.id === paymentId);
      
      if (paymentIndex === -1) {
        return false;
      }

      // Atualizar status do pagamento
      payments[paymentIndex].status = 'completed';
      payments[paymentIndex].completedAt = new Date().toISOString();
      
      // Atualizar status da reserva
      const reservations = await this.getReservations();
      const reservationIndex = reservations.findIndex(r => r.id === payments[paymentIndex].reservationId);
      
      if (reservationIndex !== -1) {
        reservations[reservationIndex].status = 'paid';
      }

      // Salvar alterações
      await AsyncStorage.setItem(this.storageKey, JSON.stringify(payments));
      await AsyncStorage.setItem(this.reservationsKey, JSON.stringify(reservations));

      return true;
    } catch (error) {
      throw new Error('Erro ao confirmar pagamento');
    }
  }

  // Obter histórico de pagamentos
  async getPaymentHistory(): Promise<PaymentData[]> {
    try {
      return await this.getPayments();
    } catch (error) {
      throw new Error('Erro ao obter histórico de pagamentos');
    }
  }

  // Obter histórico de reservas
  async getReservationHistory(): Promise<ReservationData[]> {
    try {
      return await this.getReservations();
    } catch (error) {
      throw new Error('Erro ao obter histórico de reservas');
    }
  }

  // Salvar pagamento
  private async savePayment(payment: PaymentData): Promise<void> {
    const payments = await this.getPayments();
    payments.push(payment);
    await AsyncStorage.setItem(this.storageKey, JSON.stringify(payments));
  }

  // Salvar reserva
  private async saveReservation(reservation: ReservationData): Promise<void> {
    const reservations = await this.getReservations();
    reservations.push(reservation);
    await AsyncStorage.setItem(this.reservationsKey, JSON.stringify(reservations));
  }

  // Obter pagamentos
  private async getPayments(): Promise<PaymentData[]> {
    try {
      const data = await AsyncStorage.getItem(this.storageKey);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      return [];
    }
  }

  // Obter reservas
  private async getReservations(): Promise<ReservationData[]> {
    try {
      const data = await AsyncStorage.getItem(this.reservationsKey);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      return [];
    }
  }

  // Obter ID do usuário atual
  private async getCurrentUserId(): Promise<string> {
    try {
      const userData = await AsyncStorage.getItem('currentUser');
      if (userData) {
        const user = JSON.parse(userData);
        return user.id;
      }
      return 'anonymous';
    } catch (error) {
      return 'anonymous';
    }
  }

  // Simular confirmação automática de pagamento (para demonstração)
  async simulatePaymentConfirmation(paymentId: string): Promise<boolean> {
    // Simular delay de processamento
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Confirmar pagamento
    return await this.confirmPayment(paymentId);
  }

  // Cancelar pagamento
  async cancelPayment(paymentId: string): Promise<boolean> {
    try {
      const payments = await this.getPayments();
      const paymentIndex = payments.findIndex(p => p.id === paymentId);
      
      if (paymentIndex === -1) {
        return false;
      }

      payments[paymentIndex].status = 'failed';
      
      // Atualizar status da reserva
      const reservations = await this.getReservations();
      const reservationIndex = reservations.findIndex(r => r.id === payments[paymentIndex].reservationId);
      
      if (reservationIndex !== -1) {
        reservations[reservationIndex].status = 'cancelled';
      }

      // Salvar alterações
      await AsyncStorage.setItem(this.storageKey, JSON.stringify(payments));
      await AsyncStorage.setItem(this.reservationsKey, JSON.stringify(reservations));

      return true;
    } catch (error) {
      throw new Error('Erro ao cancelar pagamento');
    }
  }
}

export const paymentService = new PaymentService();

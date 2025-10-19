import { supabase, Payment } from './supabase';
import QRCode from 'react-native-qrcode-svg';

export interface PixPaymentData {
  reservation_id: string;
  amount: number;
  description: string;
}

export interface PixQRCodeData {
  pix_code: string;
  qr_code_base64: string;
  expires_at: string;
}

export const paymentService = {
  // Gerar pagamento PIX
  async generatePixPayment(paymentData: PixPaymentData): Promise<{ payment: Payment | null; error: string | null }> {
    try {
      // Gerar código PIX (simulado - em produção seria integrado com gateway real)
      const pixCode = this.generatePixCode(paymentData);
      
      // Criar registro de pagamento
      const { data, error } = await supabase
        .from('payments')
        .insert([{
          reservation_id: paymentData.reservation_id,
          amount: paymentData.amount,
          method: 'pix',
          status: 'pending',
          pix_code: pixCode,
          pix_qr_code: '', // Será preenchido após gerar QR Code
        }])
        .select()
        .single();

      if (error) {
        return { payment: null, error: error.message };
      }

      return { payment: data, error: null };
    } catch (error) {
      return { payment: null, error: 'Erro interno do servidor' };
    }
  },

  // Gerar código PIX (simulado)
  generatePixCode(paymentData: PixPaymentData): string {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(7);
    return `PIX${timestamp}${random}`.toUpperCase();
  },

  // Gerar QR Code PIX
  generatePixQRCode(pixCode: string, amount: number): string {
    // Em produção, isso seria integrado com um serviço real de PIX
    // Por enquanto, retornamos um QR Code simulado
    const pixData = {
      pixKey: 'cinema@email.com',
      amount: amount,
      description: 'Reserva de Cinema',
      merchantName: 'Cinema App',
      merchantCity: 'São Paulo',
      txid: pixCode,
    };

    // Converter para string PIX
    const pixString = this.convertToPixString(pixData);
    
    // Gerar QR Code (em produção, usar biblioteca real)
    return pixString;
  },

  // Converter dados para string PIX (formato EMV)
  convertToPixString(pixData: any): string {
    // Implementação simplificada do formato EMV PIX
    // Em produção, usar biblioteca especializada
    return `00020126580014br.gov.bcb.pix0136${pixData.pixKey}520400005303986540${pixData.amount.toString().padStart(2, '0')}5802BR5913${pixData.merchantName}6008${pixData.merchantCity}62070503***6304${this.calculateCRC16(pixData.pixKey + pixData.amount.toString())}`;
  },

  // Calcular CRC16 (simulado)
  calculateCRC16(data: string): string {
    // Implementação simplificada
    return 'ABCD';
  },

  // Verificar status do pagamento
  async checkPaymentStatus(paymentId: string): Promise<{ status: string; error: string | null }> {
    try {
      const { data, error } = await supabase
        .from('payments')
        .select('status')
        .eq('id', paymentId)
        .single();

      if (error) {
        return { status: '', error: error.message };
      }

      return { status: data.status, error: null };
    } catch (error) {
      return { status: '', error: 'Erro interno do servidor' };
    }
  },

  // Atualizar status do pagamento
  async updatePaymentStatus(paymentId: string, status: 'pending' | 'completed' | 'failed'): Promise<{ error: string | null }> {
    try {
      const { error } = await supabase
        .from('payments')
        .update({ status })
        .eq('id', paymentId);

      if (error) {
        return { error: error.message };
      }

      // Se o pagamento foi confirmado, atualizar o status da reserva
      if (status === 'completed') {
        const { data: payment } = await supabase
          .from('payments')
          .select('reservation_id')
          .eq('id', paymentId)
          .single();

        if (payment) {
          await supabase
            .from('seat_reservations')
            .update({ payment_status: 'paid' })
            .eq('id', payment.reservation_id);
        }
      }

      return { error: null };
    } catch (error) {
      return { error: 'Erro interno do servidor' };
    }
  },

  // Simular confirmação de pagamento PIX (para demonstração)
  async simulatePixConfirmation(paymentId: string): Promise<{ error: string | null }> {
    try {
      // Aguardar 5 segundos para simular processamento
      await new Promise(resolve => setTimeout(resolve, 5000));
      
      // Atualizar status para confirmado
      return await this.updatePaymentStatus(paymentId, 'completed');
    } catch (error) {
      return { error: 'Erro ao confirmar pagamento' };
    }
  },

  // Buscar histórico de pagamentos do usuário
  async getUserPayments(userId: string): Promise<{ payments: Payment[]; error: string | null }> {
    try {
      const { data, error } = await supabase
        .from('payments')
        .select(`
          *,
          seat_reservations (
            movies (
              title
            )
          )
        `)
        .eq('seat_reservations.user_id', userId)
        .order('created_at', { ascending: false });

      if (error) {
        return { payments: [], error: error.message };
      }

      return { payments: data || [], error: null };
    } catch (error) {
      return { payments: [], error: 'Erro interno do servidor' };
    }
  },
};

// Componente para exibir QR Code PIX
export const PixQRCode: React.FC<{ pixCode: string; amount: number }> = ({ pixCode, amount }) => {
  const qrCodeData = paymentService.generatePixQRCode(pixCode, amount);

  return (
    <QRCode
      value={qrCodeData}
      size={200}
      color="#000000"
      backgroundColor="#FFFFFF"
    />
  );
}; 
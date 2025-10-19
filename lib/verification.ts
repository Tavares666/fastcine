import AsyncStorage from '@react-native-async-storage/async-storage';

export interface VerificationData {
  id: string;
  type: 'email' | 'sms';
  contact: string; // email ou telefone
  code: string;
  status: 'pending' | 'verified' | 'expired';
  createdAt: string;
  verifiedAt?: string;
  attempts: number;
  maxAttempts: number;
}

class VerificationService {
  private storageKey = 'verification_codes';
  private readonly CODE_EXPIRY_MINUTES = 10;
  private readonly MAX_ATTEMPTS = 3;

  // Gerar código de verificação
  generateVerificationCode(): string {
    return Math.floor(100000 + Math.random() * 900000).toString(); // 6 dígitos
  }

  // Enviar código por email (simulado)
  async sendEmailVerification(email: string): Promise<{ success: boolean; error?: string }> {
    try {
      const code = this.generateVerificationCode();
      
      // Simular envio de email
      console.log(`📧 Email enviado para ${email} com código: ${code}`);
      
      // Salvar código de verificação
      const verification: VerificationData = {
        id: `email_${Date.now()}`,
        type: 'email',
        contact: email,
        code: code,
        status: 'pending',
        createdAt: new Date().toISOString(),
        attempts: 0,
        maxAttempts: this.MAX_ATTEMPTS,
      };

      await this.saveVerification(verification);
      
      // Em produção, aqui seria feita a integração real com serviço de email
      // como SendGrid, AWS SES, etc.
      
      return { success: true };
    } catch (error) {
      return { success: false, error: 'Erro ao enviar email de verificação' };
    }
  }

  // Enviar código por SMS (simulado)
  async sendSmsVerification(phone: string): Promise<{ success: boolean; error?: string }> {
    try {
      const code = this.generateVerificationCode();
      
      // Simular envio de SMS
      console.log(`📱 SMS enviado para ${phone} com código: ${code}`);
      
      // Salvar código de verificação
      const verification: VerificationData = {
        id: `sms_${Date.now()}`,
        type: 'sms',
        contact: phone,
        code: code,
        status: 'pending',
        createdAt: new Date().toISOString(),
        attempts: 0,
        maxAttempts: this.MAX_ATTEMPTS,
      };

      await this.saveVerification(verification);
      
      // Em produção, aqui seria feita a integração real com serviço de SMS
      // como Twilio, AWS SNS, etc.
      
      return { success: true };
    } catch (error) {
      return { success: false, error: 'Erro ao enviar SMS de verificação' };
    }
  }

  // Verificar código
  async verifyCode(contact: string, inputCode: string): Promise<{ success: boolean; error?: string }> {
    try {
      const verifications = await this.getVerifications();
      const verification = verifications.find(v => 
        v.contact === contact && v.status === 'pending'
      );

      if (!verification) {
        return { success: false, error: 'Código não encontrado ou já expirado' };
      }

      // Verificar se não excedeu o número de tentativas
      if (verification.attempts >= verification.maxAttempts) {
        verification.status = 'expired';
        await this.saveVerification(verification);
        return { success: false, error: 'Número máximo de tentativas excedido' };
      }

      // Verificar se o código não expirou
      const createdAt = new Date(verification.createdAt);
      const now = new Date();
      const diffMinutes = (now.getTime() - createdAt.getTime()) / (1000 * 60);
      
      if (diffMinutes > this.CODE_EXPIRY_MINUTES) {
        verification.status = 'expired';
        await this.saveVerification(verification);
        return { success: false, error: 'Código expirado' };
      }

      // Incrementar tentativas
      verification.attempts += 1;

      // Verificar se o código está correto
      if (verification.code === inputCode) {
        verification.status = 'verified';
        verification.verifiedAt = new Date().toISOString();
        await this.saveVerification(verification);
        return { success: true };
      } else {
        await this.saveVerification(verification);
        return { success: false, error: 'Código incorreto' };
      }
    } catch (error) {
      return { success: false, error: 'Erro ao verificar código' };
    }
  }

  // Obter status da verificação
  async getVerificationStatus(contact: string): Promise<VerificationData | null> {
    try {
      const verifications = await this.getVerifications();
      return verifications.find(v => v.contact === contact) || null;
    } catch (error) {
      return null;
    }
  }

  // Limpar verificações expiradas
  async cleanExpiredVerifications(): Promise<void> {
    try {
      const verifications = await this.getVerifications();
      const now = new Date();
      
      const activeVerifications = verifications.filter(v => {
        if (v.status !== 'pending') return false;
        
        const createdAt = new Date(v.createdAt);
        const diffMinutes = (now.getTime() - createdAt.getTime()) / (1000 * 60);
        
        return diffMinutes <= this.CODE_EXPIRY_MINUTES;
      });

      await AsyncStorage.setItem(this.storageKey, JSON.stringify(activeVerifications));
    } catch (error) {
      console.error('Erro ao limpar verificações expiradas:', error);
    }
  }

  // Salvar verificação
  private async saveVerification(verification: VerificationData): Promise<void> {
    try {
      const verifications = await this.getVerifications();
      const index = verifications.findIndex(v => v.id === verification.id);
      
      if (index >= 0) {
        verifications[index] = verification;
      } else {
        verifications.push(verification);
      }
      
      await AsyncStorage.setItem(this.storageKey, JSON.stringify(verifications));
    } catch (error) {
      throw new Error('Erro ao salvar verificação');
    }
  }

  // Obter verificações
  private async getVerifications(): Promise<VerificationData[]> {
    try {
      const data = await AsyncStorage.getItem(this.storageKey);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      return [];
    }
  }

  // Simular recebimento de código (para demonstração)
  async simulateCodeReceived(contact: string): Promise<string | null> {
    try {
      const verification = await this.getVerificationStatus(contact);
      if (verification && verification.status === 'pending') {
        return verification.code;
      }
      return null;
    } catch (error) {
      return null;
    }
  }

  // Validar formato de email
  isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // Validar formato de telefone
  isValidPhone(phone: string): boolean {
    // Remove caracteres não numéricos
    const cleanPhone = phone.replace(/\D/g, '');
    // Verifica se tem 10 ou 11 dígitos (com DDD)
    return cleanPhone.length >= 10 && cleanPhone.length <= 11;
  }

  // Formatar telefone
  formatPhone(phone: string): string {
    const cleanPhone = phone.replace(/\D/g, '');
    
    if (cleanPhone.length === 11) {
      return cleanPhone.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
    } else if (cleanPhone.length === 10) {
      return cleanPhone.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
    }
    
    return phone;
  }
}

export const verificationService = new VerificationService();

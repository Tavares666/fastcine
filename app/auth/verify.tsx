import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    Alert,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';

import { ThemedView } from '@/components/ThemedView';
import { useAuth } from '@/lib/auth-context';
import { VerificationData, verificationService } from '@/lib/verification';

export default function VerificationScreen() {
  const router = useRouter();
  const { register } = useAuth();
  const { type, contact, name, phone, password } = useLocalSearchParams();
  
  const [code, setCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [verification, setVerification] = useState<VerificationData | null>(null);
  const [timeRemaining, setTimeRemaining] = useState(600); // 10 minutos
  const [canResend, setCanResend] = useState(false);

  useEffect(() => {
    loadVerificationStatus();
    
    // Timer para contagem regressiva
    const timer = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 60) {
          setCanResend(true);
        }
        return prev > 0 ? prev - 1 : 0;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const loadVerificationStatus = async () => {
    try {
      const status = await verificationService.getVerificationStatus(contact as string);
      setVerification(status);
    } catch (error) {
      console.error('Erro ao carregar status da verificação:', error);
    }
  };

  const handleVerifyCode = async () => {
    if (!code.trim()) {
      Alert.alert('Erro', 'Digite o código de verificação');
      return;
    }

    if (code.length !== 6) {
      Alert.alert('Erro', 'O código deve ter 6 dígitos');
      return;
    }

    setIsLoading(true);
    try {
      const result = await verificationService.verifyCode(contact as string, code);
      
      if (result.success) {
        // Se temos dados de cadastro, completar o registro
        if (name && phone && password) {
          const registerResult = await register(
            contact as string,
            password as string,
            name as string,
            phone as string
          );

          if (registerResult.success) {
            Alert.alert(
              'Sucesso!',
              'Email verificado e conta criada com sucesso!',
              [
                { 
                  text: 'OK', 
                  onPress: () => router.replace('/auth/login')
                }
              ]
            );
          } else {
            Alert.alert('Erro', registerResult.error || 'Erro ao criar conta');
          }
        } else {
          Alert.alert(
            'Sucesso!',
            `${type === 'email' ? 'Email' : 'Telefone'} verificado com sucesso!`,
            [
              { 
                text: 'OK', 
                onPress: () => router.back()
              }
            ]
          );
        }
      } else {
        Alert.alert('Erro', result.error || 'Código inválido');
      }
    } catch (error) {
      Alert.alert('Erro', 'Erro ao verificar código');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendCode = async () => {
    setIsLoading(true);
    try {
      const result = type === 'email' 
        ? await verificationService.sendEmailVerification(contact as string)
        : await verificationService.sendSmsVerification(contact as string);
      
      if (result.success) {
        setTimeRemaining(600);
        setCanResend(false);
        Alert.alert('Sucesso', 'Código reenviado com sucesso!');
      } else {
        Alert.alert('Erro', result.error || 'Erro ao reenviar código');
      }
    } catch (error) {
      Alert.alert('Erro', 'Erro ao reenviar código');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSimulateCode = async () => {
    try {
      const receivedCode = await verificationService.simulateCodeReceived(contact as string);
      if (receivedCode) {
        setCode(receivedCode);
        Alert.alert('Código Simulado', `Código recebido: ${receivedCode}\n\n(Para demonstração)`);
      } else {
        Alert.alert('Erro', 'Nenhum código pendente encontrado');
      }
    } catch (error) {
      Alert.alert('Erro', 'Erro ao simular código');
    }
  };

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const formatContact = (contact: string, type: string) => {
    if (type === 'email') {
      return contact;
    } else {
      return verificationService.formatPhone(contact);
    }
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
        <Text style={styles.headerTitle}>Verificação</Text>
        <View style={styles.placeholder} />
      </View>

      <View style={styles.content}>
        {/* Ícone */}
        <View style={styles.iconContainer}>
          <Ionicons 
            name={type === 'email' ? 'mail' : 'phone-portrait'} 
            size={64} 
            color="#FF6B35" 
          />
        </View>

        {/* Título */}
        <Text style={styles.title}>
          Verificar {type === 'email' ? 'Email' : 'Telefone'}
        </Text>

        {/* Descrição */}
        <Text style={styles.description}>
          Enviamos um código de 6 dígitos para:
        </Text>

        <Text style={styles.contactText}>
          {formatContact(contact as string, type as string)}
        </Text>

        {/* Input do código */}
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.codeInput}
            placeholder="000000"
            placeholderTextColor="#666"
            value={code}
            onChangeText={setCode}
            keyboardType="numeric"
            maxLength={6}
            autoFocus
            textAlign="center"
          />
        </View>

        {/* Timer */}
        <View style={styles.timerContainer}>
          <Ionicons name="time-outline" size={20} color="#FF6B35" />
          <Text style={styles.timerText}>
            Código expira em: {formatTime(timeRemaining)}
          </Text>
        </View>

        {/* Botões */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity 
            style={[styles.verifyButton, isLoading && styles.buttonDisabled]}
            onPress={handleVerifyCode}
            disabled={isLoading}
          >
            <Ionicons name="checkmark-circle" size={20} color="#FFFFFF" />
            <Text style={styles.verifyButtonText}>
              {isLoading ? 'Verificando...' : 'Verificar Código'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[
              styles.resendButton, 
              (!canResend || isLoading) && styles.buttonDisabled
            ]}
            onPress={handleResendCode}
            disabled={!canResend || isLoading}
          >
            <Ionicons name="refresh" size={20} color="#FF6B35" />
            <Text style={styles.resendButtonText}>
              Reenviar Código
            </Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.simulateButton}
            onPress={handleSimulateCode}
          >
            <Ionicons name="eye" size={20} color="#FFFFFF" />
            <Text style={styles.simulateButtonText}>
              Ver Código (Demo)
            </Text>
          </TouchableOpacity>
        </View>

        {/* Instruções */}
        <View style={styles.instructionsContainer}>
          <Text style={styles.instructionsTitle}>Como verificar:</Text>
          
          {type === 'email' ? (
            <>
              <Text style={styles.instruction}>1. Verifique sua caixa de entrada</Text>
              <Text style={styles.instruction}>2. Procure pelo email do Fastcine</Text>
              <Text style={styles.instruction}>3. Digite o código de 6 dígitos</Text>
            </>
          ) : (
            <>
              <Text style={styles.instruction}>1. Verifique suas mensagens SMS</Text>
              <Text style={styles.instruction}>2. Procure pelo código de verificação</Text>
              <Text style={styles.instruction}>3. Digite o código de 6 dígitos</Text>
            </>
          )}
        </View>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1A1A1A',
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
    alignItems: 'center',
  },
  iconContainer: {
    marginTop: 40,
    marginBottom: 30,
  },
  title: {
    fontSize: 24,
    color: '#FFFFFF',
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 15,
  },
  description: {
    fontSize: 16,
    color: '#888',
    textAlign: 'center',
    marginBottom: 10,
  },
  contactText: {
    fontSize: 18,
    color: '#FF6B35',
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 40,
  },
  inputContainer: {
    marginBottom: 30,
  },
  codeInput: {
    backgroundColor: '#1A1F3A',
    borderWidth: 2,
    borderColor: '#333',
    borderRadius: 12,
    padding: 20,
    fontSize: 24,
    color: '#FFFFFF',
    fontWeight: 'bold',
    letterSpacing: 8,
    minWidth: 200,
    textAlign: 'center',
  },
  timerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 30,
  },
  timerText: {
    color: '#FF6B35',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
    fontFamily: 'monospace',
  },
  buttonContainer: {
    width: '100%',
    gap: 15,
    marginBottom: 40,
  },
  verifyButton: {
    backgroundColor: '#4CAF50',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 25,
    gap: 10,
  },
  verifyButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  resendButton: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: '#FF6B35',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 25,
    gap: 10,
  },
  resendButtonText: {
    color: '#FF6B35',
    fontSize: 16,
    fontWeight: 'bold',
  },
  simulateButton: {
    backgroundColor: '#666',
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
  buttonDisabled: {
    opacity: 0.5,
  },
  instructionsContainer: {
    backgroundColor: '#1A1F3A',
    padding: 20,
    borderRadius: 15,
    width: '100%',
  },
  instructionsTitle: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
  },
  instruction: {
    fontSize: 14,
    color: '#888',
    marginBottom: 8,
    textAlign: 'center',
  },
});

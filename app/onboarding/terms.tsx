import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
    Alert,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

export default function TermsScreen() {
  const router = useRouter();
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [acceptedPrivacy, setAcceptedPrivacy] = useState(false);
  const [acceptedData, setAcceptedData] = useState(false);

  const handleContinue = () => {
    if (!acceptedTerms || !acceptedPrivacy || !acceptedData) {
      Alert.alert(
        'Aceite Necessário',
        'Você deve aceitar todos os termos para continuar usando o aplicativo.',
        [{ text: 'OK' }]
      );
      return;
    }

    Alert.alert(
      'Termos Aceitos!',
      'Obrigado por aceitar nossos termos. Agora você pode usar o aplicativo com segurança.',
      [
        { 
          text: 'Continuar', 
          onPress: () => router.push('/auth/register')
        }
      ]
    );
  };

  const toggleTerms = () => setAcceptedTerms(!acceptedTerms);
  const togglePrivacy = () => setAcceptedPrivacy(!acceptedPrivacy);
  const toggleData = () => setAcceptedData(!acceptedData);

  const allAccepted = acceptedTerms && acceptedPrivacy && acceptedData;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1A1A1A" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Termos e Privacidade</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Introduction */}
        <View style={styles.introContainer}>
          <Ionicons name="shield-checkmark" size={48} color="#FF6B35" />
          <Text style={styles.introTitle}>Proteção e Transparência</Text>
          <Text style={styles.introDescription}>
            Nosso compromisso é proteger seus dados e ser transparente sobre como os utilizamos.
          </Text>
        </View>

        {/* Terms of Service */}
        <View style={styles.section}>
          <TouchableOpacity style={styles.termsItem} onPress={toggleTerms}>
            <View style={styles.termsHeader}>
              <View style={styles.termsIcon}>
                <Ionicons name="document-text" size={24} color="#FF6B35" />
              </View>
              <View style={styles.termsContent}>
                <Text style={styles.termsTitle}>Termos de Uso</Text>
                <Text style={styles.termsDescription}>
                  Condições gerais para uso do aplicativo Fastcine
                </Text>
              </View>
              <View style={[styles.checkbox, acceptedTerms && styles.checkboxSelected]}>
                {acceptedTerms && <Ionicons name="checkmark" size={16} color="#FFFFFF" />}
              </View>
            </View>
          </TouchableOpacity>

          {/* Terms Content */}
          <ScrollView style={styles.termsContent} showsVerticalScrollIndicator={false}>
            <Text style={styles.termsText}>
              <Text style={styles.bold}>1. Aceitação dos Termos</Text>{'\n'}
              Ao usar o aplicativo Fastcine, você concorda com estes termos de uso.{'\n\n'}
              
              <Text style={styles.bold}>2. Uso do Aplicativo</Text>{'\n'}
              O aplicativo é destinado para reserva de ingressos de cinema. É proibido usar para fins ilegais.{'\n\n'}
              
              <Text style={styles.bold}>3. Responsabilidades do Usuário</Text>{'\n'}
              Você é responsável por manter a segurança de sua conta e por todas as atividades realizadas.{'\n\n'}
              
              <Text style={styles.bold}>4. Modificações</Text>{'\n'}
              Reservamo-nos o direito de modificar estes termos a qualquer momento.
            </Text>
          </ScrollView>
        </View>

        {/* Privacy Policy */}
        <View style={styles.section}>
          <TouchableOpacity style={styles.termsItem} onPress={togglePrivacy}>
            <View style={styles.termsHeader}>
              <View style={styles.termsIcon}>
                <Ionicons name="lock-closed" size={24} color="#4CAF50" />
              </View>
              <View style={styles.termsContent}>
                <Text style={styles.termsTitle}>Política de Privacidade</Text>
                <Text style={styles.termsDescription}>
                  Como coletamos, usamos e protegemos seus dados pessoais
                </Text>
              </View>
              <View style={[styles.checkbox, acceptedPrivacy && styles.checkboxSelected]}>
                {acceptedPrivacy && <Ionicons name="checkmark" size={16} color="#FFFFFF" />}
              </View>
            </View>
          </TouchableOpacity>

          {/* Privacy Content */}
          <ScrollView style={styles.termsContent} showsVerticalScrollIndicator={false}>
            <Text style={styles.termsText}>
              <Text style={styles.bold}>Coleta de Dados</Text>{'\n'}
              Coletamos apenas os dados necessários para fornecer nossos serviços.{'\n\n'}
              
              <Text style={styles.bold}>Uso dos Dados</Text>{'\n'}
              Seus dados são usados para processar reservas, enviar notificações e melhorar nossos serviços.{'\n\n'}
              
              <Text style={styles.bold}>Compartilhamento</Text>{'\n'}
              Não compartilhamos seus dados pessoais com terceiros sem seu consentimento.{'\n\n'}
              
              <Text style={styles.bold}>Segurança</Text>{'\n'}
              Implementamos medidas de segurança para proteger seus dados contra acesso não autorizado.
            </Text>
          </ScrollView>
        </View>

        {/* Data Protection (LGPD) */}
        <View style={styles.section}>
          <TouchableOpacity style={styles.termsItem} onPress={toggleData}>
            <View style={styles.termsHeader}>
              <View style={styles.termsIcon}>
                <Ionicons name="shield" size={24} color="#2196F3" />
              </View>
              <View style={styles.termsContent}>
                <Text style={styles.termsTitle}>Proteção de Dados (LGPD)</Text>
                <Text style={styles.termsDescription}>
                  Seus direitos conforme a Lei Geral de Proteção de Dados
                </Text>
              </View>
              <View style={[styles.checkbox, acceptedData && styles.checkboxSelected]}>
                {acceptedData && <Ionicons name="checkmark" size={16} color="#FFFFFF" />}
              </View>
            </View>
          </TouchableOpacity>

          {/* LGPD Content */}
          <ScrollView style={styles.termsContent} showsVerticalScrollIndicator={false}>
            <Text style={styles.termsText}>
              <Text style={styles.bold}>Seus Direitos</Text>{'\n'}
              • Acesso aos seus dados pessoais{'\n'}
              • Correção de dados incorretos{'\n'}
              • Exclusão dos seus dados{'\n'}
              • Portabilidade dos dados{'\n'}
              • Revogação do consentimento{'\n\n'}
              
              <Text style={styles.bold}>Base Legal</Text>{'\n'}
              Processamos seus dados com base no seu consentimento e para execução de contrato.{'\n\n'}
              
              <Text style={styles.bold}>Contato</Text>{'\n'}
              Para exercer seus direitos, entre em contato: privacidade@fastcine.com
            </Text>
          </ScrollView>
        </View>

        {/* Contact Info */}
        <View style={styles.contactContainer}>
          <Text style={styles.contactTitle}>Dúvidas?</Text>
          <Text style={styles.contactText}>
            Entre em contato conosco:{'\n'}
            📧 suporte@fastcine.com{'\n'}
            📞 (11) 3000-0000{'\n'}
            💬 Chat no aplicativo
          </Text>
        </View>
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        <View style={styles.acceptanceContainer}>
          <View style={[styles.checkbox, allAccepted && styles.checkboxSelected]}>
            {allAccepted && <Ionicons name="checkmark" size={16} color="#FFFFFF" />}
          </View>
          <Text style={styles.acceptanceText}>
            Aceito todos os termos e políticas acima
          </Text>
        </View>
        
        <TouchableOpacity 
          style={[
            styles.continueButton, 
            !allAccepted && styles.continueButtonDisabled
          ]} 
          onPress={handleContinue}
          disabled={!allAccepted}
        >
          <Text style={styles.continueText}>Continuar</Text>
          <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
    </View>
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
    paddingHorizontal: 20,
    paddingTop: (StatusBar.currentHeight || 0) + 10,
    paddingBottom: 20,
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
    paddingHorizontal: 20,
  },
  introContainer: {
    alignItems: 'center',
    paddingVertical: 30,
    marginBottom: 20,
  },
  introTitle: {
    fontSize: 24,
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  introDescription: {
    fontSize: 16,
    color: '#CCCCCC',
    textAlign: 'center',
    lineHeight: 24,
    maxWidth: 300,
  },
  section: {
    marginBottom: 30,
  },
  termsItem: {
    backgroundColor: '#1A1F3A',
    borderRadius: 15,
    marginBottom: 15,
    overflow: 'hidden',
  },
  termsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  termsIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#2A2A2A',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  termsContent: {
    flex: 1,
  },
  termsTitle: {
    fontSize: 18,
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginBottom: 4,
  },
  termsDescription: {
    fontSize: 14,
    color: '#CCCCCC',
    lineHeight: 20,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#333',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxSelected: {
    backgroundColor: '#4CAF50',
    borderColor: '#4CAF50',
  },
  termsText: {
    fontSize: 14,
    color: '#CCCCCC',
    lineHeight: 22,
    padding: 20,
  },
  bold: {
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  contactContainer: {
    backgroundColor: '#1A1F3A',
    padding: 20,
    borderRadius: 15,
    marginBottom: 20,
  },
  contactTitle: {
    fontSize: 18,
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginBottom: 12,
  },
  contactText: {
    fontSize: 14,
    color: '#CCCCCC',
    lineHeight: 22,
  },
  footer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  acceptanceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  acceptanceText: {
    fontSize: 16,
    color: '#FFFFFF',
    marginLeft: 12,
    flex: 1,
  },
  continueButton: {
    backgroundColor: '#FF6B35',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 25,
    gap: 10,
  },
  continueButtonDisabled: {
    backgroundColor: '#666',
    opacity: 0.6,
  },
  continueText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

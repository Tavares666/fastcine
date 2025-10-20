import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Alert,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

import { ThemedView } from '@/components/ThemedView';
import { useAuth } from '@/lib/auth-context';

const { width, height } = Dimensions.get('window');

export default function AdminLoginScreen() {
  const router = useRouter();
  const { adminLogin } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [adminCode, setAdminCode] = useState('');

  const handleAdminLogin = async () => {
    if (!email || !password || !adminCode) {
      Alert.alert('Erro', 'Preencha todos os campos');
      return;
    }

    // Verificar código de administrador
    if (adminCode !== 'ADMIN2024') {
      Alert.alert('Erro', 'Código de administrador inválido');
      return;
    }

    setIsLoading(true);

    try {
      const { success, error } = await adminLogin(email, password);
      
      if (!success) {
        Alert.alert('Erro', error || 'Erro ao fazer login de administrador');
        setIsLoading(false);
        return;
      }

      Alert.alert(
        'Sucesso!', 
        'Login de administrador realizado com sucesso!',
        [{ text: 'OK', onPress: () => router.replace('/telas_extras/admin') }]
      );
    } catch (error) {
      Alert.alert('Erro', 'Erro interno do servidor');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackToLogin = () => {
    router.back();
  };

  const handleDemoAdminLogin = () => {
    // Preencher com credenciais de exemplo
    setEmail('admin@fastcine.com');
    setPassword('admin123');
    setAdminCode('ADMIN2024');
    
    Alert.alert(
      'Credenciais de Admin',
      'Para usar esta tela, você precisa criar um usuário no Firestore com role "admin" ou "super".\n\nCampo "role" deve ser: "admin", "user" ou "super"',
      [{ text: 'OK' }]
    );
  };

  return (
    <ThemedView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0A0E27" />
      
      <KeyboardAvoidingView 
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* Background Gradient Effect */}
        <View style={styles.backgroundGradient} />
        
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back() as any}>
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          
          <View style={styles.logoContainer}>
            <Ionicons name="shield" size={50} color="#FF6B35" />
            <Text style={styles.logoText}>Admin Panel</Text>
          </View>
          <Text style={styles.welcomeText}>Acesso Administrativo</Text>
          <Text style={styles.subtitleText}>Faça login como administrador</Text>
        </View>

        {/* Security Notice */}
        <View style={styles.securityNotice}>
          <Ionicons name="shield-checkmark" size={24} color="#34C759" />
          <View style={styles.securityText}>
            <Text style={styles.securityTitle}>Acesso Seguro</Text>
            <Text style={styles.securityDescription}>
              Esta área é restrita a administradores autorizados
            </Text>
          </View>
        </View>

        {/* Admin Login Form */}
        <View style={styles.form}>
          <View style={styles.inputContainer}>
            <Ionicons name="mail-outline" size={20} color="#FF6B35" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Email de administrador"
              placeholderTextColor="#666"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          <View style={styles.inputContainer}>
            <Ionicons name="lock-closed-outline" size={20} color="#FF6B35" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Senha"
              placeholderTextColor="#666"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
            />
            <TouchableOpacity
              style={styles.passwordToggle}
              onPress={() => setShowPassword(!showPassword)}
            >
              <Ionicons 
                name={showPassword ? "eye-off-outline" : "eye-outline"} 
                size={20} 
                color="#888" 
              />
            </TouchableOpacity>
          </View>

          <View style={styles.inputContainer}>
            <Ionicons name="key-outline" size={20} color="#FF6B35" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Código de administrador"
              placeholderTextColor="#666"
              value={adminCode}
              onChangeText={setAdminCode}
              autoCapitalize="characters"
              autoCorrect={false}
            />
          </View>

          <TouchableOpacity 
            style={styles.forgotPassword}
            onPress={() => {
              Alert.alert(
                'Recuperar Acesso',
                'Entre em contato com o super administrador para recuperar seu acesso.',
                [{ text: 'OK' }]
              );
            }}
          >
            <Text style={styles.forgotPasswordText}>Esqueceu as credenciais?</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.loginButton, isLoading && styles.loginButtonDisabled]} 
            onPress={handleAdminLogin}
            disabled={isLoading}
          >
            {isLoading ? (
              <View style={styles.loadingContainer}>
                <Ionicons name="refresh" size={20} color="#FFFFFF" />
                <Text style={styles.loginButtonText}>Verificando...</Text>
              </View>
            ) : (
              <View style={styles.loginButtonContent}>
                <Ionicons name="shield-checkmark-outline" size={20} color="#FFFFFF" />
                <Text style={styles.loginButtonText}>Acessar Admin</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Demo Credentials */}
        <View style={styles.demoContainer}>
          <Text style={styles.demoTitle}>🔐 Demonstração Admin</Text>
          <TouchableOpacity 
            style={styles.demoButton}
            onPress={handleDemoAdminLogin}
          >
            <Ionicons name="shield" size={16} color="#FF6B35" />
            <Text style={styles.demoButtonText}>Preencher Credenciais Demo</Text>
          </TouchableOpacity>
          <Text style={styles.demoInfo}>
            Para testar, crie um usuário com role &apos;admin&apos; no Firestore{'\n'}
            Email: seu@email.com{'\n'}
            Senha: sua_senha{'\n'}
            Código: ADMIN2024
          </Text>
        </View>

        {/* Admin Features Preview */}
        <View style={styles.featuresContainer}>
          <Text style={styles.featuresTitle}>Funcionalidades Administrativas:</Text>
          <View style={styles.featuresList}>
            <View style={styles.featureItem}>
              <Ionicons name="film-outline" size={16} color="#FF6B35" />
              <Text style={styles.featureText}>Gerenciar filmes</Text>
            </View>
            <View style={styles.featureItem}>
              <Ionicons name="ticket-outline" size={16} color="#FF6B35" />
              <Text style={styles.featureText}>Controlar reservas</Text>
            </View>
            <View style={styles.featureItem}>
              <Ionicons name="cash-outline" size={16} color="#FF6B35" />
              <Text style={styles.featureText}>Configurar preços</Text>
            </View>
            <View style={styles.featureItem}>
              <Ionicons name="analytics-outline" size={16} color="#FF6B35" />
              <Text style={styles.featureText}>Relatórios e estatísticas</Text>
            </View>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Não é administrador?</Text>
          <TouchableOpacity onPress={handleBackToLogin}>
            <Text style={styles.loginText}>Voltar ao login</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0E27',
  },
  keyboardView: {
    flex: 1,
  },
  backgroundGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: height * 0.4,
    backgroundColor: '#1A1F3A',
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  header: {
    alignItems: 'center',
    paddingTop: (StatusBar.currentHeight || 0) + 20,
    paddingBottom: 30,
    position: 'relative',
  },
  backButton: {
    position: 'absolute',
    top: (StatusBar.currentHeight || 0) + 20,
    left: 20,
    padding: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 20,
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  logoText: {
    fontSize: 28,
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginLeft: 10,
  },
  welcomeText: {
    fontSize: 24,
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitleText: {
    fontSize: 16,
    color: '#888',
  },
  securityNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(52, 199, 89, 0.1)',
    marginHorizontal: 30,
    marginBottom: 30,
    padding: 15,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(52, 199, 89, 0.3)',
  },
  securityText: {
    marginLeft: 12,
    flex: 1,
  },
  securityTitle: {
    color: '#34C759',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  securityDescription: {
    color: '#888',
    fontSize: 14,
  },
  form: {
    paddingHorizontal: 30,
    marginBottom: 30,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1A1F3A',
    borderRadius: 15,
    marginBottom: 20,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: '#333',
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    paddingVertical: 16,
    color: '#FFFFFF',
    fontSize: 16,
  },
  passwordToggle: {
    padding: 8,
  },
  forgotPassword: {
    alignSelf: 'flex-end',
    marginBottom: 20,
  },
  forgotPasswordText: {
    color: '#FF6B35',
    fontSize: 14,
    fontWeight: '600',
  },
  loginButton: {
    backgroundColor: '#FF6B35',
    paddingVertical: 16,
    borderRadius: 25,
    alignItems: 'center',
    shadowColor: '#FF6B35',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  loginButtonDisabled: {
    backgroundColor: '#666',
  },
  loginButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  loginButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  demoContainer: {
    marginHorizontal: 30,
    marginBottom: 30,
    backgroundColor: '#1A1F3A',
    padding: 20,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#333',
  },
  demoTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 15,
  },
  demoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2A2F4A',
    paddingVertical: 12,
    borderRadius: 20,
    gap: 8,
    marginBottom: 15,
  },
  demoButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  demoInfo: {
    color: '#888',
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
  },
  featuresContainer: {
    marginHorizontal: 30,
    marginBottom: 30,
    backgroundColor: '#1A1F3A',
    padding: 20,
    borderRadius: 15,
  },
  featuresTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  featuresList: {
    gap: 10,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  featureText: {
    color: '#888',
    fontSize: 14,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 30,
    marginBottom: 20,
  },
  footerText: {
    color: '#888',
    fontSize: 14,
    marginRight: 5,
  },
  loginText: {
    color: '#FF6B35',
    fontSize: 14,
    fontWeight: 'bold',
  },
});

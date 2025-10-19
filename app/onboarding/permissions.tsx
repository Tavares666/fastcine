import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    Alert,
    Dimensions,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
// import * as Notifications from 'expo-notifications'; // Temporariamente desabilitado - não suportado no Expo Go SDK 53+
import * as Location from 'expo-location';

const { width, height } = Dimensions.get('window');

interface PermissionItem {
  id: string;
  title: string;
  description: string;
  icon: string;
  granted: boolean;
  required: boolean;
  type: 'notifications' | 'location';
}

export default function PermissionsScreen() {
  const router = useRouter();
  const [permissions, setPermissions] = useState<PermissionItem[]>([
    {
      id: 'notifications',
      title: 'Notificações',
      description: 'Receba lembretes sobre seus ingressos, promoções e novidades do cinema.',
      icon: 'notifications',
      granted: false,
      required: false,
      type: 'notifications'
    },
    {
      id: 'location',
      title: 'Localização',
      description: 'Encontre cinemas próximos e receba ofertas personalizadas da sua região.',
      icon: 'location',
      granted: false,
      required: false,
      type: 'location'
    }
  ]);

  useEffect(() => {
    checkCurrentPermissions();
  }, []);

  const checkCurrentPermissions = async () => {
    try {
      // Verificar permissões de notificação
      // const notificationStatus = await Notifications.getPermissionsAsync(); // Temporariamente desabilitado
      const notificationStatus = { status: 'denied' }; // Mock para evitar erro
      
      // Verificar permissões de localização
      const locationStatus = await Location.getForegroundPermissionsAsync();

      setPermissions(prev => prev.map(permission => {
        if (permission.type === 'notifications') {
          return { ...permission, granted: notificationStatus.status === 'granted' };
        }
        if (permission.type === 'location') {
          return { ...permission, granted: locationStatus.status === 'granted' };
        }
        return permission;
      }));
    } catch (error) {
      console.error('Erro ao verificar permissões:', error);
    }
  };

  const requestNotificationPermission = async () => {
    try {
      // const { status } = await Notifications.requestPermissionsAsync(); // Temporariamente desabilitado
      const status = 'denied'; // Mock para evitar erro
      
      if (status === 'granted') {
        Alert.alert(
          'Sucesso!',
          'Permissão de notificações concedida. Você receberá lembretes importantes sobre seus ingressos.',
          [{ text: 'OK' }]
        );
      } else {
        Alert.alert(
          'Permissão Negada',
          'Você pode ativar as notificações nas configurações do dispositivo a qualquer momento.',
          [{ text: 'OK' }]
        );
      }

      setPermissions(prev => prev.map(p => 
        p.type === 'notifications' 
          ? { ...p, granted: status === 'granted' }
          : p
      ));
    } catch (error) {
      Alert.alert('Erro', 'Erro ao solicitar permissão de notificações');
    }
  };

  const requestLocationPermission = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      
      if (status === 'granted') {
        Alert.alert(
          'Sucesso!',
          'Permissão de localização concedida. Agora você pode encontrar cinemas próximos.',
          [{ text: 'OK' }]
        );
      } else {
        Alert.alert(
          'Permissão Negada',
          'Você pode ativar a localização nas configurações do dispositivo a qualquer momento.',
          [{ text: 'OK' }]
        );
      }

      setPermissions(prev => prev.map(p => 
        p.type === 'location' 
          ? { ...p, granted: status === 'granted' }
          : p
      ));
    } catch (error) {
      Alert.alert('Erro', 'Erro ao solicitar permissão de localização');
    }
  };

  const handlePermissionToggle = (permission: PermissionItem) => {
    if (permission.type === 'notifications') {
      requestNotificationPermission();
    } else if (permission.type === 'location') {
      requestLocationPermission();
    }
  };

  const handleContinue = () => {
    const grantedCount = permissions.filter(p => p.granted).length;
    const totalCount = permissions.length;

    if (grantedCount === 0) {
      Alert.alert(
        'Nenhuma Permissão',
        'Você pode continuar sem ativar as permissões, mas algumas funcionalidades podem ser limitadas.',
        [
          { text: 'Continuar', onPress: () => router.push('/onboarding/preferences') },
          { text: 'Ativar Agora', style: 'default' }
        ]
      );
    } else {
      Alert.alert(
        'Ótimo!',
        `Você ativou ${grantedCount} de ${totalCount} permissões. Isso melhorará sua experiência no app.`,
        [{ text: 'Continuar', onPress: () => router.push('/onboarding/preferences') }]
      );
    }
  };

  const handleSkip = () => {
    Alert.alert(
      'Pular Permissões',
      'Você pode ativar essas permissões nas configurações do app a qualquer momento.',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Pular', onPress: () => router.push('/onboarding/preferences') }
      ]
    );
  };

  const renderPermissionItem = (permission: PermissionItem) => {
    return (
      <TouchableOpacity
        key={permission.id}
        style={[
          styles.permissionItem,
          permission.granted && styles.permissionItemGranted
        ]}
        onPress={() => handlePermissionToggle(permission)}
      >
        <View style={styles.permissionIcon}>
          <Ionicons 
            name={permission.icon as any} 
            size={32} 
            color={permission.granted ? '#4CAF50' : '#FF6B35'} 
          />
        </View>
        
        <View style={styles.permissionContent}>
          <Text style={styles.permissionTitle}>{permission.title}</Text>
          <Text style={styles.permissionDescription}>{permission.description}</Text>
        </View>
        
        <View style={[
          styles.permissionToggle,
          permission.granted && styles.permissionToggleActive
        ]}>
          <Ionicons 
            name={permission.granted ? 'checkmark' : 'add'} 
            size={20} 
            color={permission.granted ? '#FFFFFF' : '#FF6B35'} 
          />
        </View>
      </TouchableOpacity>
    );
  };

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
        <Text style={styles.headerTitle}>Permissões</Text>
        <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
          <Text style={styles.skipText}>Pular</Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      <View style={styles.content}>
        <View style={styles.titleContainer}>
          <Ionicons name="shield-checkmark" size={48} color="#FF6B35" />
          <Text style={styles.title}>Permita o acesso</Text>
          <Text style={styles.subtitle}>
            Para uma experiência completa, permita o acesso a essas funcionalidades:
          </Text>
        </View>

        {/* Permissions List */}
        <View style={styles.permissionsContainer}>
          {permissions.map(renderPermissionItem)}
        </View>

        {/* Info */}
        <View style={styles.infoContainer}>
          <Ionicons name="information-circle" size={20} color="#888" />
          <Text style={styles.infoText}>
            Você pode alterar essas permissões a qualquer momento nas configurações do dispositivo.
          </Text>
        </View>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.continueButton} onPress={handleContinue}>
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
    backgroundColor: 'rgba(2, 0, 53, 0.9)',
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
  skipButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  skipText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 40,
  },
  titleContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  title: {
    fontSize: 28,
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginTop: 20,
    marginBottom: 10,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#CCCCCC',
    textAlign: 'center',
    lineHeight: 24,
    maxWidth: 300,
  },
  permissionsContainer: {
    marginBottom: 30,
  },
  permissionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1A1F3A',
    padding: 20,
    borderRadius: 15,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#333',
  },
  permissionItemGranted: {
    borderColor: '#4CAF50',
    backgroundColor: '#1A2F1A',
  },
  permissionIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#2A2A2A',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 20,
  },
  permissionContent: {
    flex: 1,
  },
  permissionTitle: {
    fontSize: 18,
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginBottom: 8,
  },
  permissionDescription: {
    fontSize: 14,
    color: '#CCCCCC',
    lineHeight: 20,
  },
  permissionToggle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#2A2A2A',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FF6B35',
  },
  permissionToggleActive: {
    backgroundColor: '#4CAF50',
    borderColor: '#4CAF50',
  },
  infoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1A1F3A',
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  infoText: {
    fontSize: 14,
    color: '#888',
    marginLeft: 12,
    flex: 1,
    lineHeight: 20,
  },
  footer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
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
  continueText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
});


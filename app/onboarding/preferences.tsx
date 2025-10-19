import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    Alert,
    FlatList,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

const STORAGE_KEY = 'user_preferences';

interface Cinema {
  id: string;
  name: string;
  location: string;
  distance: string;
}

interface Genre {
  id: string;
  name: string;
  icon: string;
  selected: boolean;
}

interface AccessibilityOption {
  id: string;
  name: string;
  description: string;
  selected: boolean;
}

interface UserPreferences {
  favoriteCinema: string | null;
  favoriteGenres: string[];
  accessibilityOptions: string[];
  notifications: {
    newMovies: boolean;
    promotions: boolean;
    reminders: boolean;
  };
}

const cinemas: Cinema[] = [
  { id: '1', name: 'Fastcine Shopping', location: 'Shopping Center', distance: '0.5 km' },
  { id: '2', name: 'Fastcine Downtown', location: 'Centro da Cidade', distance: '1.2 km' },
  { id: '3', name: 'Fastcine Mall', location: 'Shopping Mall', distance: '2.1 km' },
  { id: '4', name: 'Fastcine Plaza', location: 'Plaza Center', distance: '3.0 km' },
];

const genres: Genre[] = [
  { id: 'action', name: 'Ação', icon: 'flash', selected: false },
  { id: 'comedy', name: 'Comédia', icon: 'happy', selected: false },
  { id: 'drama', name: 'Drama', icon: 'heart', selected: false },
  { id: 'horror', name: 'Terror', icon: 'skull', selected: false },
  { id: 'romance', name: 'Romance', icon: 'rose', selected: false },
  { id: 'sci-fi', name: 'Ficção Científica', icon: 'rocket', selected: false },
  { id: 'thriller', name: 'Suspense', icon: 'eye', selected: false },
  { id: 'animation', name: 'Animação', icon: 'color-palette', selected: false },
];

const accessibilityOptions: AccessibilityOption[] = [
  {
    id: 'subtitles',
    name: 'Legendas',
    description: 'Sempre mostrar legendas quando disponíveis',
    selected: false
  },
  {
    id: 'audio_description',
    name: 'Audiodescrição',
    description: 'Ativar audiodescrição quando disponível',
    selected: false
  },
  {
    id: 'high_contrast',
    name: 'Alto Contraste',
    description: 'Usar cores de alto contraste na interface',
    selected: false
  },
  {
    id: 'large_text',
    name: 'Texto Maior',
    description: 'Aumentar o tamanho da fonte',
    selected: false
  }
];

export default function PreferencesScreen() {
  const router = useRouter();
  const [preferences, setPreferences] = useState<UserPreferences>({
    favoriteCinema: null,
    favoriteGenres: [],
    accessibilityOptions: [],
    notifications: {
      newMovies: true,
      promotions: true,
      reminders: true,
    }
  });
  const [selectedGenres, setSelectedGenres] = useState<Genre[]>(genres);
  const [selectedAccessibility, setSelectedAccessibility] = useState<AccessibilityOption[]>(accessibilityOptions);

  useEffect(() => {
    loadPreferences();
  }, []);

  const loadPreferences = async () => {
    try {
      const savedPreferences = await AsyncStorage.getItem(STORAGE_KEY);
      if (savedPreferences) {
        const parsed = JSON.parse(savedPreferences);
        setPreferences(parsed);
        
        // Atualizar estados dos gêneros e acessibilidade
        setSelectedGenres(prev => prev.map(genre => ({
          ...genre,
          selected: parsed.favoriteGenres.includes(genre.id)
        })));
        
        setSelectedAccessibility(prev => prev.map(option => ({
          ...option,
          selected: parsed.accessibilityOptions.includes(option.id)
        })));
      }
    } catch (error) {
      console.error('Erro ao carregar preferências:', error);
    }
  };

  const savePreferences = async () => {
    try {
      const updatedPreferences = {
        ...preferences,
        favoriteGenres: selectedGenres.filter(g => g.selected).map(g => g.id),
        accessibilityOptions: selectedAccessibility.filter(a => a.selected).map(a => a.id),
      };
      
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedPreferences));
      setPreferences(updatedPreferences);
    } catch (error) {
      console.error('Erro ao salvar preferências:', error);
    }
  };

  const handleCinemaSelect = (cinemaId: string) => {
    setPreferences(prev => ({
      ...prev,
      favoriteCinema: prev.favoriteCinema === cinemaId ? null : cinemaId
    }));
  };

  const handleGenreToggle = (genreId: string) => {
    setSelectedGenres(prev => prev.map(genre => 
      genre.id === genreId 
        ? { ...genre, selected: !genre.selected }
        : genre
    ));
  };

  const handleAccessibilityToggle = (optionId: string) => {
    setSelectedAccessibility(prev => prev.map(option => 
      option.id === optionId 
        ? { ...option, selected: !option.selected }
        : option
    ));
  };

  const handleNotificationToggle = (type: keyof UserPreferences['notifications']) => {
    setPreferences(prev => ({
      ...prev,
      notifications: {
        ...prev.notifications,
        [type]: !prev.notifications[type]
      }
    }));
  };

  const handleContinue = async () => {
    await savePreferences();
    
    const selectedGenresCount = selectedGenres.filter(g => g.selected).length;
    const selectedAccessibilityCount = selectedAccessibility.filter(a => a.selected).length;
    
    Alert.alert(
      'Preferências Salvas!',
      `Você selecionou ${selectedGenresCount} gêneros favoritos e ${selectedAccessibilityCount} opções de acessibilidade.`,
      [
        { text: 'Continuar', onPress: () => router.push('/auth/register') }
      ]
    );
  };

  const renderCinemaItem = ({ item }: { item: Cinema }) => {
    const isSelected = preferences.favoriteCinema === item.id;
    
    return (
      <TouchableOpacity
        style={[styles.cinemaItem, isSelected && styles.cinemaItemSelected]}
        onPress={() => handleCinemaSelect(item.id)}
      >
        <View style={styles.cinemaInfo}>
          <Text style={styles.cinemaName}>{item.name}</Text>
          <Text style={styles.cinemaLocation}>{item.location}</Text>
          <Text style={styles.cinemaDistance}>{item.distance}</Text>
        </View>
        <View style={[styles.radioButton, isSelected && styles.radioButtonSelected]}>
          {isSelected && <Ionicons name="checkmark" size={16} color="#FFFFFF" />}
        </View>
      </TouchableOpacity>
    );
  };

  const renderGenreItem = ({ item }: { item: Genre }) => (
    <TouchableOpacity
      style={[styles.genreItem, item.selected && styles.genreItemSelected]}
      onPress={() => handleGenreToggle(item.id)}
    >
      <Ionicons 
        name={item.icon as any} 
        size={24} 
        color={item.selected ? '#FFFFFF' : '#FF6B35'} 
      />
      <Text style={[styles.genreText, item.selected && styles.genreTextSelected]}>
        {item.name}
      </Text>
    </TouchableOpacity>
  );

  const renderAccessibilityItem = ({ item }: { item: AccessibilityOption }) => (
    <TouchableOpacity
      style={[styles.accessibilityItem, item.selected && styles.accessibilityItemSelected]}
      onPress={() => handleAccessibilityToggle(item.id)}
    >
      <View style={styles.accessibilityContent}>
        <Text style={styles.accessibilityName}>{item.name}</Text>
        <Text style={styles.accessibilityDescription}>{item.description}</Text>
      </View>
      <View style={[styles.checkbox, item.selected && styles.checkboxSelected]}>
        {item.selected && <Ionicons name="checkmark" size={16} color="#FFFFFF" />}
      </View>
    </TouchableOpacity>
  );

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
        <Text style={styles.headerTitle}>Preferências</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Cinema Favorito */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="location" size={24} color="#FF6B35" />
            <Text style={styles.sectionTitle}>Cinema Favorito</Text>
          </View>
          <Text style={styles.sectionDescription}>
            Escolha seu cinema preferido para receber ofertas personalizadas
          </Text>
          
          <FlatList
            data={cinemas}
            renderItem={renderCinemaItem}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
            style={styles.cinemaList}
          />
        </View>

        {/* Gêneros Favoritos */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="film" size={24} color="#FF6B35" />
            <Text style={styles.sectionTitle}>Gêneros Favoritos</Text>
          </View>
          <Text style={styles.sectionDescription}>
            Selecione os gêneros que mais gosta para receber recomendações
          </Text>
          
          <FlatList
            data={selectedGenres}
            renderItem={renderGenreItem}
            keyExtractor={(item) => item.id}
            numColumns={2}
            scrollEnabled={false}
            style={styles.genreList}
          />
        </View>

        {/* Acessibilidade */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="accessibility" size={24} color="#FF6B35" />
            <Text style={styles.sectionTitle}>Acessibilidade</Text>
          </View>
          <Text style={styles.sectionDescription}>
            Configure opções para melhorar sua experiência
          </Text>
          
          <FlatList
            data={selectedAccessibility}
            renderItem={renderAccessibilityItem}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
            style={styles.accessibilityList}
          />
        </View>

        {/* Notificações */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="notifications" size={24} color="#FF6B35" />
            <Text style={styles.sectionTitle}>Notificações</Text>
          </View>
          
          <View style={styles.notificationOptions}>
            <TouchableOpacity
              style={styles.notificationItem}
              onPress={() => handleNotificationToggle('newMovies')}
            >
              <Text style={styles.notificationText}>Novos filmes</Text>
              <View style={[
                styles.toggle,
                preferences.notifications.newMovies && styles.toggleActive
              ]}>
                {preferences.notifications.newMovies && 
                  <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                }
              </View>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.notificationItem}
              onPress={() => handleNotificationToggle('promotions')}
            >
              <Text style={styles.notificationText}>Promoções</Text>
              <View style={[
                styles.toggle,
                preferences.notifications.promotions && styles.toggleActive
              ]}>
                {preferences.notifications.promotions && 
                  <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                }
              </View>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={styles.notificationItem}
              onPress={() => handleNotificationToggle('reminders')}
            >
              <Text style={styles.notificationText}>Lembretes de sessão</Text>
              <View style={[
                styles.toggle,
                preferences.notifications.reminders && styles.toggleActive
              ]}>
                {preferences.notifications.reminders && 
                  <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                }
              </View>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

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
  section: {
    marginTop: 30,
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 20,
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginLeft: 12,
  },
  sectionDescription: {
    fontSize: 14,
    color: '#CCCCCC',
    marginBottom: 20,
    lineHeight: 20,
  },
  cinemaList: {
    marginBottom: 10,
  },
  cinemaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#1A1F3A',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#333',
  },
  cinemaItemSelected: {
    borderColor: '#FF6B35',
    backgroundColor: '#2A1F1A',
  },
  cinemaInfo: {
    flex: 1,
  },
  cinemaName: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginBottom: 4,
  },
  cinemaLocation: {
    fontSize: 14,
    color: '#CCCCCC',
    marginBottom: 2,
  },
  cinemaDistance: {
    fontSize: 12,
    color: '#FF6B35',
  },
  radioButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#333',
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioButtonSelected: {
    backgroundColor: '#FF6B35',
    borderColor: '#FF6B35',
  },
  genreList: {
    marginBottom: 10,
  },
  genreItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1A1F3A',
    padding: 16,
    borderRadius: 12,
    margin: 6,
    borderWidth: 1,
    borderColor: '#333',
  },
  genreItemSelected: {
    backgroundColor: '#FF6B35',
    borderColor: '#FF6B35',
  },
  genreText: {
    fontSize: 14,
    color: '#FF6B35',
    fontWeight: '600',
    marginLeft: 8,
  },
  genreTextSelected: {
    color: '#FFFFFF',
  },
  accessibilityList: {
    marginBottom: 10,
  },
  accessibilityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#1A1F3A',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#333',
  },
  accessibilityItemSelected: {
    borderColor: '#4CAF50',
    backgroundColor: '#1A2F1A',
  },
  accessibilityContent: {
    flex: 1,
  },
  accessibilityName: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginBottom: 4,
  },
  accessibilityDescription: {
    fontSize: 14,
    color: '#CCCCCC',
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
  notificationOptions: {
    backgroundColor: '#1A1F3A',
    borderRadius: 12,
    padding: 16,
  },
  notificationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  notificationText: {
    fontSize: 16,
    color: '#FFFFFF',
  },
  toggle: {
    width: 24,
    height: 24,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#333',
    justifyContent: 'center',
    alignItems: 'center',
  },
  toggleActive: {
    backgroundColor: '#4CAF50',
    borderColor: '#4CAF50',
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

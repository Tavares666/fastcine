import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    Animated,
    Dimensions,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

const { width, height } = Dimensions.get('window');

interface WelcomeSlide {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  icon: string;
  color: string;
}

const welcomeSlides: WelcomeSlide[] = [
  {
    id: 1,
    title: 'Bem-vindo ao',
    subtitle: 'Fastcine',
    description: 'Seu cinema favorito na palma da mão. Reserve ingressos, escolha assentos e aproveite a melhor experiência cinematográfica.',
    icon: 'film',
    color: '#FF6B35'
  },
  {
    id: 2,
    title: 'Reserve seus',
    subtitle: 'Ingressos',
    description: 'Escolha seus filmes favoritos, selecione os melhores assentos e garante sua diversão com apenas alguns toques.',
    icon: 'ticket',
    color: '#4CAF50'
  },
  {
    id: 3,
    title: 'Pague com',
    subtitle: 'PIX',
    description: 'Pagamento rápido, seguro e instantâneo. Use PIX para finalizar sua compra em segundos.',
    icon: 'qr-code',
    color: '#2196F3'
  }
];

export default function WelcomeScreen() {
  const router = useRouter();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [fadeAnim] = useState(new Animated.Value(0));
  const [slideAnim] = useState(new Animated.Value(0));

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true,
    }).start();

    Animated.timing(slideAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();
  }, []);

  const handleNext = () => {
    if (currentSlide < welcomeSlides.length - 1) {
      setCurrentSlide(currentSlide + 1);
      Animated.sequence([
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      router.push('/onboarding/permissions');
    }
  };

  const handleSkip = () => {
    router.push('/onboarding/permissions');
  };

  const handleGetStarted = () => {
    router.push('/auth/register');
  };

  const renderSlide = (slide: WelcomeSlide) => {
    return (
      <Animated.View 
        style={[
          styles.slideContainer,
          {
            opacity: slideAnim,
            transform: [{
              translateX: slideAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [50, 0],
              })
            }]
          }
        ]}
      >
        <View style={styles.iconContainer}>
          <LinearGradient
            colors={[slide.color, `${slide.color}80`]}
            style={styles.iconGradient}
          >
            <Ionicons name={slide.icon as any} size={80} color="#FFFFFF" />
          </LinearGradient>
        </View>

        <View style={styles.textContainer}>
          <Text style={styles.title}>{slide.title}</Text>
          <Text style={[styles.subtitle, { color: slide.color }]}>
            {slide.subtitle}
          </Text>
          <Text style={styles.description}>{slide.description}</Text>
        </View>
      </Animated.View>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1A1A1A" />
      
      <LinearGradient
        colors={['#1A1A1A', '#2A2A2A', '#1A1A1A']}
        style={styles.gradient}
      >
        <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.logoContainer}>
              <Ionicons name="film" size={32} color="#FF6B35" />
              <Text style={styles.logoText}>Fastcine</Text>
            </View>
            
            {currentSlide < welcomeSlides.length - 1 && (
              <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
                <Text style={styles.skipText}>Pular</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Slide Content */}
          <View style={styles.slideWrapper}>
            {renderSlide(welcomeSlides[currentSlide])}
          </View>

          {/* Indicators */}
          <View style={styles.indicators}>
            {welcomeSlides.map((_, index) => (
              <View
                key={index}
                style={[
                  styles.indicator,
                  index === currentSlide && styles.activeIndicator
                ]}
              />
            ))}
          </View>

          {/* Navigation */}
          <View style={styles.navigation}>
            {currentSlide === welcomeSlides.length - 1 ? (
              <TouchableOpacity style={styles.getStartedButton} onPress={handleGetStarted}>
                <LinearGradient
                  colors={['#FF6B35', '#FF8A50']}
                  style={styles.getStartedGradient}
                >
                  <Text style={styles.getStartedText}>Começar Agora</Text>
                  <Ionicons name="arrow-forward" size={24} color="#FFFFFF" />
                </LinearGradient>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity style={styles.nextButton} onPress={handleNext}>
                <LinearGradient
                  colors={['#FF6B35', '#FF8A50']}
                  style={styles.nextGradient}
                >
                  <Text style={styles.nextText}>Próximo</Text>
                  <Ionicons name="chevron-forward" size={24} color="#FFFFFF" />
                </LinearGradient>
              </TouchableOpacity>
            )}
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>
              Já tem uma conta?{' '}
              <Text 
                style={styles.loginLink}
                onPress={() => router.push('/auth/login')}
              >
                Fazer Login
              </Text>
            </Text>
          </View>
        </Animated.View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: (StatusBar.currentHeight || 0) + 20,
    paddingBottom: 20,
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoText: {
    fontSize: 24,
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginLeft: 12,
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
  slideWrapper: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  slideContainer: {
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  iconContainer: {
    marginBottom: 40,
  },
  iconGradient: {
    width: 160,
    height: 160,
    borderRadius: 80,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 16,
  },
  textContainer: {
    alignItems: 'center',
    maxWidth: 300,
  },
  title: {
    fontSize: 28,
    color: '#FFFFFF',
    fontWeight: '300',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
  },
  description: {
    fontSize: 16,
    color: '#CCCCCC',
    textAlign: 'center',
    lineHeight: 24,
  },
  indicators: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 40,
  },
  indicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    marginHorizontal: 4,
  },
  activeIndicator: {
    backgroundColor: '#FF6B35',
    width: 24,
  },
  navigation: {
    marginBottom: 30,
  },
  nextButton: {
    borderRadius: 25,
    overflow: 'hidden',
  },
  nextGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 32,
    gap: 12,
  },
  nextText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  getStartedButton: {
    borderRadius: 25,
    overflow: 'hidden',
  },
  getStartedGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    paddingHorizontal: 40,
    gap: 12,
  },
  getStartedText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  footer: {
    alignItems: 'center',
    paddingBottom: 20,
  },
  footerText: {
    color: '#888',
    fontSize: 16,
  },
  loginLink: {
    color: '#FF6B35',
    fontWeight: 'bold',
  },
});

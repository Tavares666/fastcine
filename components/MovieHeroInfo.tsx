import { Ionicons } from '@expo/vector-icons';
import { ResizeMode, Video } from 'expo-av';
import { Image } from 'expo-image';
import React from 'react';
import { Alert, Dimensions, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { WebView } from 'react-native-webview';

import { router } from 'expo-router';
import { ThemedView } from './ThemedView';

type MovieHeroInfoProps = {
  color?: string;
  imageUri?: string;
  trailerUrl?: string;
  isPremiere?: boolean;
  synopsis?: string;
  releaseDate?: string;
  cast?: string[];
  is3d?: boolean;
  isImax?: boolean;
  title: string;
  genres: string[];
  rating?: number;
  duration?: number; // minutes
  ageRating?: string;
  director?: string;
  price?: number;
  onPressTrailer?: () => void;
};

const formatDuration = (minutes?: number) => {
  if (!minutes || Number.isNaN(minutes)) return '';
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours}h ${mins}min`;
};

export default function MovieHeroInfo(props: MovieHeroInfoProps) {
  const {
    color,
    imageUri,
    trailerUrl,
    isPremiere,
    synopsis,
    releaseDate,
    cast,
    is3d,
    isImax,
    title,
    genres,
    rating,
    duration,
    ageRating,
    director,
    onPressTrailer,
  } = props;
  const isPlayableVideoUrl = (url?: string) => {
    if (!url) return false;
    const lower = url.toLowerCase();
    return /(\.mp4|\.m4v|\.mov|\.webm)$/i.test(lower) || lower.includes('.m3u8') || lower.includes('.mpd');
  };

  const isYouTubeUrl = (url?: string) => !!url && /(?:youtube\.com|youtu\.be)/i.test(url);
  const isVimeoUrl = (url?: string) => !!url && /vimeo\.com/i.test(url);
  const isDailymotionUrl = (url?: string) => !!url && /(?:dailymotion\.com|dai\.ly)/i.test(url);

  const getYouTubeId = (url: string) => {
    const short = url.match(/youtu\.be\/([\w-]+)/i);
    if (short && short[1]) return short[1];
    const long = url.match(/[?&]v=([\w-]+)/i);
    if (long && long[1]) return long[1];
    const embed = url.match(/embed\/([\w-]+)/i);
    if (embed && embed[1]) return embed[1];
    return '';
  };

  const getVimeoId = (url: string) => {
    const m = url.match(/vimeo\.com\/(?:video\/)?(\d+)/i);
    return m && m[1] ? m[1] : '';
  };

  const getDailymotionId = (url: string) => {
    const short = url.match(/dai\.ly\/([\w-]+)/i);
    if (short && short[1]) return short[1];
    const long = url.match(/dailymotion\.com\/video\/([\w-]+)/i);
    if (long && long[1]) return long[1];
    return '';
  };

  const buildEmbedHtml = (src: string) => `
    <!doctype html>
    <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
        <style>
          html,body { margin:0; padding:0; background:#000; height:100%; overflow:hidden; }
          .wrap { position:fixed; inset:0; }
          iframe { width:100%; height:100%; border:0; }
        </style>
      </head>
      <body>
        <div class="wrap">
          <iframe
            src="${src}"
            title="video"
            frameborder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowfullscreen
          ></iframe>
        </div>
      </body>
    </html>
  `;
  return (
    <ThemedView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={color} />
      {/* Header com imagem/vídeo de fundo */}
      <View style={styles.header}>
        {isPlayableVideoUrl(trailerUrl) ? (
          <Video
            source={{ uri: trailerUrl as string }}
            style={styles.backgroundImage}
            resizeMode={ResizeMode.COVER}
            isLooping
            shouldPlay
            isMuted
          />
        ) : isYouTubeUrl(trailerUrl) && getYouTubeId(trailerUrl as string) ? (
          <WebView
            source={{ html: buildEmbedHtml(`https://www.youtube.com/embed/${getYouTubeId(trailerUrl as string)}?autoplay=1&mute=1&playsinline=1&controls=1`) }}
            style={styles.backgroundImage}
            javaScriptEnabled
            domStorageEnabled
            allowsInlineMediaPlayback
            mediaPlaybackRequiresUserAction={false}
            allowsFullscreenVideo
          />
        ) : isVimeoUrl(trailerUrl) && getVimeoId(trailerUrl as string) ? (
          <WebView
            source={{ html: buildEmbedHtml(`https://player.vimeo.com/video/${getVimeoId(trailerUrl as string)}?autoplay=1&muted=1`) }}
            style={styles.backgroundImage}
            javaScriptEnabled
            domStorageEnabled
            allowsInlineMediaPlayback
            mediaPlaybackRequiresUserAction={false}
            allowsFullscreenVideo
          />
        ) : isDailymotionUrl(trailerUrl) && getDailymotionId(trailerUrl as string) ? (
          <WebView
            source={{ html: buildEmbedHtml(`https://www.dailymotion.com/embed/video/${getDailymotionId(trailerUrl as string)}?autoplay=1&mute=1`) }}
            style={styles.backgroundImage}
            javaScriptEnabled
            domStorageEnabled
            allowsInlineMediaPlayback
            mediaPlaybackRequiresUserAction={false}
            allowsFullscreenVideo
          />
        ) : trailerUrl ? (
          <WebView
            source={{ uri: trailerUrl as string }}
            style={styles.backgroundImage}
            javaScriptEnabled
            domStorageEnabled
            allowsInlineMediaPlayback
            mediaPlaybackRequiresUserAction={false}
            allowsFullscreenVideo
          />
        ) : (
          <Image
            source={{ uri: imageUri }}
            style={styles.backgroundImage}
            contentFit="cover"
          />
        )}
        <View style={styles.headerOverlay} />
        
        {/* Botões do header */}
        <View style={styles.headerButtons}>
          <TouchableOpacity 
            style={styles.headerButton}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        {/* Badges */}
        <View style={styles.badgesContainer}>
          {isPremiere && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>ESTREIA</Text>
            </View>
          )}
          {is3d && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>3D</Text>
            </View>
          )}
          {isImax && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>IMAX</Text>
            </View>
          )}
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Informações principais */}
        <View style={styles.movieInfoContainer}>
        <View style={styles.movieInfo}>
          <Text style={styles.movieTitle}>{title}</Text>
          <Text style={styles.movieGenre}>{genres.join(' • ')}</Text>
          
          <View style={styles.movieMeta}>
            <View style={styles.metaItem}>
              <Ionicons name="star" size={16} color="#FFD700" />
              <Text style={styles.metaText}>{rating}/10</Text>
            </View>
            <View style={styles.metaItem}>
              <Ionicons name="time-outline" size={16} color="#888" />
              <Text style={styles.metaText}>{formatDuration(duration)}</Text>
            </View>
            <View style={styles.metaItem}>
              <Ionicons name="person-outline" size={16} color="#888" />
              <Text style={styles.metaText}>{ageRating}</Text>
            </View>
          </View>
        </View>
          <Image
            source={{ uri: imageUri }}
            style={styles.moviePoster}
            contentFit="cover"
          />
        </View>

        {/* Sinopse */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Sinopse</Text>
          <Text style={styles.synopsis}>{synopsis}</Text>
        </View>

        {/* Informações técnicas */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Informações</Text>
          <View style={styles.infoGrid}>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Diretor</Text>
              <Text style={styles.infoValue}>{director}</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Data de Lançamento</Text>
              <Text style={styles.infoValue}>
                {new Date(releaseDate as string).toLocaleDateString('pt-BR')}
              </Text>
            </View>
          </View>
          
          <View style={styles.castContainer}>
            <Text style={styles.castTitle}>Elenco Principal</Text>
            <Text style={styles.castText}>{cast?.join(', ') || 'N/A'}</Text>
          </View>
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    height: Dimensions.get('window').height * 0.4,
    position: 'relative',
  },
  backgroundImage: {
    width: '100%',
    height: '100%',
  },
  headerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  headerButtons: {
    position: 'absolute',
    top: (StatusBar.currentHeight || 0) + 10,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgesContainer: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    flexDirection: 'row',
    gap: 10,
  },
  badge: {
    backgroundColor: '#DC2626',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
    marginTop: -50,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
  },
  movieInfo: {
    flex: 1,
    padding: 20,
    paddingTop: 30,
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  movieTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  movieGenre: {
    fontSize: 16,
    color: '#888',
    marginBottom: 15,
  },
  movieMeta: {
    flexDirection: 'row',
    gap: 20,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  metaText: {
    color: '#666',
    fontSize: 14,
  },
  trailerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FF6B35',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    marginTop: 15,
    alignSelf: 'flex-start',
    gap: 8,
  },
  trailerButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  synopsis: {
    fontSize: 16,
    lineHeight: 24,
    color: '#666',
  },
  infoGrid: {
    flexDirection: 'row',
    gap: 20,
    marginBottom: 20,
  },
  infoItem: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  infoValue: {
    fontSize: 16,
    color: '#333',
    fontWeight: '600',
  },
  castContainer: {
    marginTop: 10,
  },
  castTitle: {
    fontSize: 16,
    color: '#333',
    fontWeight: '600',
    marginBottom: 8,
  },
  castText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  showtimesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  showtimeButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: '#333',
  },
  showtimeText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  bookSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 15,
  },
  priceContainer: {
    flex: 1,
  },
  priceLabel: {
    fontSize: 14,
    color: '#888',
    marginBottom: 5,
  },
  priceValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FF6B35',
  },
  bookButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FF6B35',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 25,
    gap: 8,
  },
  bookButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 20,
    marginBottom: 10,
  },
  errorText: {
    fontSize: 16,
    color: '#888',
    textAlign: 'center',
    marginBottom: 30,
  },
  backButton: {
    backgroundColor: '#FF6B35',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 25,
  },
  backButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  movieInfoContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 40,
  },
  moviePoster: {
    marginRight: 40,
    marginTop: 10,
    width: 120,
    height: 160,
    borderRadius: 5,
  },
});
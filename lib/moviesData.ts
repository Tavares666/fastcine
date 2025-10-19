// Dados de filmes atuais (2024) para o app de cinema
export interface MovieData {
  id: string;
  title: string;
  trailer_url: string;
  banner_url: string;
  poster_url: string;
  synopsis: string;
  price: number;
  duration: number; // em minutos
  genre: string[];
  rating: number; // 0-10
  release_date: string;
  director: string;
  cast: string[];
  age_rating: string; // "L", "10", "12", "14", "16", "18"
  is_3d: boolean;
  is_imax: boolean;
  is_premiere: boolean;
}

export const currentMovies: MovieData[] = [
  {
    id: "1",
    title: "Duna: Parte Dois",
    trailer_url: "https://www.youtube.com/watch?v=U2Qp5pL3ovA",
    banner_url: "https://image.tmdb.org/t/p/w1920_and_h800_multi_faces/8uUU0j8yHz8YIhqbz8i7f0Z6Z5B.jpg",
    poster_url: "https://image.tmdb.org/t/p/w500/8gBNRuVlwR9JF1SVHyDfnU4TUn.jpg",
    synopsis: "Paul Atreides se une a Chani e aos Fremen enquanto busca vingança contra os conspiradores que destruíram sua família. Enfrentando uma escolha entre o amor de sua vida e o destino do universo, ele deve evitar um futuro terrível que só ele pode prever.",
    price: 25.90,
    duration: 166,
    genre: ["Ficção Científica", "Aventura", "Drama"],
    rating: 8.5,
    release_date: "2024-02-29",
    director: "Denis Villeneuve",
    cast: ["Timothée Chalamet", "Zendaya", "Rebecca Ferguson", "Josh Brolin"],
    age_rating: "14",
    is_3d: true,
    is_imax: true,
    is_premiere: false
  },
  {
    id: "2",
    title: "Deadpool & Wolverine",
    trailer_url: "https://www.youtube.com/watch?v=u34gHaRiBIU",
    banner_url: "https://image.tmdb.org/t/p/w1920_and_h800_multi_faces/4oD6VEccFkorAzT2Dq2X1sLhO9l.jpg",
    poster_url: "https://image.tmdb.org/t/p/w500/9E2i5uyFbCka8w4Uj8BkShF0Zx.jpg",
    synopsis: "Deadpool, o mercenário tagarela, é recrutado para uma missão que mudará a história do MCU. Ele se junta a Wolverine para enfrentar um inimigo comum em uma aventura que promete quebrar a quarta parede como nunca antes.",
    price: 28.90,
    duration: 127,
    genre: ["Ação", "Comédia", "Ficção Científica"],
    rating: 8.2,
    release_date: "2024-07-24",
    director: "Shawn Levy",
    cast: ["Ryan Reynolds", "Hugh Jackman", "Emma Corrin", "Matthew Macfadyen"],
    age_rating: "16",
    is_3d: false,
    is_imax: true,
    is_premiere: true
  },
  {
    id: "3",
    title: "Wicked",
    trailer_url: "https://www.youtube.com/watch?v=YQHsXMglC9A",
    banner_url: "https://image.tmdb.org/t/p/w1920_and_h800_multi_faces/1XDDXPXGiI8f7Gf6TjSq31NSjNp.jpg",
    poster_url: "https://image.tmdb.org/t/p/w500/1XDDXPXGiI8f7Gf6TjSq31NSjNp.jpg",
    synopsis: "A história nunca contada das bruxas de Oz. Elphaba, uma jovem com pele verde, e Glinda, uma garota popular, se tornam amigas na universidade, mas seus caminhos se separam quando descobrem a verdade sobre o Mágico de Oz.",
    price: 24.90,
    duration: 142,
    genre: ["Musical", "Fantasia", "Drama"],
    rating: 7.8,
    release_date: "2024-11-27",
    director: "Jon M. Chu",
    cast: ["Ariana Grande", "Cynthia Erivo", "Jeff Goldblum", "Michelle Yeoh"],
    age_rating: "L",
    is_3d: false,
    is_imax: false,
    is_premiere: true
  },
  {
    id: "4",
    title: "Furiosa: Uma Saga Mad Max",
    trailer_url: "https://www.youtube.com/watch?v=XJMuhwVl509",
    banner_url: "https://image.tmdb.org/t/p/w1920_and_h800_multi_faces/6Xfj8pD6ZzXms6aBUP3rXh2uF0l.jpg",
    poster_url: "https://image.tmdb.org/t/p/w500/6Xfj8pD6ZzXms6aBUP3rXh2uF0l.jpg",
    synopsis: "A história de origem de Furiosa, uma das personagens mais icônicas da franquia Mad Max. Acompanhe sua jornada desde jovem até se tornar a guerreira implacável que conhecemos.",
    price: 26.90,
    duration: 148,
    genre: ["Ação", "Ficção Científica", "Aventura"],
    rating: 8.1,
    release_date: "2024-05-23",
    director: "George Miller",
    cast: ["Anya Taylor-Joy", "Chris Hemsworth", "Tom Burke", "Lachy Hulme"],
    age_rating: "16",
    is_3d: true,
    is_imax: true,
    is_premiere: false
  },
  {
    id: "5",
    title: "Inside Out 2",
    trailer_url: "https://www.youtube.com/watch?v=yQizFpz8wVc",
    banner_url: "https://image.tmdb.org/t/p/w1920_and_h800_multi_faces/4cdf7cgiJ6gZ9nstwQJTijJk1pq.jpg",
    poster_url: "https://image.tmdb.org/t/p/w500/4cdf7cgiJ6gZ9nstwQJTijJk1pq.jpg",
    synopsis: "Riley está crescendo e novas emoções chegam ao quartel-general: Ansiedade, Inveja, Vergonha e Tédio. Alegria, Tristeza, Raiva, Medo e Nojinho precisam aprender a conviver com essas novas emoções.",
    price: 22.90,
    duration: 96,
    genre: ["Animação", "Comédia", "Família"],
    rating: 8.7,
    release_date: "2024-06-14",
    director: "Kelsey Mann",
    cast: ["Amy Poehler", "Maya Hawke", "Phyllis Smith", "Lewis Black"],
    age_rating: "L",
    is_3d: true,
    is_imax: false,
    is_premiere: false
  },
  {
    id: "6",
    title: "A Quiet Place: Day One",
    trailer_url: "https://www.youtube.com/watch?v=YPcdM6o7Cpw",
    banner_url: "https://image.tmdb.org/t/p/w1920_and_h800_multi_faces/7SEGED5L4JFQckfomt7FQ0P4fKl.jpg",
    poster_url: "https://image.tmdb.org/t/p/w500/7SEGED5L4JFQckfomt7FQ0P4fKl.jpg",
    synopsis: "O primeiro dia da invasão alienígena que mudou o mundo para sempre. Acompanhe como a humanidade luta pela sobrevivência quando criaturas que caçam pelo som chegam à Terra.",
    price: 27.90,
    duration: 100,
    genre: ["Terror", "Suspense", "Ficção Científica"],
    rating: 7.9,
    release_date: "2024-06-28",
    director: "Michael Sarnoski",
    cast: ["Lupita Nyong'o", "Joseph Quinn", "Alex Wolff", "Djimon Hounsou"],
    age_rating: "14",
    is_3d: false,
    is_imax: true,
    is_premiere: false
  },
  {
    id: "7",
    title: "Despicable Me 4",
    trailer_url: "https://www.youtube.com/watch?v=HQfFEgN8bzw",
    banner_url: "https://image.tmdb.org/t/p/w1920_and_h800_multi_faces/4cdf7cgiJ6gZ9nstwQJTijJk1pq.jpg",
    poster_url: "https://image.tmdb.org/t/p/w500/4cdf7cgiJ6gZ9nstwQJTijJk1pq.jpg",
    synopsis: "Gru, Lucy, Margo, Edith e Agnes, e o bebê Gru Jr. são forçados a fugir de casa. Gru transforma-se em um super-herói e a família se une para parar o novo supervilão Maxime Le Mal e sua namorada Valentina.",
    price: 23.90,
    duration: 95,
    genre: ["Animação", "Comédia", "Família"],
    rating: 7.5,
    release_date: "2024-07-03",
    director: "Chris Renaud",
    cast: ["Steve Carell", "Kristen Wiig", "Will Ferrell", "Sofia Vergara"],
    age_rating: "L",
    is_3d: true,
    is_imax: false,
    is_premiere: false
  },
  {
    id: "8",
    title: "Twisters",
    trailer_url: "https://www.youtube.com/watch?v=QwP7aNz8V3I",
    banner_url: "https://image.tmdb.org/t/p/w1920_and_h800_multi_faces/4cdf7cgiJ6gZ9nstwQJTijJk1pq.jpg",
    poster_url: "https://image.tmdb.org/t/p/w500/4cdf7cgiJ6gZ9nstwQJTijJk1pq.jpg",
    synopsis: "Kate Cooper, uma ex-caçadora de tornados, retorna ao campo para testar um sistema experimental de alerta. Ela se junta a Tyler Owens, um influenciador de tempestades, para enfrentar tornados mais poderosos do que nunca.",
    price: 25.90,
    duration: 122,
    genre: ["Ação", "Aventura", "Drama"],
    rating: 7.2,
    release_date: "2024-07-19",
    director: "Lee Isaac Chung",
    cast: ["Daisy Edgar-Jones", "Glen Powell", "Anthony Ramos", "Brandon Perea"],
    age_rating: "12",
    is_3d: true,
    is_imax: true,
    is_premiere: false
  }
];

export const featuredMovies = currentMovies.filter(movie => movie.is_premiere);
export const actionMovies = currentMovies.filter(movie => movie.genre.includes("Ação"));
export const familyMovies = currentMovies.filter(movie => movie.genre.includes("Família") || movie.genre.includes("Animação"));
export const horrorMovies = currentMovies.filter(movie => movie.genre.includes("Terror"));

export const showtimes = [
  "14:00",
  "16:30", 
  "19:00",
  "21:30"
];

export const cinemas = [
  {
    id: "1",
    name: "Cinemark Shopping Iguatemi",
    address: "Av. Iguatemi, 777 - Vila Olímpia, São Paulo",
    rooms: 12,
    hasIMAX: true,
    has3D: true
  },
  {
    id: "2", 
    name: "Cinépolis JK Iguatemi",
    address: "Av. Pres. Juscelino Kubitschek, 2041 - Itaim Bibi, São Paulo",
    rooms: 8,
    hasIMAX: false,
    has3D: true
  },
  {
    id: "3",
    name: "Cinemark Aricanduva",
    address: "Av. Aricanduva, 5555 - Aricanduva, São Paulo", 
    rooms: 10,
    hasIMAX: true,
    has3D: true
  }
];

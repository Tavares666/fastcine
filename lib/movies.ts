import { Movie, SeatReservation, supabase } from './supabase';

export interface CreateMovieData {
  title: string;
  trailer_url: string;
  banner_url: string;
  synopsis: string;
  price: number;
}

export interface CreateReservationData {
  user_id: string;
  movie_id: string;
  seat_number: number;
  showtime: string;
  date: string;
  popcorn_quantity: number;
  total_price: number;
}

export const movieService = {
  // Buscar todos os filmes
  async getAllMovies(): Promise<{ movies: Movie[]; error: string | null }> {
    try {
      const { data, error } = await supabase
        .from('movies')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        return { movies: [], error: error.message };
      }

      return { movies: data || [], error: null };
    } catch (error) {
      return { movies: [], error: 'Erro interno do servidor' };
    }
  },

  // Buscar filme por ID
  async getMovieById(id: string): Promise<{ movie: Movie | null; error: string | null }> {
    try {
      const { data, error } = await supabase
        .from('movies')
        .select('*')
        .eq('id', id)
        .single();

      if (error) {
        return { movie: null, error: error.message };
      }

      return { movie: data, error: null };
    } catch (error) {
      return { movie: null, error: 'Erro interno do servidor' };
    }
  },

  // Criar novo filme
  async createMovie(movieData: CreateMovieData): Promise<{ movie: Movie | null; error: string | null }> {
    try {
      const { data, error } = await supabase
        .from('movies')
        .insert([movieData])
        .select()
        .single();

      if (error) {
        return { movie: null, error: error.message };
      }

      return { movie: data, error: null };
    } catch (error) {
      return { movie: null, error: 'Erro interno do servidor' };
    }
  },

  // Atualizar filme
  async updateMovie(id: string, updates: Partial<Movie>): Promise<{ movie: Movie | null; error: string | null }> {
    try {
      const { data, error } = await supabase
        .from('movies')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        return { movie: null, error: error.message };
      }

      return { movie: data, error: null };
    } catch (error) {
      return { movie: null, error: 'Erro interno do servidor' };
    }
  },

  // Deletar filme
  async deleteMovie(id: string): Promise<{ error: string | null }> {
    try {
      const { error } = await supabase
        .from('movies')
        .delete()
        .eq('id', id);

      if (error) {
        return { error: error.message };
      }

      return { error: null };
    } catch (error) {
      return { error: 'Erro interno do servidor' };
    }
  },
};

export const reservationService = {
  // Criar nova reserva
  async createReservation(reservationData: CreateReservationData): Promise<{ reservation: SeatReservation | null; error: string | null }> {
    try {
      // Verificar se o assento está disponível
      const { data: existingReservation, error: checkError } = await supabase
        .from('seat_reservations')
        .select('*')
        .eq('seat_number', reservationData.seat_number)
        .eq('date', reservationData.date)
        .eq('showtime', reservationData.showtime)
        .eq('payment_status', 'paid')
        .single();

      if (existingReservation) {
        return { reservation: null, error: 'Assento já está ocupado' };
      }

      // Criar a reserva
      const { data, error } = await supabase
        .from('seat_reservations')
        .insert([{
          ...reservationData,
          payment_status: 'pending',
          payment_method: 'pix',
        }])
        .select()
        .single();

      if (error) {
        return { reservation: null, error: error.message };
      }

      return { reservation: data, error: null };
    } catch (error) {
      return { reservation: null, error: 'Erro interno do servidor' };
    }
  },

  // Buscar reservas do usuário
  async getUserReservations(userId: string): Promise<{ reservations: SeatReservation[]; error: string | null }> {
    try {
      const { data, error } = await supabase
        .from('seat_reservations')
        .select(`
          *,
          movies (
            title,
            banner_url
          )
        `)
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) {
        return { reservations: [], error: error.message };
      }

      return { reservations: data || [], error: null };
    } catch (error) {
      return { reservations: [], error: 'Erro interno do servidor' };
    }
  },

  // Buscar todas as reservas (admin)
  async getAllReservations(): Promise<{ reservations: SeatReservation[]; error: string | null }> {
    try {
      const { data, error } = await supabase
        .from('seat_reservations')
        .select(`
          *,
          users (
            name,
            email
          ),
          movies (
            title
          )
        `)
        .order('created_at', { ascending: false });

      if (error) {
        return { reservations: [], error: error.message };
      }

      return { reservations: data || [], error: null };
    } catch (error) {
      return { reservations: [], error: 'Erro interno do servidor' };
    }
  },

  // Atualizar status da reserva
  async updateReservationStatus(id: string, status: 'pending' | 'paid' | 'cancelled'): Promise<{ error: string | null }> {
    try {
      const { error } = await supabase
        .from('seat_reservations')
        .update({ payment_status: status })
        .eq('id', id);

      if (error) {
        return { error: error.message };
      }

      return { error: null };
    } catch (error) {
      return { error: 'Erro interno do servidor' };
    }
  },

  // Verificar disponibilidade de assentos
  async checkSeatAvailability(date: string, showtime: string): Promise<{ availableSeats: number[]; error: string | null }> {
    try {
      const { data, error } = await supabase
        .from('seat_reservations')
        .select('seat_number')
        .eq('date', date)
        .eq('showtime', showtime)
        .eq('payment_status', 'paid');

      if (error) {
        return { availableSeats: [], error: error.message };
      }

      const occupiedSeats = data?.map(r => r.seat_number) || [];
      const allSeats = Array.from({ length: 40 }, (_, i) => i + 1);
      const availableSeats = allSeats.filter(seat => !occupiedSeats.includes(seat));

      return { availableSeats, error: null };
    } catch (error) {
      return { availableSeats: [], error: 'Erro interno do servidor' };
    }
  },
}; 
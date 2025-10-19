import { createClient } from '@supabase/supabase-js';

// Configuração temporária para demonstração
// Para usar em produção, substitua pelas suas credenciais reais do Supabase
const supabaseUrl = 'https://demo-cinemas.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRlbW8tY2luZW1hcyIsInJvbGUiOiJhbm9uIiwiaWF0IjoxNzM0NTQ4MDAwLCJleHAiOjIwNTAxMjQwMDB9.demo-key-for-testing';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Tipos para o banco de dados
export interface User {
  id: string;
  email: string;
  name: string;
  phone: string;
  created_at: string;
}

export interface Movie {
  id: string;
  title: string;
  trailer_url: string;
  banner_url: string;
  synopsis: string;
  price: number;
  created_at: string;
}

export interface SeatReservation {
  id: string;
  user_id: string;
  movie_id: string;
  seat_number: number;
  showtime: string;
  date: string;
  popcorn_quantity: number;
  total_price: number;
  payment_status: 'pending' | 'paid' | 'cancelled';
  payment_method: 'pix' | 'credit_card';
  created_at: string;
}

export interface Payment {
  id: string;
  reservation_id: string;
  amount: number;
  method: 'pix' | 'credit_card';
  status: 'pending' | 'completed' | 'failed';
  pix_code?: string;
  pix_qr_code?: string;
  created_at: string;
} 
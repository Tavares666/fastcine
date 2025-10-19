-- Schema do banco de dados para o Cinema App
-- Execute este arquivo no seu projeto Supabase

-- Habilitar extensões necessárias
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Tabela de usuários (estendida do auth.users do Supabase)
CREATE TABLE IF NOT EXISTS public.users (
    id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    phone TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de filmes
CREATE TABLE IF NOT EXISTS public.movies (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    title TEXT NOT NULL,
    trailer_url TEXT,
    banner_url TEXT,
    synopsis TEXT,
    price DECIMAL(10,2) NOT NULL DEFAULT 15.00,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de reservas de assentos
CREATE TABLE IF NOT EXISTS public.seat_reservations (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
    movie_id UUID REFERENCES public.movies(id) ON DELETE CASCADE NOT NULL,
    seat_number INTEGER NOT NULL CHECK (seat_number >= 1 AND seat_number <= 40),
    showtime TEXT NOT NULL,
    date DATE NOT NULL,
    popcorn_quantity INTEGER DEFAULT 0 CHECK (popcorn_quantity >= 0),
    total_price DECIMAL(10,2) NOT NULL,
    payment_status TEXT DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'cancelled')),
    payment_method TEXT DEFAULT 'pix' CHECK (payment_method IN ('pix', 'credit_card')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Garantir que um assento não seja reservado duas vezes para o mesmo horário
    UNIQUE(seat_number, showtime, date, payment_status)
);

-- Tabela de pagamentos
CREATE TABLE IF NOT EXISTS public.payments (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    reservation_id UUID REFERENCES public.seat_reservations(id) ON DELETE CASCADE NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    method TEXT NOT NULL CHECK (method IN ('pix', 'credit_card')),
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
    pix_code TEXT,
    pix_qr_code TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de configurações de preços
CREATE TABLE IF NOT EXISTS public.price_config (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    seat_price DECIMAL(10,2) NOT NULL DEFAULT 15.00,
    popcorn_price DECIMAL(10,2) NOT NULL DEFAULT 8.50,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Inserir configuração padrão de preços
INSERT INTO public.price_config (seat_price, popcorn_price) 
VALUES (15.00, 8.50) 
ON CONFLICT DO NOTHING;

-- Inserir alguns filmes de exemplo
INSERT INTO public.movies (title, trailer_url, banner_url, synopsis, price) VALUES
('Corpse Bride', 'https://example.com/trailer1.mp4', 'https://example.com/banner1.jpg', 'Em um mundo onde os vivos e os mortos se encontram, uma noiva acidentalmente casada com um cadáver embarca em uma jornada extraordinária.', 15.00),
('Coraline', 'https://example.com/trailer2.mp4', 'https://example.com/banner2.jpg', 'Uma menina curiosa descobre uma porta secreta que leva a um mundo alternativo, mas nem tudo é o que parece.', 15.00),
('Batman', 'https://example.com/trailer3.mp4', 'https://example.com/banner3.jpg', 'O Cavaleiro das Trevas retorna para proteger Gotham City de uma nova ameaça.', 15.00)
ON CONFLICT DO NOTHING;

-- Função para atualizar timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers para atualizar timestamps
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_movies_updated_at BEFORE UPDATE ON public.movies
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_seat_reservations_updated_at BEFORE UPDATE ON public.seat_reservations
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_payments_updated_at BEFORE UPDATE ON public.payments
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Políticas de segurança RLS (Row Level Security)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.movies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.seat_reservations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.price_config ENABLE ROW LEVEL SECURITY;

-- Políticas para usuários
CREATE POLICY "Users can view own profile" ON public.users
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.users
    FOR UPDATE USING (auth.uid() = id);

-- Políticas para filmes (todos podem ver)
CREATE POLICY "Anyone can view movies" ON public.movies
    FOR SELECT USING (true);

-- Apenas admins podem modificar filmes
CREATE POLICY "Only admins can modify movies" ON public.movies
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() 
            AND email = 'admin@cinema.com'
        )
    );

-- Políticas para reservas
CREATE POLICY "Users can view own reservations" ON public.seat_reservations
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create own reservations" ON public.seat_reservations
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own reservations" ON public.seat_reservations
    FOR UPDATE USING (auth.uid() = user_id);

-- Admins podem ver todas as reservas
CREATE POLICY "Admins can view all reservations" ON public.seat_reservations
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() 
            AND email = 'admin@cinema.com'
        )
    );

-- Políticas para pagamentos
CREATE POLICY "Users can view own payments" ON public.payments
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.seat_reservations 
            WHERE id = reservation_id 
            AND user_id = auth.uid()
        )
    );

CREATE POLICY "Users can create own payments" ON public.payments
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.seat_reservations 
            WHERE id = reservation_id 
            AND user_id = auth.uid()
        )
    );

-- Políticas para configuração de preços (apenas admins)
CREATE POLICY "Only admins can view price config" ON public.price_config
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() 
            AND email = 'admin@cinema.com'
        )
    );

CREATE POLICY "Only admins can modify price config" ON public.price_config
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM public.users 
            WHERE id = auth.uid() 
            AND email = 'admin@cinema.com'
        )
    );

-- Índices para melhor performance
CREATE INDEX IF NOT EXISTS idx_seat_reservations_user_id ON public.seat_reservations(user_id);
CREATE INDEX IF NOT EXISTS idx_seat_reservations_movie_id ON public.seat_reservations(movie_id);
CREATE INDEX IF NOT EXISTS idx_seat_reservations_date_showtime ON public.seat_reservations(date, showtime);
CREATE INDEX IF NOT EXISTS idx_seat_reservations_seat_date_showtime ON public.seat_reservations(seat_number, date, showtime);
CREATE INDEX IF NOT EXISTS idx_payments_reservation_id ON public.payments(reservation_id);
CREATE INDEX IF NOT EXISTS idx_payments_status ON public.payments(status);

-- Função para verificar disponibilidade de assentos
CREATE OR REPLACE FUNCTION get_available_seats(
    p_date DATE,
    p_showtime TEXT
)
RETURNS TABLE(seat_number INTEGER) AS $$
BEGIN
    RETURN QUERY
    SELECT s.seat_number
    FROM (
        SELECT generate_series(1, 40) AS seat_number
    ) s
    WHERE NOT EXISTS (
        SELECT 1 
        FROM public.seat_reservations sr
        WHERE sr.seat_number = s.seat_number
        AND sr.date = p_date
        AND sr.showtime = p_showtime
        AND sr.payment_status = 'paid'
    );
END;
$$ LANGUAGE plpgsql;

-- Comentários das tabelas
COMMENT ON TABLE public.users IS 'Perfis dos usuários do sistema';
COMMENT ON TABLE public.movies IS 'Catálogo de filmes disponíveis';
COMMENT ON TABLE public.seat_reservations IS 'Reservas de assentos para filmes';
COMMENT ON TABLE public.payments IS 'Histórico de pagamentos';
COMMENT ON TABLE public.price_config IS 'Configuração de preços do cinema'; 
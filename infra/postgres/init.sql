--
-- Fintech Platform - PostgreSQL Database Schema
-- Plano de Control - Auth, Subscriptions, Market Data
--

-- Create schemas
CREATE SCHEMA IF NOT EXISTS auth;
CREATE SCHEMA IF NOT EXISTS market_data;
CREATE SCHEMA IF NOT EXISTS subscriptions;

-- ════════════════════════════════════════════════════════════════
-- AUTH SCHEMA - User Management
-- ════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS auth.users (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    email character varying(255) NOT NULL UNIQUE,
    password_hash character varying(255) NOT NULL,
    first_name character varying(100),
    last_name character varying(100),
    is_active boolean DEFAULT true,
    email_verified boolean DEFAULT false,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_auth_users_email ON auth.users(email);
CREATE INDEX IF NOT EXISTS idx_auth_users_created_at ON auth.users(created_at);

-- ════════════════════════════════════════════════════════════════
-- SUBSCRIPTIONS SCHEMA - Plan and Subscription Management
-- ════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS subscriptions.plans (
    id SERIAL PRIMARY KEY,
    name character varying(100) NOT NULL,
    description text,
    price numeric(10,2) NOT NULL,
    currency character varying(3) DEFAULT 'USD',
    interval character varying(20) NOT NULL,
    features jsonb,
    stripe_price_id character varying(255),
    is_active boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS subscriptions.subscriptions (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    plan_id integer NOT NULL REFERENCES subscriptions.plans(id),
    status character varying(20) DEFAULT 'active',
    stripe_subscription_id character varying(255),
    stripe_customer_id character varying(255),
    current_period_start timestamp without time zone,
    current_period_end timestamp without time zone,
    cancelled_at timestamp without time zone,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_subscriptions_user_id ON subscriptions.subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_status ON subscriptions.subscriptions(status);
CREATE INDEX IF NOT EXISTS idx_subscriptions_stripe_id ON subscriptions.subscriptions(stripe_subscription_id);

-- ════════════════════════════════════════════════════════════════
-- MARKET DATA SCHEMA - Stock Market Data (Plano de Datos)
-- ════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS market_data.instruments (
    id SERIAL PRIMARY KEY,
    symbol character varying(20) NOT NULL UNIQUE,
    name character varying(255) NOT NULL,
    asset_type character varying(50),
    exchange character varying(100),
    is_active boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS market_data.quotes (
    id BIGSERIAL PRIMARY KEY,
    instrument_id integer NOT NULL REFERENCES market_data.instruments(id) ON DELETE CASCADE,
    open_price numeric(15,4),
    high_price numeric(15,4),
    low_price numeric(15,4),
    close_price numeric(15,4),
    volume bigint,
    timestamp timestamp without time zone NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS market_data.indicators (
    id BIGSERIAL PRIMARY KEY,
    instrument_id integer NOT NULL REFERENCES market_data.instruments(id) ON DELETE CASCADE,
    indicator_type character varying(50),
    period integer,
    value numeric(15,4),
    timestamp timestamp without time zone NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_quotes_instrument_id ON market_data.quotes(instrument_id);
CREATE INDEX IF NOT EXISTS idx_quotes_timestamp ON market_data.quotes(timestamp);
CREATE INDEX IF NOT EXISTS idx_indicators_instrument_id ON market_data.indicators(instrument_id);
CREATE INDEX IF NOT EXISTS idx_indicators_timestamp ON market_data.indicators(timestamp);

-- ════════════════════════════════════════════════════════════════
-- SEED DATA - Default Subscription Plans
-- ════════════════════════════════════════════════════════════════

INSERT INTO subscriptions.plans (name, description, price, currency, interval, features, stripe_price_id, is_active)
VALUES
    ('Basic', 'Perfect for getting started with trading', 9.99, 'USD', 'month',
     '["Access to basic signals", "Daily market updates", "Email support"]',
     'price_basic_placeholder', true),
    ('Pro', 'For serious traders who want more', 29.99, 'USD', 'month',
     '["Advanced signals", "Real-time alerts", "Priority support", "Technical analysis"]',
     'price_pro_placeholder', true),
    ('Enterprise', 'Complete solution for institutions', 99.99, 'USD', 'month',
     '["Everything in Pro", "API access", "Dedicated account manager", "Custom integrations"]',
     'price_enterprise_placeholder', true)
ON CONFLICT DO NOTHING;

-- ════════════════════════════════════════════════════════════════
-- SEED DATA - Sample Instruments
-- ════════════════════════════════════════════════════════════════

INSERT INTO market_data.instruments (symbol, name, asset_type, exchange, is_active)
VALUES
    ('SPY', 'SPDR S&P 500 ETF Trust', 'ETF', 'NYSE', true),
    ('AAPL', 'Apple Inc.', 'Stock', 'NASDAQ', true),
    ('GOOGL', 'Alphabet Inc.', 'Stock', 'NASDAQ', true),
    ('MSFT', 'Microsoft Corporation', 'Stock', 'NASDAQ', true),
    ('AMZN', 'Amazon.com Inc.', 'Stock', 'NASDAQ', true),
    ('TSLA', 'Tesla Inc.', 'Stock', 'NASDAQ', true),
    ('META', 'Meta Platforms Inc.', 'Stock', 'NASDAQ', true),
    ('NVDA', 'NVIDIA Corporation', 'Stock', 'NASDAQ', true)
ON CONFLICT (symbol) DO NOTHING;

-- ════════════════════════════════════════════════════════════════
-- FUNCTIONS - Utility Functions
-- ════════════════════════════════════════════════════════════════

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for updated_at
DROP TRIGGER IF EXISTS update_auth_users_updated_at ON auth.users;
CREATE TRIGGER update_auth_users_updated_at
    BEFORE UPDATE ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_subscriptions_subscriptions_updated_at ON subscriptions.subscriptions;
CREATE TRIGGER update_subscriptions_subscriptions_updated_at
    BEFORE UPDATE ON subscriptions.subscriptions
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

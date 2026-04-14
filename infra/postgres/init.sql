--
-- PostgreSQL database dump
--

\restrict tewGAMfXCgxSYCzdurVcY1RHbejUdbh5jcdTeuYV5tQBrQUHCttbWgU1E1hF7Yo

-- Dumped from database version 15.17 (Debian 15.17-1.pgdg13+1)
-- Dumped by pg_dump version 15.17 (Debian 15.17-1.pgdg13+1)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: auth; Type: SCHEMA; Schema: -; Owner: core
--

CREATE SCHEMA auth;


ALTER SCHEMA auth OWNER TO core;

--
-- Name: market_data; Type: SCHEMA; Schema: -; Owner: core
--

CREATE SCHEMA market_data;


ALTER SCHEMA market_data OWNER TO core;

--
-- Name: subscriptions; Type: SCHEMA; Schema: -; Owner: core
--

CREATE SCHEMA subscriptions;


ALTER SCHEMA subscriptions OWNER TO core;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: users; Type: TABLE; Schema: auth; Owner: core
--

CREATE TABLE auth.users (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    email character varying(255) NOT NULL,
    password_hash character varying(255) NOT NULL,
    first_name character varying(100),
    last_name character varying(100),
    is_active boolean DEFAULT true,
    email_verified boolean DEFAULT false,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE auth.users OWNER TO core;

--
-- Name: indicators; Type: TABLE; Schema: market_data; Owner: core
--

CREATE TABLE market_data.indicators (
    id bigint NOT NULL,
    instrument_id integer NOT NULL,
    indicator_type character varying(50),
    period integer,
    value numeric(15,4),
    "timestamp" timestamp without time zone NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE market_data.indicators OWNER TO core;

--
-- Name: indicators_id_seq; Type: SEQUENCE; Schema: market_data; Owner: core
--

CREATE SEQUENCE market_data.indicators_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE market_data.indicators_id_seq OWNER TO core;

--
-- Name: indicators_id_seq; Type: SEQUENCE OWNED BY; Schema: market_data; Owner: core
--

ALTER SEQUENCE market_data.indicators_id_seq OWNED BY market_data.indicators.id;


--
-- Name: instruments; Type: TABLE; Schema: market_data; Owner: core
--

CREATE TABLE market_data.instruments (
    id integer NOT NULL,
    symbol character varying(20) NOT NULL,
    name character varying(255) NOT NULL,
    asset_type character varying(50),
    exchange character varying(100),
    is_active boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE market_data.instruments OWNER TO core;

--
-- Name: instruments_id_seq; Type: SEQUENCE; Schema: market_data; Owner: core
--

CREATE SEQUENCE market_data.instruments_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE market_data.instruments_id_seq OWNER TO core;

--
-- Name: instruments_id_seq; Type: SEQUENCE OWNED BY; Schema: market_data; Owner: core
--

ALTER SEQUENCE market_data.instruments_id_seq OWNED BY market_data.instruments.id;


--
-- Name: quotes; Type: TABLE; Schema: market_data; Owner: core
--

CREATE TABLE market_data.quotes (
    id bigint NOT NULL,
    instrument_id integer NOT NULL,
    open_price numeric(15,4),
    high_price numeric(15,4),
    low_price numeric(15,4),
    close_price numeric(15,4),
    volume bigint,
    "timestamp" timestamp without time zone NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE market_data.quotes OWNER TO core;

--
-- Name: quotes_id_seq; Type: SEQUENCE; Schema: market_data; Owner: core
--

CREATE SEQUENCE market_data.quotes_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE market_data.quotes_id_seq OWNER TO core;

--
-- Name: quotes_id_seq; Type: SEQUENCE OWNED BY; Schema: market_data; Owner: core
--

ALTER SEQUENCE market_data.quotes_id_seq OWNED BY market_data.quotes.id;


--
-- Name: subscriptions; Type: TABLE; Schema: public; Owner: core
--

CREATE TABLE public.subscriptions (
    id integer NOT NULL,
    user_id integer,
    plan character varying(50) NOT NULL,
    status character varying(20) DEFAULT 'active'::character varying,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.subscriptions OWNER TO core;

--
-- Name: subscriptions_id_seq; Type: SEQUENCE; Schema: public; Owner: core
--

CREATE SEQUENCE public.subscriptions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.subscriptions_id_seq OWNER TO core;

--
-- Name: subscriptions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: core
--

ALTER SEQUENCE public.subscriptions_id_seq OWNED BY public.subscriptions.id;


--
-- Name: users; Type: TABLE; Schema: public; Owner: core
--

CREATE TABLE public.users (
    id integer NOT NULL,
    email text
);


ALTER TABLE public.users OWNER TO core;

--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: core
--

CREATE SEQUENCE public.users_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE public.users_id_seq OWNER TO core;

--
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: core
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- Name: plans; Type: TABLE; Schema: subscriptions; Owner: core
--

CREATE TABLE subscriptions.plans (
    id integer NOT NULL,
    name character varying(100) NOT NULL,
    description text,
    price numeric(10,2) NOT NULL,
    currency character varying(3) DEFAULT 'USD'::character varying,
    "interval" character varying(20) NOT NULL,
    features jsonb,
    is_active boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE subscriptions.plans OWNER TO core;

--
-- Name: plans_id_seq; Type: SEQUENCE; Schema: subscriptions; Owner: core
--

CREATE SEQUENCE subscriptions.plans_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER TABLE subscriptions.plans_id_seq OWNER TO core;

--
-- Name: plans_id_seq; Type: SEQUENCE OWNED BY; Schema: subscriptions; Owner: core
--

ALTER SEQUENCE subscriptions.plans_id_seq OWNED BY subscriptions.plans.id;


--
-- Name: subscriptions; Type: TABLE; Schema: subscriptions; Owner: core
--

CREATE TABLE subscriptions.subscriptions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    plan_id integer NOT NULL,
    status character varying(20) DEFAULT 'active'::character varying,
    stripe_subscription_id character varying(255),
    current_period_start timestamp without time zone,
    current_period_end timestamp without time zone,
    cancelled_at timestamp without time zone,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    updated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE subscriptions.subscriptions OWNER TO core;

--
-- Name: indicators id; Type: DEFAULT; Schema: market_data; Owner: core
--

ALTER TABLE ONLY market_data.indicators ALTER COLUMN id SET DEFAULT nextval('market_data.indicators_id_seq'::regclass);


--
-- Name: instruments id; Type: DEFAULT; Schema: market_data; Owner: core
--

ALTER TABLE ONLY market_data.instruments ALTER COLUMN id SET DEFAULT nextval('market_data.instruments_id_seq'::regclass);


--
-- Name: quotes id; Type: DEFAULT; Schema: market_data; Owner: core
--

ALTER TABLE ONLY market_data.quotes ALTER COLUMN id SET DEFAULT nextval('market_data.quotes_id_seq'::regclass);


--
-- Name: subscriptions id; Type: DEFAULT; Schema: public; Owner: core
--

ALTER TABLE ONLY public.subscriptions ALTER COLUMN id SET DEFAULT nextval('public.subscriptions_id_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: public; Owner: core
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- Name: plans id; Type: DEFAULT; Schema: subscriptions; Owner: core
--

ALTER TABLE ONLY subscriptions.plans ALTER COLUMN id SET DEFAULT nextval('subscriptions.plans_id_seq'::regclass);


--
-- Name: users users_email_key; Type: CONSTRAINT; Schema: auth; Owner: core
--

ALTER TABLE ONLY auth.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: auth; Owner: core
--

ALTER TABLE ONLY auth.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: indicators indicators_pkey; Type: CONSTRAINT; Schema: market_data; Owner: core
--

ALTER TABLE ONLY market_data.indicators
    ADD CONSTRAINT indicators_pkey PRIMARY KEY (id);


--
-- Name: instruments instruments_pkey; Type: CONSTRAINT; Schema: market_data; Owner: core
--

ALTER TABLE ONLY market_data.instruments
    ADD CONSTRAINT instruments_pkey PRIMARY KEY (id);


--
-- Name: instruments instruments_symbol_key; Type: CONSTRAINT; Schema: market_data; Owner: core
--

ALTER TABLE ONLY market_data.instruments
    ADD CONSTRAINT instruments_symbol_key UNIQUE (symbol);


--
-- Name: quotes quotes_pkey; Type: CONSTRAINT; Schema: market_data; Owner: core
--

ALTER TABLE ONLY market_data.quotes
    ADD CONSTRAINT quotes_pkey PRIMARY KEY (id);


--
-- Name: subscriptions subscriptions_pkey; Type: CONSTRAINT; Schema: public; Owner: core
--

ALTER TABLE ONLY public.subscriptions
    ADD CONSTRAINT subscriptions_pkey PRIMARY KEY (id);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: core
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: plans plans_pkey; Type: CONSTRAINT; Schema: subscriptions; Owner: core
--

ALTER TABLE ONLY subscriptions.plans
    ADD CONSTRAINT plans_pkey PRIMARY KEY (id);


--
-- Name: subscriptions subscriptions_pkey; Type: CONSTRAINT; Schema: subscriptions; Owner: core
--

ALTER TABLE ONLY subscriptions.subscriptions
    ADD CONSTRAINT subscriptions_pkey PRIMARY KEY (id);


--
-- Name: indicators indicators_instrument_id_fkey; Type: FK CONSTRAINT; Schema: market_data; Owner: core
--

ALTER TABLE ONLY market_data.indicators
    ADD CONSTRAINT indicators_instrument_id_fkey FOREIGN KEY (instrument_id) REFERENCES market_data.instruments(id);


--
-- Name: quotes quotes_instrument_id_fkey; Type: FK CONSTRAINT; Schema: market_data; Owner: core
--

ALTER TABLE ONLY market_data.quotes
    ADD CONSTRAINT quotes_instrument_id_fkey FOREIGN KEY (instrument_id) REFERENCES market_data.instruments(id);


--
-- Name: subscriptions subscriptions_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: core
--

ALTER TABLE ONLY public.subscriptions
    ADD CONSTRAINT subscriptions_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id);


--
-- Name: subscriptions subscriptions_plan_id_fkey; Type: FK CONSTRAINT; Schema: subscriptions; Owner: core
--

ALTER TABLE ONLY subscriptions.subscriptions
    ADD CONSTRAINT subscriptions_plan_id_fkey FOREIGN KEY (plan_id) REFERENCES subscriptions.plans(id);


--
-- Name: subscriptions subscriptions_user_id_fkey; Type: FK CONSTRAINT; Schema: subscriptions; Owner: core
--

ALTER TABLE ONLY subscriptions.subscriptions
    ADD CONSTRAINT subscriptions_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id);


--
-- PostgreSQL database dump complete
--

\unrestrict tewGAMfXCgxSYCzdurVcY1RHbejUdbh5jcdTeuYV5tQBrQUHCttbWgU1E1hF7Yo


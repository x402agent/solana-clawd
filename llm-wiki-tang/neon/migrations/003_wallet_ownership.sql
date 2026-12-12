-- Apply only after review on the Neon staging database.
-- No wallet grants authentication, custody or transaction permissions.
CREATE TABLE public.wallet_challenges (
    user_id uuid PRIMARY KEY REFERENCES public.users(id) ON DELETE CASCADE,
    challenge_id uuid NOT NULL UNIQUE,
    address text NOT NULL CHECK (length(address) BETWEEN 32 AND 44),
    message text NOT NULL CHECK (length(message) <= 1024),
    expires_at timestamptz NOT NULL,
    consumed_at timestamptz
);
CREATE TABLE public.verified_wallets (
    user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    address text NOT NULL CHECK (length(address) BETWEEN 32 AND 44),
    verified_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, address)
);
ALTER TABLE public.wallet_challenges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.verified_wallets ENABLE ROW LEVEL SECURITY;
CREATE POLICY wallet_challenge_owner ON public.wallet_challenges TO authenticated
    USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY verified_wallet_owner ON public.verified_wallets TO authenticated
    USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
GRANT SELECT, INSERT, UPDATE ON public.wallet_challenges TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.verified_wallets TO authenticated;

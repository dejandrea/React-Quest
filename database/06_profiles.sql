BEGIN;

CREATE TABLE public.profiles (
  id UUID PRIMARY KEY
    REFERENCES auth.users(id)
    ON DELETE CASCADE,

  display_name TEXT NOT NULL DEFAULT ''
    CHECK (char_length(display_name) <= 60),

  codename TEXT NOT NULL DEFAULT ''
    CHECK (char_length(codename) <= 30),

  favorite_area TEXT NOT NULL DEFAULT ''
    CHECK (char_length(favorite_area) <= 80),

  avatar TEXT NOT NULL DEFAULT 'robot'
    CHECK (
      avatar IN (
        'robot',
        'ninja',
        'rocket',
        'gamer',
        'wizard',
        'fox',
        'dragon',
        'developer',
        'alien'
      )
    ),

  bio TEXT NOT NULL DEFAULT ''
    CHECK (char_length(bio) <= 200),

  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles
ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.profiles
FROM PUBLIC, anon, authenticated;

GRANT SELECT, INSERT, UPDATE
ON TABLE public.profiles
TO authenticated;

CREATE POLICY "profiles_select_own"
ON public.profiles
FOR SELECT
TO authenticated
USING (
  (SELECT auth.uid()) = id
);

CREATE POLICY "profiles_insert_own"
ON public.profiles
FOR INSERT
TO authenticated
WITH CHECK (
  (SELECT auth.uid()) = id
);

CREATE POLICY "profiles_update_own"
ON public.profiles
FOR UPDATE
TO authenticated
USING (
  (SELECT auth.uid()) = id
)
WITH CHECK (
  (SELECT auth.uid()) = id
);

COMMIT;

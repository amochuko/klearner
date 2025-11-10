-- users
CREATE TABLE IF NOT EXISTS learning_app.users(
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT UNIQUE NOT NULL,
    name TEXT,
    password_hash text,
    is_premium BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- words
CREATE TABLE IF NOT EXISTS learning_app.words(
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    text TEXT NOT NULL,
    meaning TEXT,
    audio_url TEXT,
    image_url TEXT,
    category TEXT,
    level INTEGER DEFAULT 2
);

-- lessons
CREATE TABLE IF NOT EXISTS learning_app.lessons(
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    level INTEGER DEFAULT 2,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- join table for lesson -> words
CREATE TABLE IF NOT EXISTS learning_app.lesson_words(
    lesson_id UUID REFERENCES learning_app.lessons(id) ON DELETE CASCADE,
    word_id UUID REFERENCES learning_app.words(id) ON DELETE CASCADE,
    ordering INTEGER DEFAULT 0,
    PRIMARY KEY (lesson_id, word_id)
);

-- progress
CREATE TABLE IF NOT EXISTS learning_app.progress (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES learning_app.users(id) ON DELETE CASCADE,
    lesson_id UUID REFERENCES learning_app.lessons(id) ON DELETE SET NULL,
    attempts INTEGER DEFAULT 0,
    accuracy INTEGER DEFAULT 0,
    xp_earned INTEGER DEFAULT 0,
    completed_at TIMESTAMPTZ
);

-- subscriptions (minimal)
CREATE TABLE IF NOT EXISTS learning_app.subscriptions(
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES learning_app.users(id) ON DELETE CASCADE,
    stripe_subscription_id text,
    status TEXT,
    start_at TIMESTAMPTZ,
    expires_at TIMESTAMPTZ
)

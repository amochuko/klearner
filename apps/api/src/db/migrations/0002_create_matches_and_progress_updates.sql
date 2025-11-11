-- match & sessions
CREATE TABLE IF NOT EXISTS learning_app.matches(
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(), 
    host_user_id UUID REFERENCES learning_app.users(id) ON DELETE SET NULL,
    status text NOT NULL DEFAULT 'waiting', -- waiting, running, finished, cancelled
    max_players INTEGER DEFAULT 10,
    category text,
    level INTEGER,
    created_at TIMESTAMPTZ DEFAULT now(),
    started_at TIMESTAMPTZ,
    ended_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS learning_app.match_participants(
    match_id UUID REFERENCES learning_app.matches(id) ON DELETE CASCADE,
    user_id UUID REFERENCES learning_app.users(id) ON DELETE CASCADE,
    score INTEGER DEFAULT 0,
    joined_at TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY (match_id, user_id)
);

CREATE TABLE IF NOT EXISTS learning_app.match_rounds(
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    match_id UUID REFERENCES learning_app.matches(id) ON DELETE CASCADE,
    round_index INTEGER NOT NUlL,
    word_id UUID REFERENCES learning_app.words(id),
    correct_user_id UUID REFERENCES learning_app.users(id),
    started_at TIMESTAMPTZ,
    ended_at TIMESTAMPTZ
);

-- Ensure progress table exists (from earlier migration). If present, add some helpful indices.
CREATE INDEX IF NOT EXISTS idx_progress_user on learning_app.progress(user_id);
CREATE INDEX IF NOT EXISTS idx_progress_lesson on learning_app.progress(lesson_id);

-- 001 스펙: 라운드 시작 기록 (어떤 조각 3개를 냈는지, 시작 시각). 002의 부정 기록 방지에 쓴다.
CREATE TABLE rounds (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID NOT NULL,
  nickname TEXT NOT NULL CHECK (char_length(nickname) BETWEEN 2 AND 12),
  language TEXT NOT NULL CHECK (language IN ('python', 'c', 'java', 'javascript')),
  snippet_ids INT[] NOT NULL CHECK (cardinality(snippet_ids) = 3),
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  finished_at TIMESTAMPTZ
);
CREATE INDEX rounds_client_idx ON rounds (client_id, started_at DESC);

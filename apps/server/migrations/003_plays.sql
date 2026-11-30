-- 002 스펙: 라운드 결과와 기호별 등장·오타 수. 값은 서버가 계산해 넣는다.
CREATE TABLE plays (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  round_id UUID NOT NULL UNIQUE REFERENCES rounds(id),
  client_id UUID NOT NULL,
  nickname TEXT NOT NULL CHECK (char_length(nickname) BETWEEN 2 AND 12),
  language TEXT NOT NULL CHECK (language IN ('python', 'c', 'java', 'javascript')),
  chars INT NOT NULL CHECK (chars > 0),
  mistakes INT NOT NULL CHECK (mistakes >= 0),
  duration_ms INT NOT NULL CHECK (duration_ms > 0),
  cpm INT NOT NULL CHECK (cpm BETWEEN 0 AND 1000),
  accuracy NUMERIC(4,1) NOT NULL CHECK (accuracy BETWEEN 0 AND 100),
  score INT NOT NULL CHECK (score >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX plays_rank_idx ON plays (language, score DESC);
CREATE INDEX plays_client_idx ON plays (client_id, created_at DESC);

CREATE TABLE play_symbols (
  play_id BIGINT NOT NULL REFERENCES plays(id) ON DELETE CASCADE,
  symbol TEXT NOT NULL CHECK (char_length(symbol) = 1),
  total INT NOT NULL CHECK (total > 0),
  errors INT NOT NULL CHECK (errors >= 0),
  PRIMARY KEY (play_id, symbol)
);

-- Ilova birinchi so'rovda bu jadvallarni o'zi yaratadi.
-- Bu SQL fayl faqat qo'lda tekshirish yoki oldindan yaratish uchun.
CREATE TABLE IF NOT EXISTS payroll_state (
  id TEXT PRIMARY KEY,
  revision BIGINT NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ,
  payload JSONB NOT NULL
);

CREATE TABLE IF NOT EXISTS payroll_login_throttle (
  ip_hash TEXT PRIMARY KEY,
  attempts INTEGER NOT NULL DEFAULT 0,
  window_started TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  blocked_until TIMESTAMPTZ
);

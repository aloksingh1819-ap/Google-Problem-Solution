/*
# Create emails table (single-tenant, no auth)

## Purpose
Stores emails for the AI Email Assistant. Each email holds the raw message
plus the AI analysis results (summary, priority, sentiment, tasks, reply
suggestions, spam verdict, meeting info). Single-tenant: no user accounts,
data is intentionally shared/public for the demo.

1. New Tables
- `emails`
  - `id` (uuid, primary key)
  - `sender` (text, not null) - sender name <email>
  - `sender_email` (text) - extracted email address
  - `subject` (text, not null)
  - `body` (text, not null) - full email body
  - `received_at` (timestamptz, default now())
  - `is_read` (boolean, default false)
  - `is_starred` (boolean, default false)
  - `category` (text, default 'inbox') - inbox / archive / trash
  - `summary` (text) - AI-generated summary
  - `priority` (text, default 'medium') - low / medium / high
  - `sentiment` (text) - positive / neutral / negative / urgent
  - `sentiment_score` (numeric) - -1 to 1
  - `is_spam` (boolean, default false)
  - `spam_reason` (text) - why it was flagged
  - `tasks` (jsonb, default '[]') - array of {task, deadline, done}
  - `replies` (jsonb, default '[]') - array of {tone, text}
  - `meeting` (jsonb) - {title, date, time, location, duration} or null
  - `language` (text) - detected language
  - `analyzed` (boolean, default false)
  - `created_at` (timestamptz, default now())

2. Security
- Enable RLS on `emails`.
- Allow anon + authenticated full CRUD - single-tenant, intentionally public.
*/

CREATE TABLE IF NOT EXISTS emails (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sender text NOT NULL,
  sender_email text,
  subject text NOT NULL,
  body text NOT NULL,
  received_at timestamptz DEFAULT now(),
  is_read boolean NOT NULL DEFAULT false,
  is_starred boolean NOT NULL DEFAULT false,
  category text NOT NULL DEFAULT 'inbox',
  summary text,
  priority text NOT NULL DEFAULT 'medium',
  sentiment text,
  sentiment_score numeric,
  is_spam boolean NOT NULL DEFAULT false,
  spam_reason text,
  tasks jsonb NOT NULL DEFAULT '[]'::jsonb,
  replies jsonb NOT NULL DEFAULT '[]'::jsonb,
  meeting jsonb,
  language text,
  analyzed boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE emails ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_emails" ON emails;
CREATE POLICY "anon_select_emails" ON emails FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_emails" ON emails;
CREATE POLICY "anon_insert_emails" ON emails FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_emails" ON emails;
CREATE POLICY "anon_update_emails" ON emails FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_emails" ON emails;
CREATE POLICY "anon_delete_emails" ON emails FOR DELETE
  TO anon, authenticated USING (true);

CREATE INDEX IF NOT EXISTS idx_emails_category ON emails(category);
CREATE INDEX IF NOT EXISTS idx_emails_priority ON emails(priority);
CREATE INDEX IF NOT EXISTS idx_emails_received_at ON emails(received_at DESC);
CREATE INDEX IF NOT EXISTS idx_emails_is_starred ON emails(is_starred);

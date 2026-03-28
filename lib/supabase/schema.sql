-- Run this SQL in your Supabase dashboard → SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Integrations: stores OAuth tokens and API keys per user per provider
CREATE TABLE IF NOT EXISTS integrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  clerk_user_id TEXT NOT NULL,
  provider TEXT NOT NULL,
  access_token TEXT,
  refresh_token TEXT,
  api_key TEXT,
  expires_at TIMESTAMPTZ,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(clerk_user_id, provider)
);

-- Automations: each workflow run instance
CREATE TABLE IF NOT EXISTS automations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  clerk_user_id TEXT NOT NULL,
  workflow_id TEXT NOT NULL,
  name TEXT NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'running', 'completed', 'failed', 'stopped')),
  stop_requested BOOLEAN DEFAULT false,
  config JSONB NOT NULL DEFAULT '{}',
  result JSONB,
  error TEXT,
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Setup conversations: tracks the wizard conversation per user per workflow
CREATE TABLE IF NOT EXISTS setup_conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  clerk_user_id TEXT NOT NULL,
  workflow_id TEXT NOT NULL,
  messages JSONB NOT NULL DEFAULT '[]',
  current_step INTEGER DEFAULT 0,
  is_complete BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Row Level Security
ALTER TABLE integrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE automations ENABLE ROW LEVEL SECURITY;
ALTER TABLE setup_conversations ENABLE ROW LEVEL SECURITY;

-- RLS policies (service role bypasses these; these protect direct client access)
CREATE POLICY "Users can manage their own integrations"
  ON integrations FOR ALL
  USING (clerk_user_id = current_setting('app.clerk_user_id', true));

CREATE POLICY "Users can manage their own automations"
  ON automations FOR ALL
  USING (clerk_user_id = current_setting('app.clerk_user_id', true));

CREATE POLICY "Users can manage their own conversations"
  ON setup_conversations FOR ALL
  USING (clerk_user_id = current_setting('app.clerk_user_id', true));

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_automations_user ON automations(clerk_user_id);
CREATE INDEX IF NOT EXISTS idx_automations_status ON automations(status);
CREATE INDEX IF NOT EXISTS idx_integrations_user ON integrations(clerk_user_id);

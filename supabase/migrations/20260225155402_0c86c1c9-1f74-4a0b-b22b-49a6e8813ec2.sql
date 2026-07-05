
-- Add cricket role columns to profiles
ALTER TABLE public.profiles
ADD COLUMN cricket_role text DEFAULT null,
ADD COLUMN bowling_type text DEFAULT null;

-- Create search/activity history table
CREATE TABLE public.search_history (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  module text NOT NULL, -- 'batting' or 'bowling'
  search_data jsonb NOT NULL DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.search_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own history" ON public.search_history
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own history" ON public.search_history
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own history" ON public.search_history
  FOR DELETE USING (auth.uid() = user_id);

CREATE INDEX idx_search_history_user ON public.search_history(user_id, created_at DESC);

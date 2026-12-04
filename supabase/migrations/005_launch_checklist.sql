-- Pre-ship 68-point launch checklist per user
CREATE TABLE IF NOT EXISTS public.launch_checklist_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  item_id TEXT NOT NULL,
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, item_id)
);

ALTER TABLE public.launch_checklist_progress ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "launch_checklist_own" ON public.launch_checklist_progress;
CREATE POLICY "launch_checklist_own" ON public.launch_checklist_progress
  FOR ALL USING (auth.uid() = user_id);

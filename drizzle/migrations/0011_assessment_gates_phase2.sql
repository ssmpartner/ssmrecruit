ALTER TABLE public.appointments ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'scheduled';
ALTER TABLE public.appointments ADD COLUMN IF NOT EXISTS cancelled_at timestamptz;
ALTER TABLE public.appointments ADD COLUMN IF NOT EXISTS cancel_reason text;

CREATE OR REPLACE FUNCTION public.lead_assessment_stopped(_lead_id text)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT EXISTS (SELECT 1 FROM public.lead_assessment_steps s WHERE s.lead_id = _lead_id AND s.decision = 'stopped');
$$;

CREATE OR REPLACE FUNCTION public.trg_block_appointment_if_stopped()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF public.lead_assessment_stopped(NEW.lead_id)
     AND NOT (auth.uid() IS NOT NULL AND public.has_role(auth.uid(), 'superadmin'::app_role)) THEN
    RAISE EXCEPTION 'Prozess gestoppt (C): Für diesen Kandidaten können keine Termine erstellt werden.';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_appointments_block_stopped ON public.appointments;
CREATE TRIGGER trg_appointments_block_stopped BEFORE INSERT ON public.appointments
FOR EACH ROW EXECUTE FUNCTION public.trg_block_appointment_if_stopped();
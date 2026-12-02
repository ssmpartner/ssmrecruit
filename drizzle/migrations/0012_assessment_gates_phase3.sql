ALTER TABLE public.lead_assessment_steps ADD COLUMN IF NOT EXISTS status_before_stop text;

CREATE OR REPLACE FUNCTION public.lead_assessment_stopped(_lead_id text)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT COALESCE((
    SELECT s.decision = 'stopped' FROM public.lead_assessment_steps s
    WHERE s.lead_id = _lead_id AND s.decision IS NOT NULL
    ORDER BY s.completed_at DESC NULLS LAST, s.step DESC LIMIT 1
  ), false);
$$;

CREATE OR REPLACE FUNCTION public.lead_gate_active(_lead_id text)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.app_settings a, public.leads l
    WHERE a.key = 'assessment_gates' AND l.id = _lead_id
      AND COALESCE(a.value->>'from_date','') <> ''
      AND l.created_at >= (a.value->>'from_date')::date
  );
$$;

CREATE OR REPLACE FUNCTION public.lead_step_released(_lead_id text, _step int)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.lead_assessment_steps s
    WHERE s.lead_id = _lead_id AND s.step = _step
      AND (s.decision IN ('released','released_with_reason') OR (s.decision = 'override' AND COALESCE(s.final_grade,'') <> 'C'))
  );
$$;

CREATE OR REPLACE FUNCTION public.trg_leads_assessment_gates()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF NEW.status IS NOT DISTINCT FROM OLD.status THEN RETURN NEW; END IF;
  IF auth.uid() IS NOT NULL AND public.has_role(auth.uid(), 'superadmin'::app_role) THEN RETURN NEW; END IF;
  IF NOT public.lead_gate_active(NEW.id) THEN RETURN NEW; END IF;

  IF NEW.status = 'follow_up' AND NOT public.lead_step_released(NEW.id, 3) THEN
    INSERT INTO public.activities (id, lead_id, type, description, "user")
    VALUES (gen_random_uuid()::text, NEW.id, 'note',
      'Wechsel auf «Follow-up» angehalten: Bewertung Kennenlerngespräch 1 ist noch nicht freigegeben.', 'System');
    NEW.status := OLD.status;
    RETURN NEW;
  END IF;

  IF NEW.status = 'hired' AND NOT public.lead_step_released(NEW.id, 5) THEN
    RAISE EXCEPTION 'Gate: «Eingestellt» erst nach vollständiger Bewertung Vertrag (Step 5).';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_leads_assessment_gates ON public.leads;
CREATE TRIGGER trg_leads_assessment_gates BEFORE UPDATE OF status ON public.leads
FOR EACH ROW EXECUTE FUNCTION public.trg_leads_assessment_gates();
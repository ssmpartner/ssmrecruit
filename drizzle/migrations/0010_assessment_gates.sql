
CREATE OR REPLACE FUNCTION public.can_edit_lead(_lead_id text)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.leads l WHERE l.id = _lead_id AND (
      public.has_role(auth.uid(),'superadmin'::app_role)
      OR (l.is_demo = false AND (
        public.has_role(auth.uid(),'admin'::app_role)
        OR ((public.has_role(auth.uid(),'agency_manager'::app_role) OR public.has_role(auth.uid(),'backoffice'::app_role)) AND public.is_my_agency(l.agency_id))
        OR (public.has_role(auth.uid(),'controlling'::app_role) AND l.status = 'ready_for_controlling')
        OR (public.has_role(auth.uid(),'geschaeftsleitung'::app_role) AND l.status = ANY (ARRAY['controlling_approved','management_review']))
        OR (public.has_role(auth.uid(),'hr'::app_role) AND l.status = ANY (ARRAY['management_approved','hr_processing','hr_pending','hired']))
        OR l.employee_id = public.get_current_employee_id()
      ))
    )
  );
$$;

CREATE TABLE public.assessment_catalog_versions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  label text NOT NULL,
  is_active boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid,
  notes text
);
CREATE UNIQUE INDEX assessment_catalog_one_active ON public.assessment_catalog_versions ((true)) WHERE is_active;

CREATE TABLE public.assessment_questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  version_id uuid NOT NULL REFERENCES public.assessment_catalog_versions(id) ON DELETE CASCADE,
  step smallint NOT NULL CHECK (step BETWEEN 1 AND 5),
  sort_order integer NOT NULL DEFAULT 0,
  area text,
  question text NOT NULL,
  answer_type text NOT NULL CHECK (answer_type IN ('score','condition','checkpoint')),
  text_5 text, text_3 text, text_0 text,
  is_required boolean NOT NULL DEFAULT false,
  is_warning boolean NOT NULL DEFAULT false,
  active boolean NOT NULL DEFAULT true
);
CREATE INDEX assessment_questions_version_step ON public.assessment_questions (version_id, step, sort_order);

CREATE TABLE public.assessment_thresholds (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  version_id uuid NOT NULL REFERENCES public.assessment_catalog_versions(id) ON DELETE CASCADE,
  step smallint NOT NULL CHECK (step BETWEEN 1 AND 5),
  a_min_percent numeric NOT NULL DEFAULT 80,
  c_below_percent numeric NOT NULL DEFAULT 50,
  c_required_zero_count integer NOT NULL DEFAULT 2,
  a_requires_no_warning boolean NOT NULL DEFAULT true,
  UNIQUE (version_id, step)
);

CREATE TABLE public.lead_assessment_answers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id text NOT NULL,
  step smallint NOT NULL,
  question_id uuid NOT NULL REFERENCES public.assessment_questions(id),
  question_text_snapshot text,
  catalog_version_id uuid REFERENCES public.assessment_catalog_versions(id),
  answer text CHECK (answer IN ('5','3','0','open','V','F','N','confirmed','pending','failed')),
  points integer,
  remark text,
  is_required_snapshot boolean NOT NULL DEFAULT false,
  is_warning_snapshot boolean NOT NULL DEFAULT false,
  answered_by uuid DEFAULT auth.uid(),
  answered_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (lead_id, question_id)
);
CREATE INDEX lead_assessment_answers_lead ON public.lead_assessment_answers (lead_id, step);
CREATE INDEX lead_assessment_answers_q ON public.lead_assessment_answers (question_id);
CREATE INDEX lead_assessment_answers_v ON public.lead_assessment_answers (catalog_version_id);

CREATE TABLE public.lead_assessment_steps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id text NOT NULL,
  step smallint NOT NULL,
  score integer, max_score integer,
  required_met integer, required_total integer,
  system_grade text CHECK (system_grade IN ('A','B','C')),
  final_grade text CHECK (final_grade IN ('A','B','C')),
  decision text CHECK (decision IN ('released','released_with_reason','stopped','override')),
  reason text, open_point text,
  check_owner uuid, check_due_date date, check_in_step smallint,
  completed_by uuid, completed_at timestamptz,
  catalog_version_id uuid REFERENCES public.assessment_catalog_versions(id),
  UNIQUE (lead_id, step)
);
CREATE INDEX lead_assessment_steps_v ON public.lead_assessment_steps (catalog_version_id);

CREATE TABLE public.lead_assessment_tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id text NOT NULL,
  from_step smallint NOT NULL,
  target_step smallint,
  title text NOT NULL,
  owner uuid,
  due_date date,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open','done')),
  resolution text,
  created_at timestamptz NOT NULL DEFAULT now(),
  done_at timestamptz
);
CREATE INDEX lead_assessment_tasks_lead ON public.lead_assessment_tasks (lead_id);

CREATE TABLE public.lead_assessment_audit (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id text NOT NULL,
  step smallint,
  field text NOT NULL,
  old_value text, new_value text, reason text,
  changed_by uuid,
  changed_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX lead_assessment_audit_lead ON public.lead_assessment_audit (lead_id, changed_at);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.assessment_catalog_versions, public.assessment_questions, public.assessment_thresholds, public.lead_assessment_answers, public.lead_assessment_steps, public.lead_assessment_tasks TO authenticated;
GRANT SELECT ON public.lead_assessment_audit TO authenticated;
GRANT ALL ON public.assessment_catalog_versions, public.assessment_questions, public.assessment_thresholds, public.lead_assessment_answers, public.lead_assessment_steps, public.lead_assessment_tasks, public.lead_assessment_audit TO service_role;

ALTER TABLE public.assessment_catalog_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessment_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessment_thresholds ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lead_assessment_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lead_assessment_steps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lead_assessment_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lead_assessment_audit ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated read versions" ON public.assessment_catalog_versions FOR SELECT TO authenticated USING (true);
CREATE POLICY "Superadmin manage versions" ON public.assessment_catalog_versions FOR ALL TO authenticated USING (public.has_role(auth.uid(),'superadmin'::app_role)) WITH CHECK (public.has_role(auth.uid(),'superadmin'::app_role));
CREATE POLICY "Authenticated read questions" ON public.assessment_questions FOR SELECT TO authenticated USING (true);
CREATE POLICY "Superadmin manage questions" ON public.assessment_questions FOR ALL TO authenticated USING (public.has_role(auth.uid(),'superadmin'::app_role)) WITH CHECK (public.has_role(auth.uid(),'superadmin'::app_role));
CREATE POLICY "Authenticated read thresholds" ON public.assessment_thresholds FOR SELECT TO authenticated USING (true);
CREATE POLICY "Superadmin manage thresholds" ON public.assessment_thresholds FOR ALL TO authenticated USING (public.has_role(auth.uid(),'superadmin'::app_role)) WITH CHECK (public.has_role(auth.uid(),'superadmin'::app_role));

CREATE POLICY "Read answers if lead visible" ON public.lead_assessment_answers FOR SELECT TO authenticated USING (public.can_access_lead(lead_id));
CREATE POLICY "Insert answers if lead editable" ON public.lead_assessment_answers FOR INSERT TO authenticated WITH CHECK (public.can_edit_lead(lead_id));
CREATE POLICY "Update answers if lead editable" ON public.lead_assessment_answers FOR UPDATE TO authenticated USING (public.can_edit_lead(lead_id)) WITH CHECK (public.can_edit_lead(lead_id));
CREATE POLICY "Delete answers if lead editable" ON public.lead_assessment_answers FOR DELETE TO authenticated USING (public.can_edit_lead(lead_id));
CREATE POLICY "Read steps if lead visible" ON public.lead_assessment_steps FOR SELECT TO authenticated USING (public.can_access_lead(lead_id));
CREATE POLICY "Insert steps if lead editable" ON public.lead_assessment_steps FOR INSERT TO authenticated WITH CHECK (public.can_edit_lead(lead_id));
CREATE POLICY "Update steps if lead editable" ON public.lead_assessment_steps FOR UPDATE TO authenticated USING (public.can_edit_lead(lead_id)) WITH CHECK (public.can_edit_lead(lead_id));
CREATE POLICY "Delete steps if lead editable" ON public.lead_assessment_steps FOR DELETE TO authenticated USING (public.can_edit_lead(lead_id));
CREATE POLICY "Read tasks if lead visible" ON public.lead_assessment_tasks FOR SELECT TO authenticated USING (public.can_access_lead(lead_id));
CREATE POLICY "Insert tasks if lead editable" ON public.lead_assessment_tasks FOR INSERT TO authenticated WITH CHECK (public.can_edit_lead(lead_id));
CREATE POLICY "Update tasks if lead editable" ON public.lead_assessment_tasks FOR UPDATE TO authenticated USING (public.can_edit_lead(lead_id)) WITH CHECK (public.can_edit_lead(lead_id));
CREATE POLICY "Delete tasks if lead editable" ON public.lead_assessment_tasks FOR DELETE TO authenticated USING (public.can_edit_lead(lead_id));
CREATE POLICY "Read audit if lead visible" ON public.lead_assessment_audit FOR SELECT TO authenticated USING (public.can_access_lead(lead_id));

CREATE OR REPLACE FUNCTION public.trg_lead_assessment_audit()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  n jsonb := to_jsonb(NEW);
  o jsonb := CASE WHEN TG_OP = 'UPDATE' THEN to_jsonb(OLD) ELSE '{}'::jsonb END;
  k text;
  prefix text := CASE WHEN TG_TABLE_NAME = 'lead_assessment_answers' THEN 'answer:' || (NEW.question_id)::text || ':' ELSE 'step:' END;
  skip text[] := ARRAY['id','lead_id','step','answered_at','answered_by','completed_at','question_id','question_text_snapshot','catalog_version_id','is_required_snapshot','is_warning_snapshot'];
BEGIN
  FOR k IN SELECT jsonb_object_keys(n) LOOP
    CONTINUE WHEN k = ANY(skip);
    IF (n->>k) IS DISTINCT FROM (o->>k) THEN
      INSERT INTO public.lead_assessment_audit (lead_id, step, field, old_value, new_value, reason, changed_by)
      VALUES (NEW.lead_id, NEW.step, prefix || k, o->>k, n->>k,
              CASE WHEN TG_TABLE_NAME = 'lead_assessment_steps' THEN n->>'reason' ELSE n->>'remark' END,
              auth.uid());
    END IF;
  END LOOP;
  RETURN NEW;
END;
$$;
-- question_id only exists on answers; use separate function body per table for safety
CREATE OR REPLACE FUNCTION public.trg_lead_assessment_steps_audit()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  n jsonb := to_jsonb(NEW);
  o jsonb := CASE WHEN TG_OP = 'UPDATE' THEN to_jsonb(OLD) ELSE '{}'::jsonb END;
  k text;
BEGIN
  FOR k IN SELECT jsonb_object_keys(n) LOOP
    CONTINUE WHEN k = ANY(ARRAY['id','lead_id','step','completed_at','catalog_version_id']);
    IF (n->>k) IS DISTINCT FROM (o->>k) THEN
      INSERT INTO public.lead_assessment_audit (lead_id, step, field, old_value, new_value, reason, changed_by)
      VALUES (NEW.lead_id, NEW.step, 'step:' || k, o->>k, n->>k, n->>'reason', auth.uid());
    END IF;
  END LOOP;
  RETURN NEW;
END;
$$;
CREATE TRIGGER lead_assessment_answers_audit AFTER INSERT OR UPDATE ON public.lead_assessment_answers FOR EACH ROW EXECUTE FUNCTION public.trg_lead_assessment_audit();
CREATE TRIGGER lead_assessment_steps_audit AFTER INSERT OR UPDATE ON public.lead_assessment_steps FOR EACH ROW EXECUTE FUNCTION public.trg_lead_assessment_steps_audit();

DO $$
DECLARE
  v uuid := gen_random_uuid();
  t5 text := 'klarer, konkreter und messbarer Beleg';
  t3 text := 'teilweise vorhanden oder noch nicht vollständig belegt';
  t0 text := 'kein Beleg oder negatives Signal';
  r record;
  i int;
BEGIN
  INSERT INTO public.assessment_catalog_versions (id, label, is_active, notes) VALUES (v, '2026-1', true, 'Startversion');
  FOR i IN 1..5 LOOP
    INSERT INTO public.assessment_thresholds (version_id, step) VALUES (v, i);
  END LOOP;

  i := 0;
  FOR r IN SELECT * FROM (VALUES
    ('Beruflich','D2D, Aussendienst, Promotion, Fundraising, Kaltakquise, Gastro oder Service, Detailhandel, Handwerk mit Kundenkontakt, Selbstständigkeit oder KPI-Rolle', true),
    ('Leistung','Messbare Ziele, Beförderung, Auszeichnung, Verantwortung, eigenes Projekt oder übertroffene Vorgaben', true),
    ('Sportlich','Freiwillig bekannte, tätigkeitsbezogene Hinweise zu Wettkampf, Ausdauer, Team, Captain oder Trainerrolle', false),
    ('Sozial oder privat','Freiwillig bekannte Verantwortung in Verein, Event, Ehrenamt, Nebenprojekt oder Community', false),
    ('Verhalten','Eigeninitiative, Durchhaltevermögen, Zuverlässigkeit, Lernbereitschaft und gepflegte Kommunikation', false),
    ('Karriere','Bewusste Entwicklung, Weiterbildung, mehr Verantwortung, Verkauf, Führung oder Unternehmertum', false)
  ) AS x(a,q,req) LOOP
    i := i + 1;
    INSERT INTO public.assessment_questions (version_id, step, sort_order, area, question, answer_type, text_5, text_3, text_0, is_required)
    VALUES (v, 1, i, r.a, r.q, 'score', t5, t3, t0, r.req);
  END LOOP;

  i := 0;
  FOR r IN SELECT * FROM (VALUES
    ('Motivation','Warum möchte sich der Kandidat beruflich verändern?', false),
    ('Interesse','Was interessiert ihn an Finanzberatung und an der SSM?', false),
    ('Ziele','Welche beruflichen Ziele verfolgt er?', false),
    ('Leistungsbereitschaft','Ist er bereit, leistungs- und zielorientiert zu arbeiten?', false),
    ('Eigeninitiative','Kann er Eigeninitiative mit einem konkreten Beispiel belegen?', false),
    ('Leistungsnachweis','Kann er einen messbaren Leistungsnachweis nennen?', false),
    ('Resilienz','Wie geht er mit Ablehnung und Rückschlägen um?', false),
    ('Lernbereitschaft','Ist er lernbereit und offen für Feedback?', false),
    ('Rahmen','Passen Region, Verfügbarkeit, Pensum und Mobilität?', false),
    ('Kommunikation','Wirkt seine Kommunikation klar, verbindlich und kundenorientiert?', false),
    ('Warnsignale','Gibt es Widersprüche oder relevante Warnsignale?', true)
  ) AS x(a,q,warn) LOOP
    i := i + 1;
    INSERT INTO public.assessment_questions (version_id, step, sort_order, area, question, answer_type, text_5, text_3, text_0, is_required, is_warning)
    VALUES (v, 2, i, r.a, r.q, 'score', t5, t3, t0, true, r.warn);
  END LOOP;

  i := 0;
  FOR r IN SELECT * FROM (VALUES
    ('Eigenverantwortung','Wann hast DU ohne Aufforderung gehandelt und welches Resultat erzielt?'),
    ('Leistungsmotivation','Welches anspruchsvolle Ziel hast DU verfolgt und wie wurde es gemessen?'),
    ('Durchhaltevermögen','Wie hast DU nach einer Niederlage weitergemacht?'),
    ('Integrität','Welchen eigenen Fehler hast DU gemacht und was hast DU verändert?'),
    ('Lernbereitschaft','Wie reagierst DU auf direktes Feedback?'),
    ('Umsetzung','Kann ein Feedbackpunkt im Gespräch sichtbar umgesetzt werden?'),
    ('Kommunikation','Kann die Person Vertrauen, Interesse und Klarheit aufbauen?'),
    ('Verkaufsfähigkeit','Kann die Person zuhören, Fragen stellen und Bedarf erkennen?'),
    ('Zielorientierung','Sind persönliche und berufliche Ziele konkret?'),
    ('SSM Passung','Passen Erwartungen, Aufgabe und Karriereweg zusammen?')
  ) AS x(a,q) LOOP
    i := i + 1;
    INSERT INTO public.assessment_questions (version_id, step, sort_order, area, question, answer_type, text_5, text_3, text_0, is_required)
    VALUES (v, 3, i, r.a, r.q, 'score', t5, t3, t0, true);
  END LOOP;

  i := 0;
  FOR r IN SELECT * FROM unnest(ARRAY['Aufgaben und Verantwortlichkeiten','Arbeits- und Vergütungsmodell','Leistungs- und Aktivitätserwartungen','Ausbildung und Zertifikate','CRM und Reportingpflicht','Leadaufbau und Terminaktivität','Karriereplan und Voraussetzungen für nächste Stufen','Eigenverantwortung für die Entwicklung','Begleitung durch Agenturleiter oder Mentor','Einstiegs- und Probephase','Konsequenzen bei fehlender Leistung oder Verbindlichkeit']) AS q LOOP
    i := i + 1;
    INSERT INTO public.assessment_questions (version_id, step, sort_order, area, question, answer_type, is_required)
    VALUES (v, 4, i, 'Bedingungen', r.q, 'condition', true);
  END LOOP;

  i := 0;
  FOR r IN SELECT * FROM unnest(ARRAY['Vertrag vollständig besprochen','Vergütungsmodell verstanden','Startdatum bestätigt','Agentur und Führungsperson bestätigt','Pensum und Verfügbarkeit bestätigt','Ausbildungsplan besprochen','erster Onboardingtermin vereinbart','notwendige Dokumente vollständig','offene Fragen beantwortet','Vertrag unterschrieben','Datenschutz und Einwilligungen bestätigt']) AS q LOOP
    i := i + 1;
    INSERT INTO public.assessment_questions (version_id, step, sort_order, area, question, answer_type, is_required)
    VALUES (v, 5, i, 'Kontrollpunkte', r.q, 'checkpoint', true);
  END LOOP;
END $$;

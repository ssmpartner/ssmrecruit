import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { ASSESSMENT_GATES_KEY, computeGateState, isGateActive, latestGrade, type GateStepRow } from '@/lib/assessment/gates';
import { answerPoints, type AnswerValue } from '@/lib/assessment/grade';

const db = supabase as any;

export interface AssessmentVersion { id: string; label: string; is_active: boolean; created_at: string; notes: string | null }
export interface AssessmentQuestion {
  id: string; version_id: string; step: number; sort_order: number; area: string | null; question: string;
  answer_type: 'score' | 'condition' | 'checkpoint'; text_5: string | null; text_3: string | null; text_0: string | null;
  is_required: boolean; is_warning: boolean; active: boolean;
}
export interface AssessmentThreshold {
  id: string; version_id: string; step: number; a_min_percent: number; c_below_percent: number;
  c_required_zero_count: number; a_requires_no_warning: boolean;
}

export function useAssessmentVersions() {
  return useQuery({
    queryKey: ['assessment', 'versions'],
    queryFn: async () => {
      const { data, error } = await db.from('assessment_catalog_versions').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      return (data ?? []) as AssessmentVersion[];
    },
  });
}

/** Loads questions + thresholds for a version (defaults to the active one). */
export function useAssessmentCatalog(versionId?: string | null) {
  return useQuery({
    queryKey: ['assessment', 'catalog', versionId ?? 'active'],
    queryFn: async () => {
      let vid = versionId;
      let version: AssessmentVersion | null = null;
      if (!vid) {
        const { data, error } = await db.from('assessment_catalog_versions').select('*').eq('is_active', true).maybeSingle();
        if (error) throw error;
        version = data; vid = data?.id;
      }
      if (!vid) return { version: null, questions: [] as AssessmentQuestion[], thresholds: [] as AssessmentThreshold[] };
      const [q, t] = await Promise.all([
        db.from('assessment_questions').select('*').eq('version_id', vid).order('step').order('sort_order'),
        db.from('assessment_thresholds').select('*').eq('version_id', vid).order('step'),
      ]);
      if (q.error) throw q.error;
      if (t.error) throw t.error;
      return { version, versionId: vid, questions: q.data as AssessmentQuestion[], thresholds: t.data as AssessmentThreshold[] };
    },
  });
}

export function useLeadAssessment(leadId?: string | null) {
  return useQuery({
    queryKey: ['assessment', 'lead', leadId],
    enabled: !!leadId,
    queryFn: async () => {
      const [a, s, t] = await Promise.all([
        db.from('lead_assessment_answers').select('*').eq('lead_id', leadId),
        db.from('lead_assessment_steps').select('*').eq('lead_id', leadId).order('step'),
        db.from('lead_assessment_tasks').select('*').eq('lead_id', leadId).order('created_at'),
      ]);
      if (a.error) throw a.error;
      if (s.error) throw s.error;
      if (t.error) throw t.error;
      return { answers: a.data ?? [], steps: s.data ?? [], tasks: t.data ?? [] };
    },
  });
}

export function useSaveAssessmentAnswer(leadId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: { question: AssessmentQuestion; answer: AnswerValue; remark?: string | null }) => {
      const { data: u } = await supabase.auth.getUser();
      const { error } = await db.from('lead_assessment_answers').upsert({
        lead_id: leadId,
        step: input.question.step,
        question_id: input.question.id,
        question_text_snapshot: input.question.question,
        catalog_version_id: input.question.version_id,
        answer: input.answer,
        points: answerPoints(input.answer),
        remark: input.remark ?? null,
        is_required_snapshot: input.question.is_required,
        is_warning_snapshot: input.question.is_warning,
        answered_by: u.user?.id ?? null,
        answered_at: new Date().toISOString(),
      }, { onConflict: 'lead_id,question_id' });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['assessment', 'lead', leadId] }),
  });
}

// ---------- Phase 2: Gates ----------

export function useGatesSetting() {
  return useQuery({
    queryKey: ['assessment', 'gates-setting'],
    queryFn: async () => {
      const { data, error } = await db.from('app_settings').select('value').eq('key', ASSESSMENT_GATES_KEY).maybeSingle();
      if (error) throw error;
      return { fromDate: (data?.value?.from_date as string | null) ?? null };
    },
  });
}

export function useSaveGatesSetting() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (fromDate: string | null) => {
      const { error } = await db.from('app_settings').upsert({ key: ASSESSMENT_GATES_KEY, value: { from_date: fromDate }, updated_at: new Date().toISOString() }, { onConflict: 'key' });
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['assessment', 'gates-setting'] }),
  });
}

/** Kombiniert Stichtag + Step-Entscheide eines Leads zu einem Gate-Zustand. */
export function useLeadGates(lead: { id: string; createdAt: string } | null | undefined, isSuperadmin: boolean) {
  const setting = useGatesSetting();
  const la = useLeadAssessment(lead?.id);
  const rows = (la.data?.steps ?? []) as GateStepRow[];
  const active = isGateActive(lead?.createdAt, setting.data?.fromDate);
  return {
    ...computeGateState(rows, active, isSuperadmin),
    grade: latestGrade(rows),
    steps: la.data?.steps ?? [],
    loading: setting.isLoading || la.isLoading,
  };
}

/** Alle Step-Entscheide (für Leads-Liste). RLS liefert nur Leads, die der Benutzer sieht. */
export function useAllAssessmentSteps() {
  return useQuery({
    queryKey: ['assessment', 'all-steps'],
    staleTime: 60_000,
    queryFn: async () => {
      const out: any[] = [];
      for (let from = 0; ; from += 1000) {
        const { data, error } = await db.from('lead_assessment_steps').select('lead_id, step, decision, final_grade, score, max_score, completed_at').range(from, from + 999);
        if (error) throw error;
        out.push(...(data ?? []));
        if (!data || data.length < 1000) break;
      }
      const map = new Map<string, GateStepRow[]>();
      for (const r of out) { const arr = map.get(r.lead_id) ?? []; arr.push(r); map.set(r.lead_id, arr); }
      return map;
    },
  });
}

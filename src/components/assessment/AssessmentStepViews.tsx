import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Brain, ArrowRight, OctagonX, CheckCircle2, Info } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import type { AssessmentQuestion } from '@/hooks/useAssessment';
import type { AnswerValue, StepResult } from '@/lib/assessment/grade';

type Ans = { question_id: string; answer: string; remark?: string | null };

function RemarkField({ value, required, readOnly, onSave }: { value: string; required: boolean; readOnly: boolean; onSave: (v: string) => void }) {
  const [t, setT] = useState(value);
  useEffect(() => setT(value), [value]);
  return (
    <Textarea rows={2} value={t} readOnly={readOnly} onChange={e => setT(e.target.value)} onBlur={() => t !== value && onSave(t)}
      placeholder={required ? 'Begründung / Massnahme (Pflicht)' : 'Bemerkung (optional)'}
      className={cn('text-xs min-h-[48px]', required && !t.trim() && 'border-destructive focus-visible:ring-destructive')} />
  );
}

function Segment({ options, value, readOnly, onChange }: { options: { v: AnswerValue; label: string; on: string }[]; value: string | null; readOnly: boolean; onChange: (v: AnswerValue) => void }) {
  return (
    <div className="inline-flex rounded-md border overflow-hidden shrink-0">
      {options.map(o => (
        <button key={o.v} type="button" disabled={readOnly} onClick={() => onChange(o.v)}
          className={cn('px-3 py-1.5 text-xs font-semibold border-r last:border-r-0 transition-colors disabled:cursor-not-allowed', value === o.v ? o.on : 'bg-background hover:bg-muted')}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Ergebnis für Step 4: alle V → A, F (mit Massnahme) → B, N → C. */
export function conditionGrade(result: StepResult, answers: Ans[]): 'A' | 'B' | 'C' | null {
  if (result.openCount > 0) return null;
  if (answers.some(a => a.answer === 'N')) return 'C';
  if (answers.some(a => a.answer === 'F')) return 'B';
  return 'A';
}

export function Step4View({ leadId, questions, answers, readOnly, versionLabel, result, onAnswer, onRemark, onComplete, onOpenInsights }: {
  leadId: string; questions: AssessmentQuestion[]; answers: Ans[]; readOnly: boolean; versionLabel: string; result: StepResult;
  onAnswer: (q: AssessmentQuestion, v: AnswerValue) => void; onRemark: (q: AssessmentQuestion, r: string) => void;
  onComplete: () => void; onOpenInsights: () => void;
}) {
  const ins = useQuery({
    queryKey: ['assessment', 'insights-status', leadId],
    queryFn: async () => {
      const [r, a] = await Promise.all([
        supabase.from('insights_requests').select('status, completed_at').eq('lead_id', leadId).order('created_at', { ascending: false }).limit(1),
        supabase.from('assessment_results').select('id, completed_at').eq('lead_id', leadId).order('completed_at', { ascending: false }).limit(1),
      ]);
      return { completed: r.data?.[0]?.status === 'completed' || !!a.data?.length, at: (a.data?.[0]?.completed_at ?? r.data?.[0]?.completed_at) as string | null };
    },
  });
  const count = (v: string) => answers.filter(a => a.answer === v).length;
  const hasN = count('N') > 0;
  const fMissing = answers.some(a => a.answer === 'F' && !a.remark?.trim());
  const canComplete = !readOnly && result.openCount === 0 && !fMissing;
  const opts = [
    { v: 'V' as AnswerValue, label: 'V', on: 'bg-emerald-500 text-white' },
    { v: 'F' as AnswerValue, label: 'F', on: 'bg-amber-400 text-amber-950' },
    { v: 'N' as AnswerValue, label: 'N', on: 'bg-red-500 text-white' },
  ];
  return (
    <div className="space-y-3">
      <button onClick={onOpenInsights} className="w-full flex items-center gap-3 rounded-lg border bg-card p-3 text-left hover:bg-muted/40 transition-colors">
        <Brain className="h-5 w-5 text-primary shrink-0" />
        <div className="flex-1">
          <p className="text-sm font-medium">{ins.data?.completed ? `Insights abgeschlossen${ins.data.at ? ` am ${new Date(ins.data.at).toLocaleDateString('de-CH')}` : ''}` : 'Insights ausstehend'}</p>
          <p className="text-[11px] text-muted-foreground">Insights darf nie allein über Einstellung oder Ablehnung entscheiden.</p>
        </div>
        <ArrowRight className="h-4 w-4 text-muted-foreground" />
      </button>
      {hasN && (
        <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-3 text-sm font-semibold text-destructive flex items-center gap-2">
          <OctagonX className="h-4 w-4" /> Einstellungsgespräch gesperrt
        </div>
      )}
      <div className="divide-y rounded-lg border bg-card">
        {questions.map(q => {
          const a = answers.find(x => x.question_id === q.id);
          return (
            <div key={q.id} className="p-3 space-y-2">
              <div className="flex items-center gap-3">
                <p className="text-sm flex-1">{q.question}</p>
                <Segment options={opts} value={a?.answer ?? null} readOnly={readOnly} onChange={v => onAnswer(q, v)} />
              </div>
              {a?.answer === 'F' && <RemarkField value={a.remark ?? ''} required readOnly={readOnly} onSave={r => onRemark(q, r)} />}
            </div>
          );
        })}
      </div>
      <div className="sticky bottom-0 -mx-5 -mb-5 border-t bg-card/95 backdrop-blur px-5 py-3 flex flex-wrap items-center gap-3 text-xs">
        <span>Bedingungen Version {versionLabel} · <strong>{count('V')} V</strong>, <strong>{count('F')} F</strong>, <strong>{count('N')} N</strong></span>
        {result.openCount > 0 && <span className="text-muted-foreground">{result.openCount} offen</span>}
        <div className="ml-auto">
          {readOnly ? <span className="text-muted-foreground">Abgeschlossen</span> : (
            <Button size="sm" disabled={!canComplete} variant={hasN ? 'destructive' : 'default'} onClick={onComplete}>
              {hasN ? 'Als C stoppen' : 'Step abschliessen'}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

export const CANDIDATE_CONFIRMATION = 'Ich habe alle Bedingungen, Erwartungen und Vertragsinhalte verstanden. Meine Fragen wurden beantwortet und ich bin mit den vereinbarten Bedingungen einverstanden.';

export function Step5View({ questions, answers, readOnly, done, onAnswer, onFinish }: {
  questions: AssessmentQuestion[]; answers: Ans[]; readOnly: boolean; done: boolean;
  onAnswer: (q: AssessmentQuestion, v: AnswerValue) => void; onFinish: () => void;
}) {
  const [confirmed, setConfirmed] = useState(false);
  const ok = answers.filter(a => a.answer === 'confirmed' && questions.some(q => q.id === a.question_id)).length;
  const total = questions.length;
  const opts = [
    { v: 'confirmed' as AnswerValue, label: 'Bestätigt', on: 'bg-emerald-500 text-white' },
    { v: 'pending' as AnswerValue, label: 'noch offen', on: 'bg-amber-400 text-amber-950' },
    { v: 'failed' as AnswerValue, label: 'nicht erfüllt', on: 'bg-red-500 text-white' },
  ];
  return (
    <div className="grid grid-cols-1 xl:grid-cols-[1fr_280px] gap-4">
      <div className="space-y-3">
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs"><span className="font-medium">{ok} von {total} bestätigt</span></div>
          <Progress value={total ? (ok / total) * 100 : 0} className="h-2" />
        </div>
        <div className="divide-y rounded-lg border bg-card">
          {questions.map(q => (
            <div key={q.id} className="p-3 flex items-center gap-3">
              <p className="text-sm flex-1">{q.question}</p>
              <Segment options={opts} value={answers.find(a => a.question_id === q.id)?.answer ?? null} readOnly={readOnly} onChange={v => onAnswer(q, v)} />
            </div>
          ))}
        </div>
        <label className="flex items-start gap-2.5 rounded-lg border bg-muted/30 p-3 text-sm cursor-pointer">
          <Checkbox checked={confirmed || done} disabled={readOnly || done} onCheckedChange={v => setConfirmed(!!v)} className="mt-0.5" />
          <span><strong>Abschlussbestätigung Kandidat:</strong> «{CANDIDATE_CONFIRMATION}»</span>
        </label>
        <div className="flex justify-end">
          {done ? <span className="inline-flex items-center gap-1.5 text-sm text-emerald-700"><CheckCircle2 className="h-4 w-4" /> Vertrag abgeschlossen</span> : (
            <Button disabled={readOnly || ok !== total || total === 0 || !confirmed} onClick={onFinish}>Einstellung abschliessen</Button>
          )}
        </div>
      </div>
      <aside className="rounded-lg border bg-card p-3 space-y-2 h-fit">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Nach Unterschrift automatisch</p>
        <ul className="space-y-1.5 text-sm">
          {['Status «Eingestellt»', 'Startdatum speichern', 'Agenturleiter und Mentor zuweisen', 'Onboarding starten', 'Aufgaben für den ersten Arbeitstag'].map(t => (
            <li key={t} className="flex items-center gap-2"><CheckCircle2 className="h-3.5 w-3.5 text-muted-foreground" />{t}</li>
          ))}
        </ul>
        <p className="text-[11px] text-muted-foreground flex gap-1.5 pt-1"><Info className="h-3.5 w-3.5 shrink-0 mt-0.5" />Die Einstellung läuft über den bestehenden HR-Ablauf; Controlling-, GL- und HR-Freigaben bleiben unverändert.</p>
      </aside>
    </div>
  );
}

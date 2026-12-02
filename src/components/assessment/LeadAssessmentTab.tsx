import { useEffect, useMemo, useState } from 'react';
import { Loader2, Lock, Info, ShieldCheck, AlertTriangle, CalendarPlus } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';
import { useAssessmentCatalog, useLeadAssessment, useSaveAssessmentAnswer, useGatesSetting, type AssessmentQuestion } from '@/hooks/useAssessment';
import { computeStepResult, DEFAULT_THRESHOLDS, type AnswerValue, type Grade } from '@/lib/assessment/grade';
import { STEP_LABELS, defaultStep, isGateActive, type GateStepRow } from '@/lib/assessment/gates';
import AssessmentDecisionDialog, { gradeCls } from './AssessmentDecisionDialog';
import StatusWizardDialog from '../StatusWizardDialog';
import { Step4View, Step5View, conditionGrade, CANDIDATE_CONFIRMATION } from './AssessmentStepViews';
import { useAssessmentVersions } from '@/hooks/useAssessment';
import { useQueryClient } from '@tanstack/react-query';
import { useLeads } from '@/context/useLeads';

interface Props {
  lead: { id: string; name: string; status: string; createdAt: string; agencyId?: string; employeeId?: string };
  onNavigateToTab?: (tab: string) => void;
}

const SCORE_BTNS: { v: AnswerValue; label: string; on: string }[] = [
  { v: '5', label: '5', on: 'bg-emerald-500 text-white border-emerald-600' },
  { v: '3', label: '3', on: 'bg-amber-400 text-amber-950 border-amber-500' },
  { v: '0', label: '0', on: 'bg-red-500 text-white border-red-600' },
  { v: 'open', label: 'offen', on: 'bg-muted-foreground/70 text-background border-muted-foreground' },
];

function QuestionTile({ q, answer, remark, readOnly, onAnswer, onRemark }: {
  q: AssessmentQuestion; answer: AnswerValue | null; remark: string; readOnly: boolean;
  onAnswer: (v: AnswerValue) => void; onRemark: (r: string) => void;
}) {
  const [text, setText] = useState(remark);
  useEffect(() => setText(remark), [remark]);
  const needsRemark = answer === '0';
  const showRemark = needsRemark || !!remark || (answer && answer !== 'open');
  const missing = needsRemark && !text.trim();
  const tip = (v: AnswerValue) => (v === '5' ? q.text_5 : v === '3' ? q.text_3 : v === '0' ? q.text_0 : 'Noch nicht beurteilt');
  return (
    <div className={cn('rounded-lg border bg-card p-3 flex flex-col gap-2', missing && 'border-destructive')}>
      <div className="flex items-start justify-between gap-2">
        {q.area && <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{q.area}</p>}
        <div className="flex gap-1 shrink-0 ml-auto">
          {q.is_required && <Badge variant="secondary" className="text-[10px] px-1.5 py-0">Pflicht</Badge>}
          {q.is_warning && <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-destructive/50 text-destructive">Warnsignal</Badge>}
        </div>
      </div>
      <p className="text-sm leading-snug flex-1">{q.question}</p>
      <div className="flex gap-1.5">
        {SCORE_BTNS.map(b => (
          <Tooltip key={b.v}>
            <TooltipTrigger asChild>
              <button type="button" disabled={readOnly} onClick={() => onAnswer(b.v)}
                className={cn('flex-1 rounded-md border px-2 py-1.5 text-xs font-semibold transition-colors disabled:cursor-not-allowed',
                  answer === b.v ? b.on : 'bg-background hover:bg-muted', readOnly && answer !== b.v && 'opacity-50')}>
                {b.label}
              </button>
            </TooltipTrigger>
            <TooltipContent className="max-w-xs text-xs">{tip(b.v) || '–'}</TooltipContent>
          </Tooltip>
        ))}
      </div>
      {showRemark && (
        <Textarea rows={2} value={text} readOnly={readOnly} placeholder={needsRemark ? 'Bemerkung (Pflicht)' : 'Bemerkung (optional)'}
          onChange={e => setText(e.target.value)} onBlur={() => text !== remark && onRemark(text)}
          className={cn('text-xs min-h-[52px]', missing && 'border-destructive focus-visible:ring-destructive')} />
      )}
    </div>
  );
}

export default function LeadAssessmentTab({ lead, onNavigateToTab }: Props) {
  const { isSuperadmin, user } = useAuth();
  const { addActivity } = useLeads();
  const qc = useQueryClient();
  const versions = useAssessmentVersions();
  const la = useLeadAssessment(lead.id);
  const setting = useGatesSetting();
  const rows = (la.data?.steps ?? []) as (GateStepRow & Record<string, any>)[];
  const stepRow = (s: number) => rows.find(r => r.step === s);
  // Laufende Bewertung behält ihre Katalogversion
  const versionId = (la.data?.answers?.[0]?.catalog_version_id as string | undefined) ?? (rows[0]?.catalog_version_id as string | undefined) ?? null;
  const catalog = useAssessmentCatalog(versionId);
  const save = useSaveAssessmentAnswer(lead.id);
  const [step, setStep] = useState<number | null>(null);
  const [decisionOpen, setDecisionOpen] = useState(false);
  const [contactWizard, setContactWizard] = useState(false);
  const [offerAppointment, setOfferAppointment] = useState(false);

  useEffect(() => { setStep(null); setOfferAppointment(false); }, [lead.id]);
  const current = step ?? (la.data ? defaultStep(lead.status, rows) : 1);
  const gateActive = isGateActive(lead.createdAt, setting.data?.fromDate);

  const questions = useMemo(() => (catalog.data?.questions ?? []).filter(q => q.step === current && q.active), [catalog.data, current]);
  const threshold = catalog.data?.thresholds?.find(t => t.step === current) ?? DEFAULT_THRESHOLDS;
  const answers = useMemo(() => (la.data?.answers ?? []).filter((a: any) => a.step === current), [la.data, current]);
  const rawResult = computeStepResult(questions, answers as any, threshold);
  const result = current === 4 ? { ...rawResult, grade: conditionGrade(rawResult, answers as any) } : rawResult;
  const row = stepRow(current);
  const readOnly = !!row?.decision && !isSuperadmin;

  if (la.isLoading || catalog.isLoading) return <div className="flex justify-center py-10"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>;

  const onAnswer = (q: AssessmentQuestion, v: AnswerValue) => {
    const prev = answers.find((a: any) => a.question_id === q.id);
    save.mutate({ question: q, answer: v, remark: prev?.remark ?? null }, { onError: () => toast.error('Antwort konnte nicht gespeichert werden') });
  };
  const onRemark = (q: AssessmentQuestion, r: string) => {
    const prev = answers.find((a: any) => a.question_id === q.id);
    save.mutate({ question: q, answer: (prev?.answer ?? 'open') as AnswerValue, remark: r.trim() || null }, { onError: () => toast.error('Bemerkung konnte nicht gespeichert werden') });
  };

  return (
    <div className="space-y-4 pb-2">
      {/* Step-Pills */}
      <div className="flex flex-wrap gap-2">
        {[1, 2, 3, 4, 5].map(s => {
          const r = stepRow(s);
          const g = (r?.final_grade ?? null) as Grade | null;
          return (
            <button key={s} onClick={() => { setStep(s); setOfferAppointment(false); }}
              className={cn('inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors',
                current === s ? 'border-primary bg-primary/10 text-primary' : 'bg-background hover:bg-muted')}>
              <span className="font-bold">{s}</span> {STEP_LABELS[s]}
              {r?.decision && g && <span className={cn('rounded-full border px-1.5 text-[10px] font-bold', gradeCls[g])}>{g}</span>}
              {r?.decision && !isSuperadmin && <Lock className="h-3 w-3 opacity-60" />}
            </button>
          );
        })}
      </div>

      {!gateActive && (
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground"><Info className="h-3.5 w-3.5" /> Gates für diesen Lead nicht aktiv – die Bewertung wird gespeichert, sperrt aber nichts.</p>
      )}

      {current === 4 ? (
        <Step4View leadId={lead.id} questions={questions} answers={answers as any} readOnly={readOnly} result={result}
          versionLabel={versions.data?.find(v => v.id === catalog.data?.versionId)?.label ?? '–'}
          onAnswer={onAnswer} onRemark={onRemark} onComplete={() => setDecisionOpen(true)} onOpenInsights={() => onNavigateToTab?.('insights')} />
      ) : current === 5 ? (
        <Step5View questions={questions} answers={answers as any} readOnly={readOnly} done={row?.decision === 'released'}
          onAnswer={onAnswer} onFinish={async () => {
            const { error } = await (supabase as any).from('lead_assessment_steps').upsert({
              lead_id: lead.id, step: 5, score: rawResult.score, max_score: rawResult.maxScore,
              required_met: rawResult.requiredMet, required_total: rawResult.requiredTotal,
              system_grade: 'A', final_grade: 'A', decision: 'released', reason: `Abschlussbestätigung Kandidat: ${CANDIDATE_CONFIRMATION}`,
              completed_by: user?.id ?? null, completed_at: new Date().toISOString(), catalog_version_id: catalog.data?.versionId ?? null,
            }, { onConflict: 'lead_id,step' });
            if (error) { toast.error('Speichern fehlgeschlagen', { description: error.message }); return; }
            addActivity(lead.id, 'note', 'Bewertung Vertrag abgeschlossen: alle Kontrollpunkte bestätigt, Abschlussbestätigung Kandidat erteilt');
            qc.invalidateQueries({ queryKey: ['assessment', 'lead', lead.id] });
            toast.success('Vertrag abgeschlossen', { description: 'Einstellung jetzt im bestehenden HR-Ablauf bestätigen.' });
            onNavigateToTab?.('info');
          }} />
      ) : (
        <>
          {row?.decision && (
            <div className="rounded-lg border bg-muted/40 p-3 text-xs flex flex-wrap items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-primary" />
              Abgeschlossen{row.completed_at ? ` am ${new Date(row.completed_at).toLocaleDateString('de-CH')}` : ''} ·
              Entscheid: <strong>{({ released: 'Freigegeben', released_with_reason: 'Mit Begründung freigegeben', stopped: 'Gestoppt', override: 'Übersteuert' } as any)[row.decision]}</strong>
              {row.reason && <span className="text-muted-foreground">· {row.reason}</span>}
              {isSuperadmin && <span className="text-muted-foreground">(Superadmin kann weiterhin bearbeiten)</span>}
            </div>
          )}
          {questions.length === 0 ? (
            <p className="text-sm text-muted-foreground">Für diesen Step sind keine aktiven Fragen hinterlegt.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-3">
              {questions.map(q => {
                const a = answers.find((x: any) => x.question_id === q.id);
                return <QuestionTile key={q.id} q={q} answer={(a?.answer ?? null) as AnswerValue | null} remark={a?.remark ?? ''} readOnly={readOnly}
                  onAnswer={v => onAnswer(q, v)} onRemark={r => onRemark(q, r)} />;
              })}
            </div>
          )}
          {current === 1 && (
            <p className="text-[11px] text-muted-foreground">Nicht bewerten: Alter, Geschlecht, Herkunft, Name oder Foto, Familienstand, Gesundheit, Religion, Politik oder private Lebensplanung.</p>
          )}

          {offerAppointment && current === 2 && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 flex items-center justify-between gap-3">
              <p className="text-sm text-emerald-800">Telefongespräch freigegeben. Jetzt Kennenlerngespräch 1 terminieren?</p>
              <Button size="sm" onClick={() => setContactWizard(true)}><CalendarPlus className="h-4 w-4 mr-1.5" />Kontaktiert & terminieren</Button>
            </div>
          )}

          {/* Sticky Ergebnis-Fusszeile */}
          <div className="sticky bottom-0 -mx-5 -mb-5 border-t bg-card/95 backdrop-blur px-5 py-3 flex flex-wrap items-center gap-3 text-xs">
            <span className={cn('rounded-md border px-2.5 py-1 text-sm font-bold', result.grade ? gradeCls[result.grade] : 'bg-muted text-muted-foreground')}>{result.grade ?? 'offen'}</span>
            <span>Score <strong>{result.score}</strong> von {result.maxScore}</span>
            <span>Pflichtkriterien <strong>{result.requiredMet}</strong> von {result.requiredTotal}</span>
            {result.warnings.length > 0 && <span className="inline-flex items-center gap-1 text-destructive"><AlertTriangle className="h-3.5 w-3.5" />{result.warnings.length} Warnsignal{result.warnings.length > 1 ? 'e' : ''}</span>}
            <span className="text-muted-foreground">{result.openCount} offen</span>
            {save.isPending && <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />}
            <div className="ml-auto">
              {readOnly ? <Badge variant="secondary">Abgeschlossen</Badge> : (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span tabIndex={0}>
                      <Button size="sm" disabled={result.locked || !result.grade} onClick={() => setDecisionOpen(true)}>
                        {row?.decision ? 'Entscheid ändern' : 'Step abschliessen'}
                      </Button>
                    </span>
                  </TooltipTrigger>
                  {result.locked && (
                    <TooltipContent className="max-w-sm text-xs">
                      <ul className="list-disc pl-4 space-y-0.5">{result.blockers.slice(0, 8).map(b => <li key={b}>{b}</li>)}</ul>
                    </TooltipContent>
                  )}
                </Tooltip>
              )}
            </div>
          </div>
        </>
      )}

      {decisionOpen && (
        <AssessmentDecisionDialog open={decisionOpen} onOpenChange={setDecisionOpen} lead={lead} step={current} result={result}
          catalogVersionId={catalog.data?.versionId ?? null} questions={questions} answers={answers as any}
          onDone={async ({ finalGrade }) => {
            if (finalGrade === 'C') return;
            if (current === 2 && ['new', 'callback', 'not_reached'].includes(lead.status)) setOfferAppointment(true);
            if (current === 3 && finalGrade === 'A') {
              const { data: existing } = await supabase.from('insights_requests').select('id').eq('lead_id', lead.id).limit(1);
              if (!existing?.length) {
                const { error } = await supabase.from('insights_requests').insert({ lead_id: lead.id, sent_via: 'manual' });
                if (!error) toast.success('Insights-Fragebogen angestossen', { description: 'Der Link ist im Aktionspanel verfügbar.' });
              }
            }
          }} />
      )}
      <StatusWizardDialog open={contactWizard} onOpenChange={(o) => { setContactWizard(o); if (!o) setOfferAppointment(false); }} wizardType="contacted" leadId={lead.id} leadName={lead.name} />
    </div>
  );
}

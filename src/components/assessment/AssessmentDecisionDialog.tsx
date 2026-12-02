import { useState } from 'react';
import { format } from 'date-fns';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, ShieldAlert, CheckCircle2, OctagonX } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';
import { useLeads } from '@/context/useLeads';
import type { StepResult, Grade } from '@/lib/assessment/grade';
import { STEP_LABELS } from '@/lib/assessment/gates';
import type { AssessmentQuestion } from '@/hooks/useAssessment';

const db = supabase as any;
export const gradeCls: Record<Grade, string> = {
  A: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  B: 'bg-amber-100 text-amber-800 border-amber-300',
  C: 'bg-red-100 text-red-800 border-red-300',
};

interface Props {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  lead: { id: string; name: string; status?: string; agencyId?: string; employeeId?: string };
  step: number;
  result: StepResult;
  catalogVersionId: string | null;
  questions: AssessmentQuestion[];
  answers: { question_id: string; answer: string }[];
  onDone: (decision: { finalGrade: Grade; decision: string }) => void;
}

/** Stoppt den Prozess: bestehender Status «Abgelehnt», künftige Termine werden abgesagt (nicht gelöscht). */
export async function stopLeadProcess(leadId: string, reason: string, updateLead: (id: string, u: any) => void, addActivity: (id: string, t: any, d: string) => void) {
  updateLead(leadId, { status: 'rejected' });
  const today = format(new Date(), 'yyyy-MM-dd');
  await db.from('appointments').update({ status: 'cancelled', cancelled_at: new Date().toISOString(), cancel_reason: 'Prozess gestoppt (C)' })
    .eq('lead_id', leadId).gte('date', today).neq('status', 'cancelled');
  addActivity(leadId, 'status_change', `Prozess gestoppt (C): ${reason}`);
}

export default function AssessmentDecisionDialog({ open, onOpenChange, lead, step, result, catalogVersionId, questions, answers, onDone }: Props) {
  const { isSuperadmin, user } = useAuth();
  const { updateLead, addActivity, employees } = useLeads();
  const qc = useQueryClient();
  const sys = result.grade;
  const [mode, setMode] = useState<'default' | 'stop' | 'override'>(sys === 'C' ? 'stop' : 'default');
  const [reason, setReason] = useState('');
  const [openPoint, setOpenPoint] = useState('');
  const [openPointFree, setOpenPointFree] = useState('');
  const [owner, setOwner] = useState('');
  const [due, setDue] = useState('');
  const [inStep, setInStep] = useState(String(Math.min(step + 1, 5)));
  const [overrideGrade, setOverrideGrade] = useState<Grade | ''>('');
  const [busy, setBusy] = useState(false);

  const weakQuestions = questions.filter(q => { const a = answers.find(x => x.question_id === q.id)?.answer; return a === '0' || a === '3' || a === 'F' || a === 'N'; });
  const ownerEmp = employees.find(e => e.id === owner);
  const openPointText = openPoint === '__free' ? openPointFree.trim() : (weakQuestions.find(q => q.id === openPoint)?.question ?? '');
  const bValid = reason.trim() && openPointText && ownerEmp?.userId && due && inStep;

  async function saveStep(decision: string, finalGrade: Grade, extra: Record<string, any> = {}) {
    const { error } = await db.from('lead_assessment_steps').upsert({
      lead_id: lead.id, step, score: result.score, max_score: result.maxScore,
      required_met: result.requiredMet, required_total: result.requiredTotal,
      system_grade: sys, final_grade: finalGrade, decision, reason: reason.trim() || null,
      completed_by: user?.id ?? null, completed_at: new Date().toISOString(), catalog_version_id: catalogVersionId,
      open_point: null, check_owner: null, check_due_date: null, check_in_step: null,
      ...extra,
    }, { onConflict: 'lead_id,step' });
    if (error) throw error;
  }

  async function run(fn: () => Promise<void>) {
    setBusy(true);
    try { await fn(); qc.invalidateQueries({ queryKey: ['assessment', 'lead', lead.id] }); onOpenChange(false); }
    catch (e: any) { toast.error('Speichern fehlgeschlagen', { description: e?.message }); }
    finally { setBusy(false); }
  }

  const release = () => run(async () => {
    await saveStep('released', 'A');
    addActivity(lead.id, 'note', `Bewertung ${STEP_LABELS[step]} abgeschlossen: A (Score ${result.score}/${result.maxScore})`);
    toast.success(`${STEP_LABELS[step]} freigegeben (A)`);
    onDone({ finalGrade: 'A', decision: 'released' });
  });

  const releaseB = () => run(async () => {
    const target = Number(inStep);
    await saveStep('released_with_reason', 'B', { open_point: openPointText, check_owner: ownerEmp!.userId, check_due_date: due, check_in_step: target });
    const title = `Prüfauftrag: ${openPointText}`.slice(0, 200);
    const t = await db.from('lead_assessment_tasks').insert({ lead_id: lead.id, from_step: step, target_step: target, title, owner: ownerEmp!.userId, due_date: due });
    if (t.error) throw t.error;
    await supabase.from('tasks').insert({
      title, description: `${lead.name} · Aus Bewertung ${STEP_LABELS[step]} (B). Prüfen in Step ${target} ${STEP_LABELS[target]}. Begründung: ${reason.trim()}`,
      lead_id: lead.id, assigned_to: ownerEmp!.id, agency_id: ownerEmp!.agencyId || lead.agencyId || '',
      priority: 'high', status: 'open', source: 'manual', due_date: due, created_by: user?.id ?? null,
    } as any);
    addActivity(lead.id, 'note', `Bewertung ${STEP_LABELS[step]}: B mit Begründung freigegeben – Prüfer ${ownerEmp!.name} bis ${due.split('-').reverse().join('.')}`);
    toast.success(`${STEP_LABELS[step]} mit Begründung freigegeben (B)`);
    onDone({ finalGrade: 'B', decision: 'released_with_reason' });
  });

  const stop = () => run(async () => {
    await saveStep('stopped', 'C', { status_before_stop: lead.status ?? null });
    await stopLeadProcess(lead.id, reason.trim(), updateLead, addActivity);
    toast.success('Prozess gestoppt (C)');
    onDone({ finalGrade: 'C', decision: 'stopped' });
  });

  const override = () => run(async () => {
    const g = overrideGrade as Grade;
    if (g === 'C') {
      await saveStep('stopped', 'C', { status_before_stop: lead.status ?? null });
      await stopLeadProcess(lead.id, `Übersteuert durch Superadmin: ${reason.trim()}`, updateLead, addActivity);
    } else {
      await saveStep('override', g);
      addActivity(lead.id, 'note', `Einstufung ${STEP_LABELS[step]} übersteuert: ${sys ?? 'offen'} → ${g}. Begründung: ${reason.trim()}`);
    }
    toast.success(`Einstufung übersteuert (${g})`);
    onDone({ finalGrade: g, decision: g === 'C' ? 'stopped' : 'override' });
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Step {step} · {STEP_LABELS[step]} abschliessen</DialogTitle>
          <DialogDescription>{lead.name}</DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-lg border p-2.5"><p className="text-[11px] text-muted-foreground">Score</p><p className="text-sm font-semibold">{result.score} von {result.maxScore} ({result.percent}%)</p></div>
          <div className="rounded-lg border p-2.5"><p className="text-[11px] text-muted-foreground">Pflichtkriterien</p><p className="text-sm font-semibold">{result.requiredMet} von {result.requiredTotal}</p></div>
          <div className={cn('rounded-lg border p-2.5', sys && gradeCls[sys])}><p className="text-[11px] opacity-80">Systemeinstufung</p><p className="text-sm font-bold">{sys ?? 'offen'}</p></div>
        </div>
        {result.warnings.length > 0 && <p className="text-xs text-destructive">Warnsignale: {result.warnings.join(' · ')}</p>}

        {mode === 'default' && sys === 'A' && (
          <p className="text-sm text-muted-foreground">Alle Kriterien für A erfüllt. Der Kandidat kann freigegeben werden.</p>
        )}

        {mode === 'default' && sys === 'B' && (
          <div className="space-y-3">
            <div className="space-y-1.5"><Label>Warum soll der Kandidat trotzdem weiterkommen? *</Label><Textarea rows={2} value={reason} onChange={e => setReason(e.target.value)} /></div>
            <div className="space-y-1.5"><Label>Welcher Punkt ist offen? *</Label>
              <Select value={openPoint} onValueChange={setOpenPoint}>
                <SelectTrigger><SelectValue placeholder="Punkt wählen" /></SelectTrigger>
                <SelectContent>
                  {weakQuestions.map(q => <SelectItem key={q.id} value={q.id}>{q.area ? `${q.area}: ` : ''}{q.question.slice(0, 80)}</SelectItem>)}
                  <SelectItem value="__free">Freitext …</SelectItem>
                </SelectContent>
              </Select>
              {openPoint === '__free' && <Input value={openPointFree} onChange={e => setOpenPointFree(e.target.value)} placeholder="Offener Punkt" />}
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div className="space-y-1.5 col-span-3 sm:col-span-1"><Label>Wer prüft? *</Label>
                <Select value={owner} onValueChange={setOwner}>
                  <SelectTrigger><SelectValue placeholder="Benutzer" /></SelectTrigger>
                  <SelectContent>{employees.filter(e => e.userId).sort((a, b) => a.name.localeCompare(b.name)).map(e => <SelectItem key={e.id} value={e.id}>{e.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5"><Label>Bis wann? *</Label><Input type="date" value={due} onChange={e => setDue(e.target.value)} /></div>
              <div className="space-y-1.5"><Label>In welchem Step? *</Label>
                <Select value={inStep} onValueChange={setInStep}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{[2, 3, 4, 5].filter(s => s > step).map(s => <SelectItem key={s} value={String(s)}>Step {s}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
          </div>
        )}

        {mode === 'stop' && (
          <div className="space-y-2 rounded-lg border border-destructive/40 bg-destructive/5 p-3">
            <p className="text-sm font-medium text-destructive flex items-center gap-1.5"><OctagonX className="h-4 w-4" /> Prozess wird gestoppt, keine weiteren Termine.</p>
            <Label>Begründung *</Label>
            <Textarea rows={2} value={reason} onChange={e => setReason(e.target.value)} />
            <p className="text-[11px] text-muted-foreground">Status wird «Abgelehnt», künftige Termine werden abgesagt. Es wird keine Absage-E-Mail versendet.</p>
          </div>
        )}

        {mode === 'override' && (
          <div className="space-y-2 rounded-lg border p-3">
            <p className="text-sm font-medium flex items-center gap-1.5"><ShieldAlert className="h-4 w-4" /> Einstufung übersteuern</p>
            <Select value={overrideGrade} onValueChange={v => setOverrideGrade(v as Grade)}>
              <SelectTrigger><SelectValue placeholder="Neue Note" /></SelectTrigger>
              <SelectContent>{(['A', 'B', 'C'] as Grade[]).filter(g => g !== sys).map(g => <SelectItem key={g} value={g}>{g}</SelectItem>)}</SelectContent>
            </Select>
            <Label>Begründung *</Label>
            <Textarea rows={2} value={reason} onChange={e => setReason(e.target.value)} />
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
          <div className="flex gap-2">
            {mode !== 'stop' && sys !== 'C' && (
              <Button variant="outline" size="sm" className="text-destructive border-destructive/40" onClick={() => { setMode('stop'); }}>Als C stoppen</Button>
            )}
            {mode !== 'default' && sys !== 'C' && <Button variant="ghost" size="sm" onClick={() => setMode('default')}>Zurück</Button>}
            {isSuperadmin && mode !== 'override' && <Button variant="ghost" size="sm" onClick={() => setMode('override')}>Einstufung übersteuern</Button>}
            {isSuperadmin && mode === 'override' && sys === 'C' && <Button variant="ghost" size="sm" onClick={() => setMode('stop')}>Zurück</Button>}
          </div>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : (
            <>
              {mode === 'default' && sys === 'A' && <Button onClick={release}><CheckCircle2 className="h-4 w-4 mr-1.5" />Freigeben</Button>}
              {mode === 'default' && sys === 'B' && <Button onClick={releaseB} disabled={!bValid}>Mit Begründung freigeben</Button>}
              {mode === 'stop' && <Button variant="destructive" onClick={stop} disabled={!reason.trim()}>Als C stoppen</Button>}
              {mode === 'override' && <Button onClick={override} disabled={!overrideGrade || !reason.trim()}>Übersteuern</Button>}
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

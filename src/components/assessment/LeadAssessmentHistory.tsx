import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, Circle, Loader2, ClipboardList } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { useLeadAssessment } from '@/hooks/useAssessment';
import { useLeads } from '@/context/useLeads';
import { STEP_LABELS } from '@/lib/assessment/gates';
import { gradeCls } from './AssessmentDecisionDialog';

const db = supabase as any;
const CHAIN_LABEL: Record<number, string> = { 1: 'Lead', 2: 'Telefon', 3: 'Kennenlerngespräch', 4: 'Insights & BG 2', 5: 'Vertrag' };
const fmt = (d?: string | null) => (d ? new Date(d).toLocaleDateString('de-CH') : '');

/** Flow-Tab: Entwicklung des Kandidaten + Prüfaufträge */
export function LeadAssessmentFlow({ leadId }: { leadId: string }) {
  const la = useLeadAssessment(leadId);
  const { employees, addActivity } = useLeads();
  const qc = useQueryClient();
  const [doneTask, setDoneTask] = useState<any | null>(null);
  const [note, setNote] = useState('');
  const steps = (la.data?.steps ?? []) as any[];
  const tasks = (la.data?.tasks ?? []) as any[];
  if (la.isLoading) return null;
  if (steps.length === 0 && tasks.length === 0) return null;

  const outcome = (r: any) => {
    if (r.decision === 'stopped') return 'gestoppt (C)';
    if (r.step === 4) return 'passend';
    if (r.step === 5) return 'unterschrieben';
    return r.final_grade ?? '';
  };
  const ownerName = (uid: string) => employees.find(e => e.userId === uid)?.name ?? '–';

  const markDone = async () => {
    const { error } = await db.from('lead_assessment_tasks').update({ status: 'done', resolution: note.trim(), done_at: new Date().toISOString() }).eq('id', doneTask.id);
    if (error) { toast.error('Speichern fehlgeschlagen'); return; }
    addActivity(leadId, 'note', `Prüfauftrag erledigt: ${doneTask.title} – ${note.trim()}`);
    qc.invalidateQueries({ queryKey: ['assessment', 'lead', leadId] });
    setDoneTask(null); setNote('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
      <section className="rounded-lg border bg-card p-4">
        <h4 className="text-sm font-semibold mb-3">Entwicklung des Kandidaten</h4>
        <ol className="space-y-0">
          {[1, 2, 3, 4, 5].map((n, i) => {
            const r = steps.find(s => s.step === n && s.decision);
            const g = r?.decision === 'stopped' ? 'C' : (n <= 3 ? r?.final_grade : null);
            return (
              <li key={n} className="relative flex gap-3 pb-3">
                {i < 4 && <span className="absolute left-[9px] top-5 bottom-0 w-px bg-border" />}
                {r ? <CheckCircle2 className={cn('relative z-10 h-5 w-5 shrink-0', r.decision === 'stopped' ? 'text-destructive' : 'text-primary')} /> : <Circle className="relative z-10 h-5 w-5 shrink-0 text-muted-foreground/40" />}
                <div className="flex-1 min-w-0 text-sm">
                  <span className={cn(!r && 'text-muted-foreground')}>{CHAIN_LABEL[n]}</span>
                  {r && <> {g ? <span className={cn('ml-1 rounded border px-1.5 text-[11px] font-bold', gradeCls[g as 'A'])}>{g}</span> : <span className="ml-1 text-xs text-muted-foreground">{outcome(r)}</span>}</>}
                  {r && <p className="text-[11px] text-muted-foreground">{fmt(r.completed_at)}{r.max_score ? ` · Score ${r.score}/${r.max_score}` : ''}</p>}
                </div>
              </li>
            );
          })}
        </ol>
      </section>
      <section className="rounded-lg border bg-card p-4">
        <h4 className="text-sm font-semibold mb-3 flex items-center gap-1.5"><ClipboardList className="h-4 w-4" /> Prüfaufträge</h4>
        {tasks.length === 0 ? <p className="text-xs text-muted-foreground">Keine Prüfaufträge.</p> : (
          <ul className="space-y-2">
            {tasks.map(t => (
              <li key={t.id} className={cn('rounded-md border p-2.5 text-xs space-y-1', t.status === 'done' && 'opacity-70')}>
                <div className="flex items-start gap-2">
                  <p className="flex-1 font-medium text-sm">{t.title}</p>
                  <span className={cn('rounded-full px-2 py-0.5 text-[10px] font-semibold', t.status === 'done' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800')}>{t.status === 'done' ? 'erledigt' : 'offen'}</span>
                </div>
                <p className="text-muted-foreground">Prüfer: {ownerName(t.owner)} · Frist: {fmt(t.due_date) || '–'} · Step {t.target_step ?? '–'} {t.target_step ? STEP_LABELS[t.target_step] : ''}</p>
                {t.resolution && <p>Notiz: {t.resolution}</p>}
                {t.status !== 'done' && <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => { setDoneTask(t); setNote(''); }}>Als erledigt markieren</Button>}
              </li>
            ))}
          </ul>
        )}
      </section>
      <Dialog open={!!doneTask} onOpenChange={o => !o && setDoneTask(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Prüfauftrag erledigt</DialogTitle><DialogDescription>{doneTask?.title}</DialogDescription></DialogHeader>
          <Textarea rows={3} value={note} onChange={e => setNote(e.target.value)} placeholder="Ergebnis der Prüfung (Pflicht)" />
          <div className="flex justify-end"><Button onClick={markDone} disabled={!note.trim()}>Speichern</Button></div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/** Aktivität-Tab, Filter «Änderungen»: Änderungsprotokoll der Bewertung */
export function LeadAssessmentAuditTable({ leadId }: { leadId: string }) {
  const q = useQuery({
    queryKey: ['assessment', 'audit', leadId],
    queryFn: async () => {
      const { data, error } = await db.from('lead_assessment_audit').select('*').eq('lead_id', leadId).order('changed_at', { ascending: false }).limit(500);
      if (error) throw error;
      const ids = [...new Set((data ?? []).map((r: any) => r.changed_by).filter(Boolean))];
      const names = new Map<string, string>();
      if (ids.length) {
        const { data: p } = await supabase.from('profiles').select('id, display_name').in('id', ids as string[]);
        (p ?? []).forEach((x: any) => names.set(x.id, x.display_name));
      }
      return (data ?? []).map((r: any) => ({ ...r, user_name: r.changed_by ? names.get(r.changed_by) ?? '–' : 'System' }));
    },
  });
  if (q.isLoading) return <div className="flex justify-center py-6"><Loader2 className="h-4 w-4 animate-spin" /></div>;
  if (q.isError) return <p className="text-sm text-destructive">Änderungsprotokoll konnte nicht geladen werden.</p>;
  if (!q.data?.length) return <p className="text-sm text-muted-foreground py-4 text-center">Noch keine Änderungen</p>;
  const prettyField = (f: string) => f.replace(/^answer:[^:]+:/, 'Antwort · ').replace(/^step:/, 'Step · ');
  return (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full text-xs">
        <thead className="bg-muted/50 text-left text-muted-foreground">
          <tr><th className="px-3 py-2">Zeit</th><th className="px-3 py-2">Benutzer</th><th className="px-3 py-2">Feld</th><th className="px-3 py-2">Vorher</th><th className="px-3 py-2">Nachher</th><th className="px-3 py-2">Begründung</th></tr>
        </thead>
        <tbody className="divide-y">
          {q.data.map((r: any) => (
            <tr key={r.id} className="align-top">
              <td className="px-3 py-2 whitespace-nowrap">{new Date(r.changed_at).toLocaleString('de-CH')}</td>
              <td className="px-3 py-2 whitespace-nowrap">{r.user_name}</td>
              <td className="px-3 py-2">Step {r.step} · {prettyField(r.field)}</td>
              <td className="px-3 py-2 text-muted-foreground max-w-[160px] break-words">{r.old_value ?? '–'}</td>
              <td className="px-3 py-2 max-w-[160px] break-words">{r.new_value ?? '–'}</td>
              <td className="px-3 py-2 max-w-[200px] break-words text-muted-foreground">{r.reason ?? ''}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

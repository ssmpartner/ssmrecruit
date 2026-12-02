import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { ClipboardCheck, OctagonX, PhoneCall, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { useAuth } from '@/context/AuthContext';
import { useLeads } from '@/context/useLeads';
import { STEP_LABELS, statusForStep, type GateState } from '@/lib/assessment/gates';
import { statusConfig } from '@/lib/mock-data';

const db = supabase as any;

export default function AssessmentGateCards({ leadId, gates, onOpenAssessment }: { leadId: string; gates: GateState & { steps: any[] }; onOpenAssessment: () => void }) {
  const { isSuperadmin } = useAuth();
  const { addActivity, updateLead } = useLeads();
  const qc = useQueryClient();
  const [reopen, setReopen] = useState(false);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const stop = gates.stopped ? (gates.steps.find((s: any) => s.step === gates.stopped!.step) ?? gates.stopped) as any : null;

  const doReopen = async () => {
    setBusy(true);
    const { error } = await db.from('lead_assessment_steps').update({ decision: 'override', final_grade: stop.system_grade && stop.system_grade !== 'C' ? stop.system_grade : 'B', reason: `Wiedereröffnet: ${reason.trim()}`, completed_at: new Date().toISOString() })
      .eq('lead_id', leadId).eq('step', stop.step);
    setBusy(false);
    if (error) { toast.error('Wiedereröffnen fehlgeschlagen', { description: error.message }); return; }
    const restore = (stop.status_before_stop && stop.status_before_stop !== 'rejected') ? stop.status_before_stop : statusForStep(stop.step);
    updateLead(leadId, { status: restore as any });
    const label = (statusConfig as any)[restore]?.label ?? restore;
    addActivity(leadId, 'status_change', `Prozess wiedereröffnet (Step ${stop.step}), Status zurück auf «${label}»: ${reason.trim()}`);
    qc.invalidateQueries({ queryKey: ['assessment', 'lead', leadId] });
    toast.success('Prozess wiedereröffnet');
    setReopen(false); setReason('');
  };

  return (
    <>
      {stop && (
        <div className="rounded-xl border-2 border-destructive/50 bg-destructive/5 p-4 space-y-2">
          <div className="flex items-center gap-2"><OctagonX className="h-5 w-5 text-destructive" /><h3 className="text-sm font-bold text-destructive">Prozess gestoppt (C)</h3></div>
          <div className="text-xs space-y-1">
            <p>Step {stop.step} · {STEP_LABELS[stop.step]}{stop.completed_at ? ` · ${new Date(stop.completed_at).toLocaleDateString('de-CH')}` : ''}</p>
            {stop.max_score != null && <p>Score {stop.score} von {stop.max_score}</p>}
            {stop.reason && <p className="text-muted-foreground">Grund: {stop.reason}</p>}
            <p className="text-muted-foreground">Keine weiteren Termine möglich.</p>
          </div>
          {isSuperadmin && <Button size="sm" variant="outline" onClick={() => setReopen(true)}>Prozess mit Begründung wiedereröffnen</Button>}
        </div>
      )}
      {!stop && gates.needsLeadAnalysis && (
        <button onClick={onOpenAssessment} className="w-full flex items-center gap-3 rounded-lg border border-primary/30 bg-primary/5 p-3 text-left hover:bg-primary/10 transition-colors">
          <ClipboardCheck className="h-5 w-5 text-primary shrink-0" />
          <div className="flex-1"><p className="text-sm font-medium text-primary">Leadanalyse ausfüllen</p><p className="text-[11px] text-muted-foreground">Bewertung Step 1 vor dem Erstkontakt</p></div>
          <ArrowRight className="h-4 w-4 text-primary" />
        </button>
      )}
      {!stop && gates.callFirstBadge && (
        <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300 bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
          <PhoneCall className="h-3.5 w-3.5" /> Innerhalb 24 h zuerst anrufen
        </div>
      )}
      <Dialog open={reopen} onOpenChange={setReopen}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Prozess wiedereröffnen</DialogTitle><DialogDescription>Die C-Sperre wird aufgehoben. Die Begründung wird protokolliert.</DialogDescription></DialogHeader>
          <Textarea rows={3} value={reason} onChange={e => setReason(e.target.value)} placeholder="Begründung (Pflicht)" />
          <div className="flex justify-end"><Button onClick={doReopen} disabled={!reason.trim() || busy}>Wiedereröffnen</Button></div>
        </DialogContent>
      </Dialog>
    </>
  );
}

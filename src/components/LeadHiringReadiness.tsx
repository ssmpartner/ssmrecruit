import { useLeadGates } from '@/hooks/useAssessment';
import { useAuth } from '@/context/AuthContext';
import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Circle, AlertCircle, Trophy, Send, Loader2, MinusCircle, ArrowRight } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useLeads } from '@/context/useLeads';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { statusConfig, type Appointment } from '@/lib/mock-data';
import { validatePersonnel, type PersonnelData } from './PersonnelFormFields';
import { useCareerLevels } from '@/hooks/useCareerLevels';
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';

interface Props {
  leadId: string;
}

const REQUIRED_DOC_KEYS = [
  'id', 'bank', 'vbv', 'kk_card', 'fuehrerausweis',
  'betreibungsauszug', 'strafregisterauszug',
  'leadsliste', 'insight_r4',
];

const REQUIRED_DOC_LABELS: Record<string, string> = {
  id: 'Ausweis',
  bank: 'Bankkarte',
  vbv: 'VBV-Ausweis',
  kk_card: 'Krankenkasse',
  fuehrerausweis: 'Führerausweis',
  betreibungsauszug: 'Betreibungsauszug',
  strafregisterauszug: 'Strafregisterauszug',
  leadsliste: 'Leadsliste',
  insight_r4: 'Insight R4',
};

// Hochgeladener file_type → erfüllt welchen Required-Slot
// (Vorder-/Rückseite zählen alle als ein erfülltes Dokument)
const UPLOAD_TO_REQUIRED: Record<string, string> = {
  id: 'id', id_front: 'id', id_back: 'id',
  bank: 'bank', bank_front: 'bank', bank_back: 'bank',
  vbv: 'vbv',
  kk_card: 'kk_card',
  fuehrerausweis: 'fuehrerausweis',
  betreibungsauszug: 'betreibungsauszug',
  strafregisterauszug: 'strafregisterauszug',
  leadsliste: 'leadsliste',
  insight_r4: 'insight_r4',
};

// Match appointment titles loosely to the three milestones
function matchMilestone(title: string): 'bg' | 'bg2' | 'contract' | null {
  const t = title.toLowerCase().trim();
  if (/vertrags|unterzeich|contract/.test(t)) return 'contract';
  if (/\bbg\s*2\b|bg2|bewerbung.*2|zweit/.test(t)) return 'bg2';
  if (/\bbg\s*1\b|bg1|\bbg\b|bewerbungs?gespr|kennenlern|erstgespr/.test(t)) return 'bg';
  return null;
}

export default function LeadHiringReadiness({ leadId }: Props) {
  const { appointments, leads, updateLead, addActivity } = useLeads();
  const { toast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const lead = leads.find(l => l.id === leadId);
  const { isSuperadmin: gateSa } = useAuth();
  const readinessGates = useLeadGates(lead, gateSa);
  const alreadySubmitted = lead && ['ready_for_controlling', 'controlling_approved', 'management_review', 'management_approved', 'hr_processing', 'hired'].includes(lead.status);
  const [personnelDone, setPersonnelDone] = useState(false);
  const [uploadedKeys, setUploadedKeys] = useState<Set<string>>(new Set());
  const [waivedKeys, setWaivedKeys] = useState<Set<string>>(new Set());
  const [leadDbAppointments, setLeadDbAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [selectedPosition, setSelectedPosition] = useState<string>('');
  const [demoSimulated, setDemoSimulated] = useState(false);
  const { plans } = useCareerLevels();
  const positionOptions = useMemo(() => {
    const opts: string[] = [];
    for (const p of plans) {
      const name = (p.position || '').trim();
      if (name && !opts.includes(name)) opts.push(name);
    }
    if (lead?.position && lead.position.trim() && !opts.includes(lead.position.trim())) {
      opts.unshift(lead.position.trim());
    }
    return opts;
  }, [plans, lead?.position]);

  async function loadAll() {
    const [pRes, dRes, wRes, aRes] = await Promise.all([
      supabase.from('lead_personal_data').select('data, version').eq('lead_id', leadId).maybeSingle(),
      supabase.from('document_uploads').select('file_type').eq('lead_id', leadId),
      (supabase as any).from('lead_document_waivers').select('doc_key').eq('lead_id', leadId),
      supabase.from('appointments').select('*').eq('lead_id', leadId).neq('status', 'cancelled').order('date', { ascending: true }).order('time', { ascending: true }),
    ]);
    const row = pRes.data as { data?: PersonnelData; version?: number } | null;
    setPersonnelDone(!!row && (row.version ?? 0) > 0 && Object.keys(validatePersonnel(row.data ?? {})).length === 0);
    const fulfilled = new Set<string>();
    for (const u of (dRes.data ?? []) as { file_type: string }[]) {
      const slot = UPLOAD_TO_REQUIRED[u.file_type];
      if (slot) fulfilled.add(slot);
    }
    setUploadedKeys(new Set(REQUIRED_DOC_KEYS.filter(k => fulfilled.has(k))));
    setWaivedKeys(new Set(((wRes.data ?? []) as { doc_key: string }[]).map(w => w.doc_key)));
    setLeadDbAppointments(((aRes.data ?? []) as any[]).map(row => ({
      id: row.id,
      leadId: row.lead_id,
      title: row.title,
      date: row.date,
      time: row.time,
      duration: row.duration,
      type: row.type,
      meetingLink: row.meeting_link ?? undefined,
      notes: row.notes,
      createdBy: row.created_by,
      createdAt: row.created_at,
    })));
  }

  useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true);
      await loadAll();
      if (alive) setLoading(false);
    })();
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leadId]);

  async function toggleWaiver(key: string, currentlyWaived: boolean) {
    setBusyKey(key);
    try {
      if (currentlyWaived) {
        const { error } = await (supabase as any).from('lead_document_waivers').delete().eq('lead_id', leadId).eq('doc_key', key);
        if (error) throw error;
        await supabase.from('activities').insert({
          id: crypto.randomUUID(), lead_id: leadId, type: 'note',
          description: `Verzicht zurückgenommen: "${REQUIRED_DOC_LABELS[key] || key}" wird wieder benötigt`,
          user: 'System',
        });
        toast({ title: 'Verzicht aufgehoben', description: REQUIRED_DOC_LABELS[key] || key });
      } else {
        const { error } = await (supabase as any).from('lead_document_waivers').insert({
          lead_id: leadId, doc_key: key, waived_by: 'manual', reason: 'Hat er nicht',
        });
        if (error) throw error;
        await supabase.from('activities').insert({
          id: crypto.randomUUID(), lead_id: leadId, type: 'note',
          description: `Dokument als "Hat er nicht" markiert: ${REQUIRED_DOC_LABELS[key] || key}`,
          user: 'System',
        });
        toast({ title: '✓ Markiert', description: `${REQUIRED_DOC_LABELS[key] || key} – Hat er nicht` });
      }
      await loadAll();
    } catch (err) {
      toast({ title: 'Fehler', description: (err as Error).message, variant: 'destructive' });
    } finally {
      setBusyKey(null);
    }
  }

  const milestones = useMemo(() => {
    const now = Date.now();
    const found: Record<'bg' | 'bg2' | 'contract', { done: boolean; scheduled: boolean; date?: string; isPast?: boolean }> = {
      bg: { done: false, scheduled: false },
      bg2: { done: false, scheduled: false },
      contract: { done: false, scheduled: false },
    };
    const combinedAppointments = [...appointments.filter(a => a.leadId === leadId), ...leadDbAppointments]
      .filter((a, index, all) => all.findIndex(entry => entry.id === a.id) === index);
    combinedAppointments.forEach(a => {
      const m = matchMilestone(a.title);
      if (!m) return;
      const ts = new Date(`${a.date}T${a.time || '00:00'}`).getTime();
      const isPast = ts <= now;
      // Any matching appointment (past or future) counts as the milestone being reached
      if (!found[m].date || isPast) {
        found[m] = { done: true, scheduled: true, date: a.date, isPast };
      }
    });
    return found;
  }, [appointments, leadDbAppointments, leadId]);

  const docsResolved = REQUIRED_DOC_KEYS.filter(k => uploadedKeys.has(k) || waivedKeys.has(k)).length;
  const contractRequired = lead && ['management_approved', 'hr_processing', 'hired'].includes(lead.status);

  type DocStatus = 'uploaded' | 'waived' | 'missing';
  const docStatuses: { key: string; label: string; status: DocStatus }[] = REQUIRED_DOC_KEYS.map(k => ({
    key: k,
    label: REQUIRED_DOC_LABELS[k] || k,
    status: uploadedKeys.has(k) ? 'uploaded' : waivedKeys.has(k) ? 'waived' : 'missing',
  }));

  type ReadinessItem = { label: string; progress: number; hint: string; renderExtra?: () => JSX.Element };

  const formatMilestoneHint = (m: { done: boolean; date?: string; isPast?: boolean }) => {
    if (!m.date) return 'Noch kein Termin';
    const d = new Date(m.date).toLocaleDateString('de-CH');
    return m.isPast ? d : `Geplant: ${d}`;
  };

  const positionSet = !!(lead?.position && lead.position.trim());
  const baseItems: ReadinessItem[] = [
    {
      label: 'Wunschposition',
      progress: positionSet ? 1 : 0,
      hint: positionSet ? (lead?.position as string) : 'Fehlt',
      renderExtra: positionSet ? undefined : () => (
        <div className="mt-2 ml-6">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-destructive/30 bg-destructive/10 px-2 py-0.5 text-[11px] font-semibold text-destructive">
            <AlertCircle className="h-3 w-3" />
            Wunschposition fehlt
          </span>
          <p className="mt-1 text-[11px] text-muted-foreground">
            Wunschposition im Reiter «Details» auswählen — ohne Angabe keine Übergabe an Controlling.
          </p>
        </div>
      ),
    },
    { label: 'BG (Bewerbungsgespräch)', progress: milestones.bg.done ? 1 : 0, hint: formatMilestoneHint(milestones.bg) },
    { label: 'BG2 (Zweitgespräch)', progress: milestones.bg2.done ? 1 : 0, hint: formatMilestoneHint(milestones.bg2) },
    { label: 'Personalien', progress: personnelDone ? 1 : 0, hint: personnelDone ? 'Vollständig eingereicht' : 'Unvollständig' },
    {
      label: 'Dokumente (Arbeitsvertrag)',
      progress: docsResolved / REQUIRED_DOC_KEYS.length,
      hint: `${docsResolved}/${REQUIRED_DOC_KEYS.length} erledigt`,
      renderExtra: () => (
        <div className="mt-2 ml-6 flex flex-wrap gap-1.5">
          {docStatuses.map(d => {
            const busy = busyKey === d.key;
            const isUploaded = d.status === 'uploaded';
            const isWaived = d.status === 'waived';
            return (
              <button
                key={d.key}
                type="button"
                disabled={busy || isUploaded}
                onClick={() => !isUploaded && toggleWaiver(d.key, isWaived)}
                title={
                  isUploaded ? 'Hochgeladen'
                    : isWaived ? 'Verzicht aufheben'
                    : 'Klick: als "Hat er nicht" markieren'
                }
                className={cn(
                  'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium transition-colors',
                  isUploaded
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:border-emerald-900 dark:text-emerald-300 cursor-default'
                    : isWaived
                    ? 'border-muted bg-muted/50 text-muted-foreground line-through hover:bg-muted'
                    : 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100 dark:bg-amber-950/30 dark:border-amber-900 dark:text-amber-300',
                  busy && 'opacity-50',
                )}
              >
                {busy ? <Loader2 className="h-3 w-3 animate-spin" />
                  : isUploaded ? <CheckCircle2 className="h-3 w-3" />
                  : isWaived ? <MinusCircle className="h-3 w-3" />
                  : <Circle className="h-3 w-3" />}
                <span>{d.label}</span>
              </button>
            );
          })}
        </div>
      ),
    },
  ];
  const items: ReadinessItem[] = contractRequired
    ? [
      ...baseItems,
      { label: 'Vertragsunterzeichnung', progress: milestones.contract.done ? 1 : 0, hint: formatMilestoneHint(milestones.contract) },
    ]
    : baseItems;

  const totalProgress = items.reduce((s, i) => s + i.progress, 0);
  const total = items.length;
  const pct = Math.round((totalProgress / total) * 100);
  const ready = totalProgress >= total;
  // Alles ausser Wunschposition erledigt → Dialog erlaubt Nachtragen der Position
  const readyExceptPosition = items
    .filter(i => i.label !== 'Wunschposition')
    .every(i => i.progress >= 1);
  const isDemo = !!lead?.isDemo;

  const openConfirm = () => {
    setSelectedPosition(lead?.position?.trim() || '');
    setConfirmOpen(true);
  };

  const handleSubmit = async () => {
    if (!lead || !readyExceptPosition || submitting) return;
    const position = selectedPosition.trim();
    if (!position) {
      toast({ title: 'Wunschposition fehlt', description: 'Bitte eine Wunschposition auswählen.', variant: 'destructive' });
      return;
    }
    setSubmitting(true);
    try {
      if (isDemo) {
        // Demo-Kandidat: keine echte Weiterleitung, nur Simulation
        setDemoSimulated(true);
        setConfirmOpen(false);
        toast({
          title: '🧪 Simulation (Demo)',
          description: 'Demo-Kandidat: Die Weiterleitung an Controlling wurde nur simuliert.',
        });
        return;
      }
      if (position !== (lead.position || '').trim()) {
        updateLead(leadId, { position });
      }
      updateLead(leadId, { status: 'ready_for_controlling' });
      addActivity(leadId, 'status_change', `Lead zur Controlling-Prüfung eingereicht (Wunschposition: ${position})`);
      toast({ title: '✅ Eingereicht', description: 'Lead wurde an Controlling (Manuel Gomes) übergeben.' });
      setConfirmOpen(false);
    } catch (e) {
      toast({ title: 'Fehler beim Einreichen', description: (e as Error).message, variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-xl border bg-card overflow-hidden">
      <div className={cn(
        'p-3 flex items-center justify-between gap-3 border-b',
        ready ? 'bg-emerald-50 dark:bg-emerald-950/30' : 'bg-muted/40',
      )}>
        <div className="flex items-center gap-2">
          <Trophy className={cn('h-4 w-4', ready ? 'text-emerald-600' : 'text-muted-foreground')} />
          <div>
            <div className="text-sm font-semibold">Einstellungs-Readiness</div>
            <div className="text-xs text-muted-foreground">
              {ready ? 'Bereit zur Einstellung ✓' : `${pct}% abgeschlossen`}
            </div>
            <div className="text-[11px] text-amber-600 dark:text-amber-400 mt-0.5">
              Nur bei 100 % kann das gesamte Dossier an Controlling weitergeleitet werden!
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-24 h-2 rounded-full bg-muted overflow-hidden">
            <div className={cn('h-full transition-all', ready ? 'bg-emerald-500' : 'bg-primary')} style={{ width: `${pct}%` }} />
          </div>
          <span className={cn('text-sm font-semibold tabular-nums', ready ? 'text-emerald-700' : 'text-foreground')}>{pct}%</span>
        </div>
      </div>

      <div className="divide-y">
        {items.map(it => {
          const done = it.progress >= 1;
          const partial = it.progress > 0 && it.progress < 1;
          return (
            <div key={it.label} className="px-3 py-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  {loading ? (
                    <Circle className="h-4 w-4 text-muted-foreground/40 shrink-0" />
                  ) : done ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  ) : (
                    <AlertCircle className={cn('h-4 w-4 shrink-0', partial ? 'text-primary' : 'text-amber-500')} />
                  )}
                  <span className="text-sm font-medium truncate">{it.label}</span>
                </div>
                <span className={cn('text-xs shrink-0 tabular-nums', done ? 'text-emerald-700' : partial ? 'text-primary' : 'text-muted-foreground')}>
                  {it.hint}
                </span>
              </div>
              {it.progress < 1 && (
                <div className="mt-1.5 ml-6 h-1 rounded-full bg-muted overflow-hidden">
                  <div className={cn('h-full transition-all', partial ? 'bg-primary' : 'bg-amber-400/60')} style={{ width: `${Math.max(it.progress * 100, partial ? 8 : 0)}%` }} />
                </div>
              )}
              {it.renderExtra?.()}
            </div>
          );
        })}
      </div>

      {(readyExceptPosition || alreadySubmitted) && (
        <div className={cn('border-t p-3 flex items-center justify-between gap-3', alreadySubmitted ? 'bg-muted/30' : 'bg-emerald-50/50 dark:bg-emerald-950/20')}>
          <div className="text-xs text-muted-foreground">
            {alreadySubmitted
              ? <>Bereits weitergeleitet · Status: <strong className="text-foreground">{lead && statusConfig[lead.status]?.label}</strong></>
              : demoSimulated
              ? 'Demo-Kandidat: Weiterleitung wurde simuliert (kein echter Versand).'
              : ready
              ? 'Alle Anforderungen erfüllt — Lead an Controlling weiterleiten.'
              : 'Nur noch die Wunschposition fehlt — im nächsten Schritt auswählbar.'}
          </div>
          <button
            type="button"
            onClick={openConfirm}
            disabled={!readyExceptPosition || submitting || !!alreadySubmitted || readinessGates.lockContractPhase}
            title={readinessGates.lockContractPhase ? 'Erst Bewertung Insights & BG 2 abschliessen' : undefined}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-opacity',
              alreadySubmitted
                ? 'bg-muted text-muted-foreground cursor-not-allowed'
                : 'bg-emerald-600 text-white hover:opacity-90 disabled:opacity-50',
            )}
          >
            {submitting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
            {alreadySubmitted ? 'Bereits eingereicht' : 'An Controlling einreichen'}
          </button>
        </div>
      )}

      <Dialog open={confirmOpen} onOpenChange={o => !submitting && setConfirmOpen(o)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>An Controlling einreichen</DialogTitle>
            <DialogDescription asChild>
              <div className="space-y-2 text-sm">
                <p>
                  {lead?.name ? <strong className="text-foreground">{lead.name}</strong> : 'Der Kandidat'} wird an die
                  Controlling-Abteilung (<strong className="text-foreground">Manuel Gomes</strong>) weitergeleitet.
                </p>
                <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                  <span className="rounded-full border px-2 py-0.5">Controlling</span>
                  <ArrowRight className="h-3 w-3" />
                  <span className="rounded-full border px-2 py-0.5">Geschäftsleitung</span>
                  <ArrowRight className="h-3 w-3" />
                  <span className="rounded-full border px-2 py-0.5">HR</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Nach der Freigabe durch Controlling geht das Dossier automatisch an die Geschäftsleitung und
                  anschliessend an das HR.
                </p>
                {isDemo && (
                  <p className="rounded-md border border-amber-200 bg-amber-50 px-2 py-1.5 text-xs font-medium text-amber-800 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-300">
                    Demo-Kandidat: Die Weiterleitung wird nur simuliert — es wird nichts wirklich übergeben oder versendet.
                  </p>
                )}
              </div>
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-1.5">
            <Label className="text-xs">Wunschposition</Label>
            <Select value={selectedPosition} onValueChange={setSelectedPosition}>
              <SelectTrigger className={cn(!selectedPosition && 'border-destructive/50')}>
                <SelectValue placeholder="Wunschposition auswählen" />
              </SelectTrigger>
              <SelectContent className="bg-popover z-50">
                {positionOptions.map(p => (
                  <SelectItem key={p} value={p}>{p}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {!selectedPosition && (
              <p className="text-[11px] text-destructive">Pflichtangabe für die Übergabe an Controlling.</p>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmOpen(false)} disabled={submitting}>Abbrechen</Button>
            <Button onClick={handleSubmit} disabled={submitting || !selectedPosition}>
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              {isDemo ? 'Simulieren' : 'Jetzt einreichen'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

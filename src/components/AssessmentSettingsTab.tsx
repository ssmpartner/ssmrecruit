import { useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowDown, ArrowUp, Loader2, Plus, CheckCircle2, Copy } from 'lucide-react';
import { useAssessmentCatalog, useAssessmentVersions, useGatesSetting, useSaveGatesSetting, type AssessmentQuestion, type AssessmentThreshold } from '@/hooks/useAssessment';

const db = supabase as any;
const STEPS = [
  { step: 1, label: 'Leadanalyse', type: 'score' },
  { step: 2, label: 'Telefongespräch', type: 'score' },
  { step: 3, label: 'Kennenlerngespräch 1', type: 'score' },
  { step: 4, label: 'Bedingungen', type: 'condition' },
  { step: 5, label: 'Kontrollpunkte', type: 'checkpoint' },
] as const;

function QuestionRow({ q, onSave, onMove, first, last }: {
  q: AssessmentQuestion; onSave: (patch: Partial<AssessmentQuestion>) => void; onMove: (dir: -1 | 1) => void; first: boolean; last: boolean;
}) {
  const [d, setD] = useState(q);
  useEffect(() => setD(q), [q]);
  const blur = (k: keyof AssessmentQuestion) => () => { if (d[k] !== q[k]) onSave({ [k]: d[k] } as any); };
  return (
    <div className={`rounded-lg border p-3 space-y-2 ${q.active ? '' : 'opacity-60'}`}>
      <div className="flex gap-2 items-start">
        <div className="flex flex-col">
          <Button size="icon" variant="ghost" className="h-6 w-6" disabled={first} onClick={() => onMove(-1)} aria-label="Nach oben"><ArrowUp className="h-3.5 w-3.5" /></Button>
          <Button size="icon" variant="ghost" className="h-6 w-6" disabled={last} onClick={() => onMove(1)} aria-label="Nach unten"><ArrowDown className="h-3.5 w-3.5" /></Button>
        </div>
        <Input className="w-40 shrink-0" placeholder="Bereich" value={d.area ?? ''} onChange={e => setD({ ...d, area: e.target.value })} onBlur={blur('area')} />
        <Textarea rows={1} className="min-h-9 flex-1" placeholder="Frage" value={d.question} onChange={e => setD({ ...d, question: e.target.value })} onBlur={blur('question')} />
      </div>
      {q.answer_type === 'score' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2 pl-8">
          {(['text_5', 'text_3', 'text_0'] as const).map(k => (
            <div key={k} className="space-y-1">
              <Label className="text-xs text-muted-foreground">{k === 'text_5' ? '5 Punkte' : k === 'text_3' ? '3 Punkte' : '0 Punkte'}</Label>
              <Input value={d[k] ?? ''} onChange={e => setD({ ...d, [k]: e.target.value })} onBlur={blur(k)} />
            </div>
          ))}
        </div>
      )}
      <div className="flex flex-wrap gap-5 pl-8 text-sm">
        <label className="flex items-center gap-2"><Switch checked={q.is_required} onCheckedChange={v => onSave({ is_required: v })} /> Pflicht</label>
        {q.answer_type === 'score' && <label className="flex items-center gap-2"><Switch checked={q.is_warning} onCheckedChange={v => onSave({ is_warning: v })} /> Warnsignal</label>}
        <label className="flex items-center gap-2"><Switch checked={q.active} onCheckedChange={v => onSave({ active: v })} /> Aktiv</label>
      </div>
    </div>
  );
}

function ThresholdCard({ t, onSave }: { t: AssessmentThreshold; onSave: (patch: Partial<AssessmentThreshold>) => void }) {
  const [d, setD] = useState(t);
  useEffect(() => setD(t), [t]);
  const num = (k: 'a_min_percent' | 'c_below_percent' | 'c_required_zero_count', label: string) => (
    <div className="space-y-1">
      <Label className="text-xs">{label}</Label>
      <Input type="number" value={d[k]} onChange={e => setD({ ...d, [k]: Number(e.target.value) })}
        onBlur={() => d[k] !== t[k] && onSave({ [k]: d[k] } as any)} />
    </div>
  );
  return (
    <Card>
      <CardHeader className="pb-3"><CardTitle className="text-base">Schwellenwerte</CardTitle></CardHeader>
      <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-4 items-end">
        {num('a_min_percent', 'A ab %')}
        {num('c_below_percent', 'C unter %')}
        {num('c_required_zero_count', 'C ab Anzahl Pflicht-0')}
        <label className="flex items-center gap-2 text-sm pb-2"><Switch checked={t.a_requires_no_warning} onCheckedChange={v => onSave({ a_requires_no_warning: v })} /> A nur ohne Warnsignal</label>
      </CardContent>
    </Card>
  );
}

function GatesActivationCard() {
  const setting = useGatesSetting();
  const save = useSaveGatesSetting();
  const [val, setVal] = useState<string>('');
  useEffect(() => { setVal(setting.data?.fromDate ?? ''); }, [setting.data?.fromDate]);
  const persist = (v: string | null) => save.mutate(v, {
    onSuccess: () => toast.success(v ? `Gates aktiv für Leads ab ${v.split('-').reverse().join('.')}` : 'Gates deaktiviert'),
    onError: () => toast.error('Speichern fehlgeschlagen'),
  });
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">Gates aktivieren</CardTitle>
        <CardDescription>Leer = Gates aus. Bewertungen werden trotzdem gespeichert, es wird aber nichts gesperrt.</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap items-end gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="gates-from">Gates gelten für Leads mit Eingang ab</Label>
          <Input id="gates-from" type="date" className="w-48" value={val} onChange={e => setVal(e.target.value)} />
        </div>
        <Button size="sm" onClick={() => persist(val || null)} disabled={save.isPending}>Speichern</Button>
        {setting.data?.fromDate && <Button size="sm" variant="outline" onClick={() => { setVal(''); persist(null); }} disabled={save.isPending}>Gates ausschalten</Button>}
        <Badge variant={setting.data?.fromDate ? 'default' : 'secondary'}>{setting.data?.fromDate ? 'Aktiv' : 'Aus'}</Badge>
      </CardContent>
    </Card>
  );
}

export default function AssessmentSettingsTab() {
  const qc = useQueryClient();
  const versions = useAssessmentVersions();
  const active = versions.data?.find(v => v.is_active);
  const [selected, setSelected] = useState<string | null>(null);
  const versionId = selected ?? active?.id ?? null;
  const catalog = useAssessmentCatalog(versionId);
  const [busy, setBusy] = useState(false);

  const refresh = () => qc.invalidateQueries({ queryKey: ['assessment'] });
  const run = async (fn: () => Promise<{ error: any } | void>, ok?: string) => {
    const r = await fn();
    if (r && r.error) { toast.error('Konnte nicht gespeichert werden'); return false; }
    if (ok) toast.success(ok);
    refresh();
    return true;
  };

  const saveQ = (id: string, patch: Partial<AssessmentQuestion>) => run(() => db.from('assessment_questions').update(patch).eq('id', id));
  const saveT = (id: string, patch: Partial<AssessmentThreshold>) => run(() => db.from('assessment_thresholds').update(patch).eq('id', id));

  const move = async (list: AssessmentQuestion[], idx: number, dir: -1 | 1) => {
    const a = list[idx], b = list[idx + dir];
    await db.from('assessment_questions').update({ sort_order: b.sort_order }).eq('id', a.id);
    await run(() => db.from('assessment_questions').update({ sort_order: a.sort_order === b.sort_order ? a.sort_order + dir : a.sort_order }).eq('id', b.id));
  };

  const addQ = (step: number, type: string, list: AssessmentQuestion[]) => run(() => db.from('assessment_questions').insert({
    version_id: versionId, step, answer_type: type, question: 'Neue Frage', area: '',
    sort_order: (list.at(-1)?.sort_order ?? 0) + 1, is_required: type !== 'score' ? true : false,
    text_5: type === 'score' ? 'klarer, konkreter und messbarer Beleg' : null,
    text_3: type === 'score' ? 'teilweise vorhanden oder noch nicht vollständig belegt' : null,
    text_0: type === 'score' ? 'kein Beleg oder negatives Signal' : null,
  }), 'Frage hinzugefügt');

  const draftNew = async () => {
    if (!active) return;
    setBusy(true);
    try {
      const { data: u } = await supabase.auth.getUser();
      const label = `${active.label}-Entwurf-${new Date().toISOString().slice(0, 10)}`;
      const { data: v, error } = await db.from('assessment_catalog_versions').insert({ label, is_active: false, created_by: u.user?.id, notes: `Kopie von ${active.label}` }).select().single();
      if (error) throw error;
      const [{ data: qs }, { data: ts }] = await Promise.all([
        db.from('assessment_questions').select('*').eq('version_id', active.id),
        db.from('assessment_thresholds').select('*').eq('version_id', active.id),
      ]);
      const strip = (r: any) => { const { id, ...rest } = r; return { ...rest, version_id: v.id }; };
      const e1 = (await db.from('assessment_questions').insert((qs ?? []).map(strip))).error;
      const e2 = (await db.from('assessment_thresholds').insert((ts ?? []).map(strip))).error;
      if (e1 || e2) throw e1 || e2;
      toast.success('Entwurf erstellt');
      setSelected(v.id);
      refresh();
    } catch { toast.error('Entwurf konnte nicht erstellt werden'); }
    setBusy(false);
  };

  const activate = async (id: string) => {
    setBusy(true);
    const r1 = await db.from('assessment_catalog_versions').update({ is_active: false }).eq('is_active', true);
    const r2 = r1.error ? r1 : await db.from('assessment_catalog_versions').update({ is_active: true }).eq('id', id);
    if (r2.error) toast.error('Aktivieren fehlgeschlagen'); else toast.success('Version aktiviert');
    setSelected(null);
    refresh();
    setBusy(false);
  };

  if (versions.isLoading || catalog.isLoading) return <div className="flex justify-center py-10"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>;
  const sel = versions.data?.find(v => v.id === versionId);

  return (
    <div className="space-y-6">
      <GatesActivationCard />
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Versionen</CardTitle>
          <CardDescription>Laufende Bewertungen behalten die Version, mit der sie begonnen wurden.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center gap-3">
          <span className="text-sm">Aktiv: <Badge>{active?.label ?? '–'}</Badge></span>
          <Select value={versionId ?? undefined} onValueChange={setSelected}>
            <SelectTrigger className="w-64"><SelectValue placeholder="Version wählen" /></SelectTrigger>
            <SelectContent>
              {versions.data?.map(v => <SelectItem key={v.id} value={v.id}>{v.label}{v.is_active ? ' (aktiv)' : ' (Entwurf)'}</SelectItem>)}
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" onClick={draftNew} disabled={busy || !active}><Copy className="h-4 w-4 mr-1.5" /> Neue Version entwerfen</Button>
          {sel && !sel.is_active && <Button size="sm" onClick={() => activate(sel.id)} disabled={busy}><CheckCircle2 className="h-4 w-4 mr-1.5" /> Aktivieren</Button>}
        </CardContent>
      </Card>

      <Tabs defaultValue="1">
        <TabsList>{STEPS.map(s => <TabsTrigger key={s.step} value={String(s.step)}>Step {s.step} · {s.label}</TabsTrigger>)}</TabsList>
        {STEPS.map(s => {
          const list = (catalog.data?.questions ?? []).filter(q => q.step === s.step).sort((a, b) => a.sort_order - b.sort_order);
          const t = catalog.data?.thresholds.find(x => x.step === s.step);
          return (
            <TabsContent key={s.step} value={String(s.step)} className="space-y-4 mt-4">
              {s.type === 'score' && t && <ThresholdCard t={t} onSave={p => saveT(t.id, p)} />}
              <Card>
                <CardHeader className="pb-3 flex-row items-center justify-between space-y-0">
                  <div>
                    <CardTitle className="text-base">Fragen</CardTitle>
                    <CardDescription>{s.type === 'score' ? 'Antworten 5 / 3 / 0 / offen' : s.type === 'condition' ? 'Antworten V / F / N' : 'Bestätigt / noch offen / nicht erfüllt'}</CardDescription>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => addQ(s.step, s.type, list)}><Plus className="h-4 w-4 mr-1.5" /> Frage hinzufügen</Button>
                </CardHeader>
                <CardContent className="space-y-3">
                  {list.length === 0 && <p className="text-sm text-muted-foreground">Keine Fragen.</p>}
                  {list.map((q, i) => (
                    <QuestionRow key={q.id} q={q} first={i === 0} last={i === list.length - 1}
                      onSave={p => saveQ(q.id, p)} onMove={dir => move(list, i, dir)} />
                  ))}
                </CardContent>
              </Card>
            </TabsContent>
          );
        })}
      </Tabs>
    </div>
  );
}

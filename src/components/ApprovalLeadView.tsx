import { useLeadGates } from '@/hooks/useAssessment';
import { useState, useEffect, useMemo } from 'react';
import { useLeads } from '@/context/useLeads';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { cn } from '@/lib/utils';
import LeadStatusBadge from './LeadStatusBadge';
import SourceBadge from './SourceBadge';
import ApprovalWizardDialog, { type ApprovalWizardType } from './ApprovalWizardDialog';
import PersonalityProfile from './PersonalityProfile';
import LeadHiringReadiness from './LeadHiringReadiness';
import ManagementApprovalPanel from './ManagementApprovalPanel';
import PendingApprovalsPanel from './PendingApprovalsPanel';
import ContractAppointmentPanel from './ContractAppointmentPanel';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import PersonnelFormFields, { validatePersonnel, type PersonnelData } from './PersonnelFormFields';
import JSZip from 'jszip';
import { generateAssessmentPdf, assessmentToPdfData, loadLetterhead } from '@/lib/assessment-pdf';
import { downloadPersonnelCsv, openPersonnelPdf } from '@/lib/personnel-export';
import {
  User, MapPin, Mail, Phone, Briefcase, Brain, FileText, BarChart3,
  ClipboardCheck, Shield, CheckCircle2, XCircle,
  UserCheck, Calendar, Eye, Upload, Clock, ChevronLeft, ChevronRight,
  Building2, GraduationCap, TrendingUp, Award, Download, Loader2,
  Target, Users, BookOpen, DollarSign, ThumbsUp, AlertTriangle, Cake, UserSquare2, Sparkles
} from 'lucide-react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';

interface CareerLevel { name: string; fixSalary: number; expenses: number; scorePoints: number; requirements: string[]; }
interface CareerPlan { id: string; position: string; levels: CareerLevel[]; is_active: boolean; }
interface AssessmentData {
  disc_scores: Record<string, number>;
  motivator_scores: Record<string, number>;
  scores: Record<string, number>;
  match_result: { score: number; level: string; strengths: string[]; risks: string[] };
  recommendation: string;
  report_sections: any;
  summary: { headline: string; description: string; dominant_disc: string; dominant_motivator: string };
  wizard_answers: Record<string, string>;
  completed_at: string;
  raw_ai_response?: any;
}

const motivatorLabels: Record<string, string> = { individualistisch: 'Individualistisch', theoretisch: 'Theoretisch', oekonomisch: 'Ökonomisch', traditionell: 'Traditionell', aesthetisch: 'Ästhetisch', sozial: 'Sozial' };
const motivatorColors: Record<string, string> = { individualistisch: '#8B5CF6', theoretisch: '#3B82F6', oekonomisch: '#F59E0B', traditionell: '#6B7280', aesthetisch: '#EC4899', sozial: '#10B981' };
const discLabels: Record<string, string> = { D: 'Dominant', I: 'Initiativ', S: 'Stetig', C: 'Gewissenhaft' };
const discColors: Record<string, string> = { D: '#dc2626', I: '#d97706', S: '#059669', C: '#2563eb' };
const scoreConfig = [
  { key: 'performance', label: 'Performance', icon: TrendingUp, color: '#EF4444' },
  { key: 'team_fit', label: 'Team Fit', icon: Users, color: '#10B981' },
  { key: 'learning', label: 'Lernfähigkeit', icon: BookOpen, color: '#3B82F6' },
  { key: 'sales', label: 'Sales Potential', icon: DollarSign, color: '#F59E0B' },
  { key: 'culture_fit', label: 'Culture Fit', icon: Shield, color: '#8B5CF6' },
];
const matchLevelConfig: Record<string, { label: string; emoji: string; color: string; bg: string }> = {
  perfect: { label: 'Perfekter Match', emoji: '🔥', color: 'text-emerald-700', bg: 'bg-emerald-50 border-emerald-200' },
  very_good: { label: 'Sehr guter Match', emoji: '✅', color: 'text-blue-700', bg: 'bg-blue-50 border-blue-200' },
  conditional: { label: 'Bedingt geeignet', emoji: '⚠️', color: 'text-amber-700', bg: 'bg-amber-50 border-amber-200' },
  no_match: { label: 'Kein Match', emoji: '❌', color: 'text-red-700', bg: 'bg-red-50 border-red-200' },
};
const recConfig: Record<string, { label: string; color: string; bg: string }> = {
  einstellen: { label: '✅ Einstellen', color: 'text-emerald-700', bg: 'bg-emerald-50 border-emerald-300' },
  weiter_pruefen: { label: '🔍 Weiter prüfen', color: 'text-amber-700', bg: 'bg-amber-50 border-amber-300' },
  ablehnen: { label: '❌ Ablehnen', color: 'text-red-700', bg: 'bg-red-50 border-red-300' },
};

export default function ApprovalLeadView({ onClose }: { onClose: () => void }) {
  const { selectedLead, setSelectedLead, activities, leads, employees, agencies, updateLead, addActivity } = useLeads();
  const { isControlling, isGeschaeftsleitung, isHR, user, isSuperadmin: gateSa } = useAuth();
  const hireGates = useLeadGates(selectedLead, gateSa);
  const { toast } = useToast();

  const [hireConfirmOpen, setHireConfirmOpen] = useState(false);
  const [pendingOpen, setPendingOpen] = useState(false);
  const [pendingReason, setPendingReason] = useState('');
  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [hrActionLoading, setHrActionLoading] = useState(false);
  const [glDecisions, setGlDecisions] = useState<{ approved: number; rejected: number }>({ approved: 0, rejected: 0 });

  const [wizardOpen, setWizardOpen] = useState(false);
  const [assessment, setAssessment] = useState<AssessmentData | null>(null);
  const [assessmentLoading, setAssessmentLoading] = useState(true);
  const [insightsStatus, setInsightsStatus] = useState('—');
  const [docsCount, setDocsCount] = useState(0);
  const [controllingDecision, setControllingDecision] = useState('—');
  const [careerPlan, setCareerPlan] = useState<CareerPlan | null>(null);
  const [documentUploads, setDocumentUploads] = useState<any[]>([]);
  const [generatingPdf, setGeneratingPdf] = useState(false);
  const [personnelComplete, setPersonnelComplete] = useState<boolean | null>(null);
  const [personnelMeta, setPersonnelMeta] = useState<{ version: number; updated_at: string | null } | null>(null);
  const [personnelData, setPersonnelData] = useState<PersonnelData | null>(null);
  const [downloadingAll, setDownloadingAll] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<any | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [myDecidedLeadIds, setMyDecidedLeadIds] = useState<Set<string>>(new Set());


  const wizardType: ApprovalWizardType = isControlling ? 'controlling' : isGeschaeftsleitung ? 'management' : 'hr';

  // Termine des Kandidaten (für HR-Termin-Tab)
  const [leadAppointments, setLeadAppointments] = useState<{ id: string; title: string; date: string; time: string; duration: number; type: string; notes: string | null }[]>([]);
  useEffect(() => {
    if (!selectedLead?.id) { setLeadAppointments([]); return; }
    const load = async () => {
      const { data } = await supabase.from('appointments')
        .select('id,title,date,time,duration,type,notes')
        .eq('lead_id', selectedLead.id).neq('status', 'cancelled')
        .order('date', { ascending: true }).order('time', { ascending: true });
      setLeadAppointments((data ?? []) as any[]);
    };
    load();
    const ch = supabase.channel(`approval-apts-${selectedLead.id}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'appointments', filter: `lead_id=eq.${selectedLead.id}` }, load)
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [selectedLead?.id]);

  // Load leads the current user has already decided (so they drop off the queue)
  useEffect(() => {
    if (!user) return;
    if (isGeschaeftsleitung) {
      supabase
        .from('lead_management_approvals')
        .select('lead_id')
        .eq('user_id', user.id)
        .then(({ data }) => {
          setMyDecidedLeadIds(new Set((data || []).map((r: any) => r.lead_id)));
        });
      return;
    }
    if (isControlling) {
      // Controlling: once a decision exists for a lead, it is done for this role
      supabase
        .from('status_wizard_results')
        .select('lead_id')
        .eq('wizard_type', 'controlling_approval')
        .then(({ data }) => {
          setMyDecidedLeadIds(new Set((data || []).map((r: any) => r.lead_id)));
        });
    }
  }, [isGeschaeftsleitung, isControlling, user?.id, selectedLead?.id]);

  const queueLeads = useMemo(() => {
    if (isGeschaeftsleitung) {
      // GL sees only leads that are in their own approval stage
      return leads.filter(l =>
        l.lifecycle === 'active'
        && ['controlling_approved','management_review'].includes(l.status)
        && !myDecidedLeadIds.has(l.id)
      );
    }
    if (isHR) {
      return leads.filter(l =>
        l.lifecycle === 'active'
        && ['management_approved','hr_processing','hr_pending'].includes(l.status)
      );
    }
    return leads.filter(l =>
      l.lifecycle === 'active'
      && l.status === 'ready_for_controlling'
      && !l.controllingQueryOpen
      && !myDecidedLeadIds.has(l.id)
    );
  }, [leads, isControlling, isGeschaeftsleitung, isHR, myDecidedLeadIds]);

  const currentIndex = useMemo(() => selectedLead ? queueLeads.findIndex(l => l.id === selectedLead.id) : -1, [selectedLead, queueLeads]);
  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex >= 0 && currentIndex < queueLeads.length - 1;

  useEffect(() => {
    if (!selectedLead) return;
    setAssessmentLoading(true);
    (async () => {
      const [assessRes, insRes, docsRes, wizRes, persRes, mgmtRes] = await Promise.all([
        supabase.from('assessment_results').select('*').eq('lead_id', selectedLead.id).order('completed_at', { ascending: false }).limit(1),
        supabase.from('insights_requests').select('status').eq('lead_id', selectedLead.id).order('created_at', { ascending: false }).limit(1),
        supabase.from('document_uploads').select('id, file_name, file_type, file_size, file_path, uploaded_at').eq('lead_id', selectedLead.id),
        supabase.from('status_wizard_results').select('wizard_type, answers').eq('lead_id', selectedLead.id).order('created_at', { ascending: false }),
        supabase.from('lead_personal_data').select('data, version, updated_at').eq('lead_id', selectedLead.id).maybeSingle(),
        supabase.from('lead_management_approvals').select('decision').eq('lead_id', selectedLead.id),
      ]);
      const decisions = (mgmtRes.data as { decision: string }[] | null) || [];
      setGlDecisions({
        approved: decisions.filter(d => d.decision === 'approved').length,
        rejected: decisions.filter(d => d.decision === 'rejected').length,
      });
      setAssessment(assessRes.data?.[0] as unknown as AssessmentData ?? null);
      setAssessmentLoading(false);
      setInsightsStatus(insRes.data?.[0]?.status === 'completed' ? 'Abgeschlossen' : 'Ausstehend');
      setDocsCount(docsRes.data?.length ?? 0);
      setDocumentUploads(docsRes.data ?? []);
      const ctrlResult = wizRes.data?.find((w: any) => w.wizard_type === 'controlling_approval');
      setControllingDecision(ctrlResult ? 'Freigegeben' : (isGeschaeftsleitung || isHR ? 'Freigegeben (auto)' : '—'));
      const prow = persRes.data as { data?: PersonnelData; version?: number; updated_at?: string } | null;
      if (prow && (prow.version ?? 0) > 0) {
        setPersonnelComplete(Object.keys(validatePersonnel(prow.data ?? {})).length === 0);
        setPersonnelMeta({ version: prow.version ?? 0, updated_at: prow.updated_at ?? null });
        setPersonnelData(prow.data ?? null);
      } else {
        setPersonnelComplete(false);
        setPersonnelMeta(null);
        setPersonnelData(null);
      }
    })();
  }, [selectedLead?.id]);


  useEffect(() => {
    if (!selectedLead?.position) { setCareerPlan(null); return; }
    supabase.from('career_plans').select('*').eq('is_active', true)
      .then(({ data }) => {
        const match = (data as unknown as CareerPlan[] | null)?.find(p =>
          selectedLead.position.toLowerCase().includes(p.position.toLowerCase()) ||
          p.position.toLowerCase().includes(selectedLead.position.toLowerCase())
        );
        setCareerPlan(match ?? null);
      });
  }, [selectedLead?.position]);

  const approvalActivities = useMemo(() => {
    if (!selectedLead) return [];
    return activities.filter(a => a.leadId === selectedLead.id && a.type === 'status_change' &&
      (a.description.includes('Controlling') || a.description.includes('Management') || a.description.includes('HR') || a.description.includes('Freigegeben') || a.description.includes('Abgelehnt')));
  }, [selectedLead, activities]);

  const allLeadActivities = useMemo(() => {
    if (!selectedLead) return [];
    return activities
      .filter(a => a.leadId === selectedLead.id)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [selectedLead, activities]);

  function computeAge(birth?: string): number | null {
    if (!birth) return null;
    const d = new Date(birth);
    if (Number.isNaN(d.getTime())) return null;
    const now = new Date();
    let age = now.getFullYear() - d.getFullYear();
    const m = now.getMonth() - d.getMonth();
    if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age--;
    return age >= 0 && age < 120 ? age : null;
  }

  async function previewDocument(doc: any) {
    setPreviewDoc(doc);
    setPreviewLoading(true);
    setPreviewUrl(null);
    const { data, error } = await supabase.storage.from('lead-documents').createSignedUrl(doc.file_path, 3600);
    if (error || !data?.signedUrl) {
      toast({ title: 'Vorschau fehlgeschlagen', description: error?.message || 'Datei nicht verfügbar', variant: 'destructive' });
      setPreviewDoc(null);
      setPreviewLoading(false);
      return;
    }
    setPreviewUrl(data.signedUrl);
    setPreviewLoading(false);
  }

  function closePreview() {
    setPreviewDoc(null);
    setPreviewUrl(null);
    setPreviewLoading(false);
  }

  function isPreviewable(fileName: string): boolean {
    const l = fileName.toLowerCase();
    return l.endsWith('.pdf') || l.endsWith('.jpg') || l.endsWith('.jpeg') || l.endsWith('.png') || l.endsWith('.gif') || l.endsWith('.webp') || l.endsWith('.svg');
  }

  async function downloadDocument(doc: any) {
    const { data, error } = await supabase.storage.from('lead-documents').download(doc.file_path);
    if (error || !data) {
      toast({ title: 'Download fehlgeschlagen', description: error?.message || 'Datei nicht verfügbar', variant: 'destructive' });
      return;
    }
    const url = URL.createObjectURL(data);
    const a = document.createElement('a');
    a.href = url; a.download = doc.file_name || 'dokument';
    document.body.appendChild(a); a.click(); a.remove();
    URL.revokeObjectURL(url);
  }

  async function downloadAllDocuments() {
    if (!documentUploads.length || !selectedLead) return;
    setDownloadingAll(true);
    try {
      const zip = new JSZip();
      const used = new Set<string>();
      await Promise.all(documentUploads.map(async (doc: any) => {
        const { data, error } = await supabase.storage.from('lead-documents').download(doc.file_path);
        if (error || !data) return;
        let name = doc.file_name || doc.file_path.split('/').pop() || 'datei';
        let n = name; let i = 1;
        while (used.has(n)) { const dot = name.lastIndexOf('.'); n = dot > 0 ? `${name.slice(0, dot)} (${i})${name.slice(dot)}` : `${name} (${i})`; i++; }
        used.add(n);
        zip.file(n, data);
      }));
      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Dokumente_${(selectedLead.name || selectedLead.id).replace(/[^\w.-]+/g, '_')}.zip`;
      document.body.appendChild(a); a.click(); a.remove();
      URL.revokeObjectURL(url);
    } catch (e: any) {
      toast({ title: 'ZIP-Erstellung fehlgeschlagen', description: e?.message ?? String(e), variant: 'destructive' });
    } finally {
      setDownloadingAll(false);
    }
  }


  if (!selectedLead) return null;

  const employee = employees.find(e => e.id === selectedLead.employeeId);
  const agency = agencies.find(a => a.id === selectedLead.agencyId);
  const roleLabel = isControlling ? 'Controlling' : isGeschaeftsleitung ? 'Geschäftsleitung' : 'HR';
  const roleColor = isControlling ? 'text-cyan-700' : isGeschaeftsleitung ? 'text-purple-700' : 'text-teal-700';
  const roleBgColor = isControlling ? 'bg-cyan-50 border-cyan-200' : isGeschaeftsleitung ? 'bg-purple-50 border-purple-200' : 'bg-teal-50 border-teal-200';
  const matchScore = assessment?.match_result?.score ?? null;
  const discType = assessment?.summary?.dominant_disc ?? '—';

  // PDF download
  async function handleDownloadPdf() {
    if (!assessment || !selectedLead) return;
    setGeneratingPdf(true);
    try {
      const letterhead = await loadLetterhead();
      const pdfData = assessmentToPdfData(assessment, selectedLead.name, selectedLead.position || '');
      generateAssessmentPdf(pdfData, letterhead);
    } catch(e) { console.error(e); }
    setGeneratingPdf(false);
  }

  // Radar data
  const discRadarData = assessment ? Object.entries(assessment.disc_scores).map(([k, v]) => ({ dimension: discLabels[k] || k, value: v })) : [];
  const motivatorRadarData = assessment ? Object.entries(assessment.motivator_scores).map(([k, v]) => ({ dimension: motivatorLabels[k] || k, value: v })) : [];
  const matchLevel = assessment ? (matchLevelConfig[assessment.match_result.level] || matchLevelConfig.conditional) : null;
  const rec = assessment ? (recConfig[assessment.recommendation] || recConfig.weiter_pruefen) : null;

  return (
    <>
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="border-b px-5 py-3 flex items-center gap-4 shrink-0 bg-card">
          <div className="flex items-center gap-1">
            <button onClick={() => { if (hasPrev) setSelectedLead(queueLeads[currentIndex - 1]); }} disabled={!hasPrev}
              className="flex h-7 w-7 items-center justify-center rounded-lg border bg-background text-muted-foreground hover:bg-muted disabled:opacity-25 transition-colors">
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <button onClick={() => { if (hasNext) setSelectedLead(queueLeads[currentIndex + 1]); }} disabled={!hasNext}
              className="flex h-7 w-7 items-center justify-center rounded-lg border bg-background text-muted-foreground hover:bg-muted disabled:opacity-25 transition-colors">
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
            {currentIndex >= 0 && <span className="ml-1 text-xs text-muted-foreground tabular-nums">{currentIndex + 1}/{queueLeads.length}</span>}
          </div>
          <div className="h-5 w-px bg-border" />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className={cn("shrink-0 text-xl font-bold", selectedLead.salutation === 'Frau' ? "text-pink-500" : "text-blue-500")}>
                {selectedLead.salutation === 'Frau' ? '♀' : '♂'}
              </span>
              <h2 className="text-lg font-bold tracking-tight truncate">{selectedLead.name}</h2>
              <LeadStatusBadge status={selectedLead.status} />
              <SourceBadge source={selectedLead.source} />
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">{selectedLead.position || 'Keine Position'} • {selectedLead.plz} {selectedLead.city}</p>
          </div>
          <div className={cn("shrink-0 rounded-lg border px-3 py-1.5 text-xs font-bold mr-10", roleBgColor, roleColor)}>
            <Shield className="h-3 w-3 inline mr-1" />{roleLabel}-Ansicht
          </div>
        </div>

        {/* Tabs */}
        <div className="flex-1 overflow-hidden">
          <Tabs defaultValue="overview" className="flex flex-col h-full">
            <div className="border-b px-5 pt-2 shrink-0 bg-card">
              <TabsList className="bg-transparent gap-1 h-auto p-0">
                <TabsTrigger value="overview" className="rounded-t-lg rounded-b-none border border-b-0 data-[state=active]:bg-background data-[state=active]:shadow-none px-4 py-2 text-xs">
                  <BarChart3 className="h-3.5 w-3.5 mr-1.5" />Übersicht
                </TabsTrigger>
                <TabsTrigger value="insights" className="rounded-t-lg rounded-b-none border border-b-0 data-[state=active]:bg-background data-[state=active]:shadow-none px-4 py-2 text-xs">
                  <Brain className="h-3.5 w-3.5 mr-1.5" />Insights & DISC
                </TabsTrigger>
                <TabsTrigger value="documents" className="rounded-t-lg rounded-b-none border border-b-0 data-[state=active]:bg-background data-[state=active]:shadow-none px-4 py-2 text-xs">
                  <FileText className="h-3.5 w-3.5 mr-1.5" />Dokumente ({docsCount})
                </TabsTrigger>
                <TabsTrigger value="personnel" className="rounded-t-lg rounded-b-none border border-b-0 data-[state=active]:bg-background data-[state=active]:shadow-none px-4 py-2 text-xs">
                  <UserSquare2 className="h-3.5 w-3.5 mr-1.5" />Personalien
                </TabsTrigger>
                {isHR && (
                  <TabsTrigger value="appointments" className="rounded-t-lg rounded-b-none border border-b-0 data-[state=active]:bg-background data-[state=active]:shadow-none px-4 py-2 text-xs">
                    <Calendar className="h-3.5 w-3.5 mr-1.5" />Termine ({leadAppointments.length})
                  </TabsTrigger>
                )}
                <TabsTrigger value="history" className="rounded-t-lg rounded-b-none border border-b-0 data-[state=active]:bg-background data-[state=active]:shadow-none px-4 py-2 text-xs">
                  <Clock className="h-3.5 w-3.5 mr-1.5" />Verlauf
                </TabsTrigger>

              </TabsList>
            </div>

            {/* ─── TAB: Übersicht ─── */}
            <TabsContent value="overview" className="flex-1 overflow-y-auto p-5 mt-0">
              <div className="max-w-6xl mx-auto space-y-5">
                {(() => {
                  const leadInfoCard = (
                    <div className="rounded-xl border bg-card p-4">
                      <h3 className="text-sm font-semibold mb-3 flex items-center gap-2"><User className="h-4 w-4 text-primary" /> Lead-Kurzinfo</h3>
                      <div className="grid grid-cols-2 gap-3">
                        {(() => {
                          const age = computeAge((selectedLead as any).birthDate);
                          const birthVal = (selectedLead as any).birthDate
                            ? `${new Date((selectedLead as any).birthDate).toLocaleDateString('de-CH')}${age !== null ? ` (${age} J.)` : ''}`
                            : '';
                          return [
                            { icon: Mail, label: 'E-Mail', value: selectedLead.email, hide: isControlling },
                            { icon: Phone, label: 'Telefon', value: selectedLead.phone, hide: isControlling },
                            { icon: Cake, label: 'Geburtsdatum', value: birthVal },
                            { icon: Briefcase, label: 'Position', value: selectedLead.position },
                            { icon: MapPin, label: 'Standort', value: `${selectedLead.plz} ${selectedLead.city}`.trim() },
                            { icon: Calendar, label: 'Leaddatum', value: new Date(selectedLead.createdAt).toLocaleDateString('de-CH') },
                            { icon: User, label: 'Betreuer', value: employee?.name || '—' },
                            { icon: Building2, label: 'Agentur', value: agency?.name || '—' },
                          ].filter(i => !i.hide).map(item => (
                            <div key={item.label} className="rounded-lg bg-muted/40 p-2.5">
                              <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-0.5"><item.icon className="h-3 w-3" />{item.label}</div>
                              <p className={cn("text-sm font-medium truncate", !item.value?.trim() && "text-muted-foreground italic")}>{item.value?.trim() || '—'}</p>
                            </div>
                          ));
                        })()}
                      </div>
                    </div>
                  );

                  const statsCard = (
                    <div className="space-y-3">
                      <div className="rounded-xl border p-4 text-center">
                        <BarChart3 className="h-6 w-6 text-emerald-600 mx-auto mb-1" />
                        <p className="text-2xl font-bold">{matchScore !== null ? `${matchScore}%` : '—'}</p>
                        <p className="text-xs text-muted-foreground">Match Score</p>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        <div className="rounded-lg border p-2.5 text-center">
                          <Brain className="h-4 w-4 text-violet-600 mx-auto mb-0.5" />
                          <p className={cn("text-[11px] font-bold", insightsStatus === 'Abgeschlossen' ? 'text-emerald-700' : 'text-amber-600')}>{insightsStatus}</p>
                          <p className="text-[9px] text-muted-foreground">Insights</p>
                        </div>
                        <div className="rounded-lg border p-2.5 text-center">
                          <Brain className="h-4 w-4 text-indigo-600 mx-auto mb-0.5" />
                          <p className="text-[11px] font-bold">{discType}</p>
                          <p className="text-[9px] text-muted-foreground">DISC</p>
                        </div>
                        <div className="rounded-lg border p-2.5 text-center">
                          <Upload className="h-4 w-4 text-blue-600 mx-auto mb-0.5" />
                          <p className="text-[11px] font-bold">{docsCount}</p>
                          <p className="text-[9px] text-muted-foreground">Docs</p>
                        </div>
                      </div>
                    </div>
                  );

                  if (isGeschaeftsleitung || isHR) {
                    // Freigaben links, Lead-Kurzinfo rechts
                    return (
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
                        <div className="space-y-3">
                          <PendingApprovalsPanel
                            leadId={selectedLead.id}
                            leadStatus={selectedLead.status}
                            leadUpdatedAt={selectedLead.updatedAt}
                            leadCreatedAt={selectedLead.createdAt}
                          />
                          {isGeschaeftsleitung && (
                            <ManagementApprovalPanel
                              leadId={selectedLead.id}
                              leadStatus={selectedLead.status}
                              leadName={selectedLead.name}
                            />
                          )}
                        </div>
                        <div className="space-y-5">
                          {leadInfoCard}
                          {statsCard}
                        </div>
                      </div>
                    );
                  }

                  // Default: Kurzinfo + Stats nebeneinander
                  return (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                      <div className="lg:col-span-2">{leadInfoCard}</div>
                      {statsCard}
                    </div>
                  );
                })()}


                {/* Karriereplan inline */}
                {careerPlan && (
                  <div className="rounded-xl border bg-card p-4">
                    <h3 className="text-sm font-semibold mb-3 flex items-center gap-2"><GraduationCap className="h-4 w-4 text-amber-600" /> SSM Karriereplan – {careerPlan.position}</h3>
                    <div className="space-y-2">
                      {careerPlan.levels.map((level, i) => (
                        <div key={i} className="rounded-lg border p-3">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-bold flex items-center gap-1.5"><Award className="h-3.5 w-3.5 text-amber-600" />{level.name}</span>
                            <span className="text-xs font-medium rounded-full bg-amber-100 text-amber-800 px-2 py-0.5">{level.scorePoints} Score-Punkte</span>
                          </div>
                          <div className="grid grid-cols-2 gap-2 text-xs">
                            <div className="rounded bg-muted/40 p-2"><span className="text-muted-foreground">Fixlohn:</span> <span className="font-medium">CHF {level.fixSalary.toLocaleString('de-CH')}</span></div>
                            <div className="rounded bg-muted/40 p-2"><span className="text-muted-foreground">Spesen:</span> <span className="font-medium">CHF {level.expenses.toLocaleString('de-CH')}</span></div>
                          </div>
                          {level.requirements.length > 0 && (
                            <div className="mt-2 text-xs text-muted-foreground"><span className="font-medium">Anforderungen:</span> {level.requirements.join(' • ')}</div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Einstellungs-Readiness */}
                <div>
                  <h3 className="text-sm font-semibold mb-2 flex items-center gap-2"><Sparkles className="h-4 w-4 text-emerald-600" /> Einstellungs-Readiness</h3>
                  <LeadHiringReadiness leadId={selectedLead.id} />
                </div>



                {/* Action – nicht für GL (Entscheidung erfolgt inline im Geschäftsleitung-Panel oben) */}
                {!isGeschaeftsleitung && (() => {
                  const canControllingAct = isControlling && selectedLead.status === 'ready_for_controlling';
                  const canHrAct = isHR && (selectedLead.status === 'hr_processing' || selectedLead.status === 'hr_pending');
                  const waitingReason =
                    isHR && !canHrAct
                      ? (selectedLead.status === 'ready_for_controlling'
                          ? 'Warten auf Controlling-Freigabe. Onboarding ist erst möglich, sobald Controlling und Geschäftsleitung freigegeben haben.'
                          : 'Warten auf Geschäftsleitung-Freigabe. Onboarding wird freigeschaltet, sobald alle GL-Stimmen vorliegen.')
                      : null;
                  return (
                    <div className="rounded-xl border-2 border-primary/20 bg-primary/5 p-5">
                      {isControlling && (
                        <div className="text-center">
                          <p className="text-sm text-muted-foreground mb-3">
                            {canControllingAct ? 'Prüfen Sie Insights, Matching und Dokumente und treffen Sie Ihre Entscheidung.' : 'Lead wurde bereits von Controlling bearbeitet.'}
                          </p>
                          {canControllingAct ? (
                            <button onClick={() => setWizardOpen(true)}
                              className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-bold text-primary-foreground hover:opacity-90 transition-opacity shadow-sm">
                              <ClipboardCheck className="h-4 w-4" /> Controlling Prüfung starten
                            </button>
                          ) : (
                            <div className="inline-flex items-center gap-2 rounded-xl bg-muted px-6 py-3 text-sm font-semibold text-muted-foreground border">
                              <Clock className="h-4 w-4" /> Aktion gesperrt
                            </div>
                          )}
                        </div>
                      )}
                      {isHR && !canHrAct && (
                        <div className="text-center">
                          <p className="text-sm text-muted-foreground mb-3">{waitingReason}</p>
                          <div className="inline-flex items-center gap-2 rounded-xl bg-muted px-6 py-3 text-sm font-semibold text-muted-foreground border">
                            <Clock className="h-4 w-4" /> Aktion gesperrt
                          </div>
                        </div>
                      )}
                      {isHR && canHrAct && (() => {
                        const splitGl = glDecisions.approved > 0 && glDecisions.rejected > 0;
                        return (
                        <div>
                          <p className="text-sm font-semibold mb-1 flex items-center gap-2"><UserCheck className="h-4 w-4 text-primary" /> HR-Entscheidung</p>
                          <p className="text-xs text-muted-foreground mb-3">
                            Bestätigen Sie die Einstellung sobald alle Unterlagen vollständig sind. Fehlen noch Dokumente, senden Sie den Lead mit einer Begründung zurück an den zuständigen Mitarbeiter – der Prozess startet danach <span className="font-semibold">nicht</span> erneut über Controlling/GL.
                          </p>
                          {splitGl && (
                            <div className="mb-3 rounded-lg bg-amber-50 border-2 border-amber-300 px-3 py-2.5 text-xs text-amber-900 flex items-start gap-2">
                              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-amber-700" />
                              <div>
                                <p className="font-bold mb-0.5">⚠️ Geteilte Geschäftsleitungs-Entscheidung ({glDecisions.approved} Freigabe / {glDecisions.rejected} Ablehnung)</p>
                                <p>Bitte kontaktiere <span className="font-semibold">beide Mitglieder der Geschäftsleitung</span>, um das weitere Vorgehen abzustimmen. Anschliessend kannst du den Lead <span className="font-semibold">einstellen</span> oder <span className="font-semibold">komplett ablehnen</span>.</p>
                              </div>
                            </div>
                          )}
                          {selectedLead.status === 'hr_pending' && (
                            <div className="mb-3 rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-800">
                              ⚠️ Aktuell auf "HR Pendent" – warte auf Nachreichung durch den Mitarbeiter.
                            </div>
                          )}
                          <div className="flex flex-wrap gap-2">
                            <Button onClick={() => setHireConfirmOpen(true)} disabled={hireGates.lockHire} title={hireGates.lockHire ? 'Erst Bewertung Vertrag (Step 5) vollständig abschliessen' : undefined} className="bg-emerald-600 hover:bg-emerald-700 text-white">
                              <CheckCircle2 className="h-4 w-4" /> Eingestellt bestätigen
                            </Button>
                            <Button variant="outline" onClick={() => { setPendingReason(''); setPendingOpen(true); }}
                              className="border-amber-300 text-amber-800 hover:bg-amber-50">
                              <Clock className="h-4 w-4" /> Auf Pendent setzen
                            </Button>
                            {splitGl && (
                              <Button variant="outline" onClick={() => { setRejectReason(''); setRejectOpen(true); }}
                                className="border-red-300 text-red-700 hover:bg-red-50">
                                <XCircle className="h-4 w-4" /> Ablehnen
                              </Button>
                            )}
                          </div>
                        </div>
                        );
                      })()}
                    </div>
                  );
                })()}
              </div>
            </TabsContent>

            {/* ─── TAB: Insights & DISC – Two-column layout ─── */}
            <TabsContent value="insights" className="flex-1 overflow-y-auto p-5 mt-0">
              {assessmentLoading ? (
                <div className="flex items-center justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
              ) : !assessment ? (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <Brain className="h-12 w-12 text-muted-foreground/30 mb-3" />
                  <p className="text-sm font-medium">Assessment ausstehend</p>
                  <p className="text-xs text-muted-foreground mt-1">Für diesen Kandidaten liegt noch kein Assessment vor.</p>
                </div>
              ) : (
                <div className="max-w-5xl mx-auto space-y-5">
                  {/* Top: Summary + Download */}
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-100 border border-orange-200 shrink-0">
                        <Brain className="h-5 w-5 text-orange-600" />
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold">{assessment.summary.headline}</h4>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          Abgeschlossen am {new Date(assessment.completed_at).toLocaleDateString('de-CH', { day: '2-digit', month: 'long', year: 'numeric' })}
                        </p>
                      </div>
                    </div>
                    <button onClick={handleDownloadPdf} disabled={generatingPdf}
                      className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium hover:bg-muted transition-colors disabled:opacity-50 shrink-0">
                      {generatingPdf ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
                      Report drucken / PDF
                    </button>
                  </div>

                  {/* Description */}
                  <div className="rounded-xl border bg-muted/30 p-4">
                    <p className="text-xs leading-relaxed text-muted-foreground">{assessment.summary.description}</p>
                  </div>

                  {/* ── Personality Profile (ADD-ONLY) ── */}
                  <PersonalityProfile data={{ ...(assessment as any), match_interpretation: (assessment as any).raw_ai_response?.match_interpretation }} />

                  {/* Row 1: Match + Recommendation + Scores */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    <div className={cn("rounded-xl border p-4", matchLevel?.bg)}>
                      <p className="text-xs font-medium text-muted-foreground mb-1">Match Score</p>
                      <div className="flex items-baseline gap-2">
                        <span className="text-3xl font-bold">{assessment.match_result.score}</span>
                        <span className="text-xs text-muted-foreground">/100</span>
                      </div>
                      <p className={cn("text-xs font-semibold mt-1", matchLevel?.color)}>{matchLevel?.emoji} {matchLevel?.label}</p>
                    </div>
                    <div className={cn("rounded-xl border p-4", rec?.bg)}>
                      <p className="text-xs font-medium text-muted-foreground mb-1">Empfehlung</p>
                      <p className={cn("text-lg font-bold", rec?.color)}>{rec?.label}</p>
                    </div>
                    <div className="rounded-xl border p-4">
                      <p className="text-xs font-medium text-muted-foreground mb-2">Dominante Profile</p>
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl text-white font-bold text-lg" style={{ backgroundColor: discColors[assessment.summary.dominant_disc] || '#6B7280' }}>
                          {assessment.summary.dominant_disc}
                        </div>
                        <div>
                          <p className="text-sm font-semibold">{discLabels[assessment.summary.dominant_disc]}</p>
                          <p className="text-[10px] text-muted-foreground capitalize">Motivator: {motivatorLabels[assessment.summary.dominant_motivator] || assessment.summary.dominant_motivator}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Row 2: Left = DISC + Motivators Radar, Right = Performance Scores */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {/* Left: Radar Charts */}
                    <div className="space-y-4">
                      <div className="rounded-xl border p-4">
                        <p className="text-xs font-semibold mb-2">DISC Verhaltensanalyse</p>
                        <div className="h-[200px]">
                          <ResponsiveContainer width="100%" height="100%">
                            <RadarChart data={discRadarData} cx="50%" cy="50%" outerRadius="70%">
                              <PolarGrid stroke="hsl(var(--border))" />
                              <PolarAngleAxis dataKey="dimension" tick={{ fontSize: 11 }} />
                              <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                              <Radar name="DISC" dataKey="value" stroke="#dc2626" fill="#dc2626" fillOpacity={0.2} strokeWidth={2} />
                            </RadarChart>
                          </ResponsiveContainer>
                        </div>
                        {/* DISC bars */}
                        <div className="grid grid-cols-4 gap-2 mt-3">
                          {(['D', 'I', 'S', 'C'] as const).map(k => {
                            const val = assessment.disc_scores[k] || 0;
                            return (
                              <div key={k} className="text-center">
                                <div className="h-12 flex items-end justify-center mb-1">
                                  <div className="w-5 rounded-t" style={{ height: `${Math.max(val, 5)}%`, backgroundColor: discColors[k] }} />
                                </div>
                                <p className="text-xs font-bold" style={{ color: discColors[k] }}>{val}%</p>
                                <p className="text-[9px] text-muted-foreground">{discLabels[k]}</p>
                              </div>
                            );
                          })}
                        </div>
                        {assessment.report_sections.disc_analysis && (
                          <p className="text-xs text-muted-foreground leading-relaxed mt-3 border-t pt-3">{assessment.report_sections.disc_analysis}</p>
                        )}
                      </div>

                      <div className="rounded-xl border p-4">
                        <p className="text-xs font-semibold mb-2">Motivatoren Analyse</p>
                        <div className="h-[200px]">
                          <ResponsiveContainer width="100%" height="100%">
                            <RadarChart data={motivatorRadarData} cx="50%" cy="50%" outerRadius="70%">
                              <PolarGrid stroke="hsl(var(--border))" />
                              <PolarAngleAxis dataKey="dimension" tick={{ fontSize: 9 }} />
                              <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                              <Radar name="Motivatoren" dataKey="value" stroke="#8B5CF6" fill="#8B5CF6" fillOpacity={0.2} strokeWidth={2} />
                            </RadarChart>
                          </ResponsiveContainer>
                        </div>
                        <div className="space-y-1.5 mt-3">
                          {Object.entries(assessment.motivator_scores).sort(([,a],[,b]) => (b as number) - (a as number)).map(([k, v]) => (
                            <div key={k} className="flex items-center gap-2">
                              <span className="text-[10px] w-28 text-muted-foreground">{motivatorLabels[k] || k}</span>
                              <div className="flex-1 h-2 rounded-full bg-muted">
                                <div className="h-2 rounded-full" style={{ width: `${v}%`, backgroundColor: motivatorColors[k] || '#6B7280' }} />
                              </div>
                              <span className="text-[10px] font-bold w-8 text-right">{v as number}%</span>
                            </div>
                          ))}
                        </div>
                        {assessment.report_sections.motivator_analysis && (
                          <p className="text-xs text-muted-foreground leading-relaxed mt-3 border-t pt-3">{assessment.report_sections.motivator_analysis}</p>
                        )}
                      </div>
                    </div>

                    {/* Right: Performance + Stärken/Risiken + Kommunikation */}
                    <div className="space-y-4">
                      {/* Performance Scores */}
                      <div className="rounded-xl border p-4">
                        <p className="text-xs font-semibold mb-3">Performance Scores</p>
                        <div className="space-y-3">
                          {scoreConfig.map(s => {
                            const val = (assessment.scores as any)[s.key] || 0;
                            const Icon = s.icon;
                            return (
                              <div key={s.key}>
                                <div className="flex items-center justify-between mb-1">
                                  <div className="flex items-center gap-2">
                                    <Icon className="h-3.5 w-3.5" style={{ color: s.color }} />
                                    <span className="text-xs font-medium">{s.label}</span>
                                  </div>
                                  <span className="text-xs font-bold">{val}%</span>
                                </div>
                                <div className="h-2.5 rounded-full bg-muted overflow-hidden">
                                  <div className="h-full rounded-full transition-all duration-700" style={{ width: `${val}%`, backgroundColor: s.color }} />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Strengths + Risks */}
                      <div className="grid grid-cols-2 gap-3">
                        <div className="rounded-xl border p-4">
                          <p className="text-xs font-semibold flex items-center gap-1 mb-2"><ThumbsUp className="h-3.5 w-3.5 text-emerald-600" /> Stärken</p>
                          <ul className="space-y-1">
                            {assessment.match_result.strengths?.map((s, i) => (
                              <li key={i} className="text-[11px] text-muted-foreground flex items-start gap-1.5">
                                <span className="text-emerald-500 mt-0.5">•</span>{s}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div className="rounded-xl border p-4">
                          <p className="text-xs font-semibold flex items-center gap-1 mb-2"><AlertTriangle className="h-3.5 w-3.5 text-amber-600" /> Risiken</p>
                          <ul className="space-y-1">
                            {assessment.match_result.risks?.map((r, i) => (
                              <li key={i} className="text-[11px] text-muted-foreground flex items-start gap-1.5">
                                <span className="text-amber-500 mt-0.5">•</span>{r}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      {/* Communication Guidelines */}
                      {(assessment.report_sections.communication_do?.length > 0 || assessment.report_sections.communication_dont?.length > 0) && (
                        <div className="rounded-xl border p-4">
                          <p className="text-xs font-semibold mb-2">Kommunikations-Guidelines</p>
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <p className="text-[10px] font-semibold text-emerald-700 mb-1">✅ DO</p>
                              <ul className="space-y-0.5">
                                {assessment.report_sections.communication_do?.map((s: string, i: number) => (
                                  <li key={i} className="text-[10px] text-muted-foreground">• {s}</li>
                                ))}
                              </ul>
                            </div>
                            <div>
                              <p className="text-[10px] font-semibold text-red-700 mb-1">❌ DON'T</p>
                              <ul className="space-y-0.5">
                                {assessment.report_sections.communication_dont?.map((s: string, i: number) => (
                                  <li key={i} className="text-[10px] text-muted-foreground">• {s}</li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Strengths Profile */}
                      {assessment.report_sections.strengths_profile?.length > 0 && (
                        <div className="rounded-xl border p-4">
                          <p className="text-xs font-semibold mb-2">Stärkenprofil</p>
                          <ul className="space-y-1">
                            {assessment.report_sections.strengths_profile.map((s: string, i: number) => (
                              <li key={i} className="text-[11px] flex items-start gap-2">
                                <Award className="h-3.5 w-3.5 text-emerald-500 mt-0.5 shrink-0" />
                                <span className="text-muted-foreground">{s}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Improvement Areas */}
                      {assessment.report_sections.improvement_areas?.length > 0 && (
                        <div className="rounded-xl border p-4">
                          <p className="text-xs font-semibold mb-2">Verbesserungsbereiche</p>
                          <ul className="space-y-1">
                            {assessment.report_sections.improvement_areas.map((s: string, i: number) => (
                              <li key={i} className="text-[11px] flex items-start gap-2">
                                <Target className="h-3.5 w-3.5 text-amber-500 mt-0.5 shrink-0" />
                                <span className="text-muted-foreground">{s}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Row 3: Bottom full-width sections */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {assessment.report_sections.integration && (
                      <div className="rounded-xl border p-4">
                        <p className="text-xs font-semibold mb-2">Integration Verhalten + Motivatoren</p>
                        <p className="text-xs text-muted-foreground leading-relaxed">{assessment.report_sections.integration}</p>
                      </div>
                    )}
                    {assessment.report_sections.natural_vs_adapted && (
                      <div className="rounded-xl border p-4">
                        <p className="text-xs font-semibold mb-2">Natürlicher vs. Adaptierter Stil</p>
                        <p className="text-xs text-muted-foreground leading-relaxed">{assessment.report_sections.natural_vs_adapted}</p>
                      </div>
                    )}
                  </div>
                  {assessment.report_sections.company_value && (
                    <div className="rounded-xl border p-4">
                      <p className="text-xs font-semibold mb-2">Wert für das Unternehmen</p>
                      <p className="text-xs text-muted-foreground leading-relaxed">{assessment.report_sections.company_value}</p>
                    </div>
                  )}
                </div>
              )}
            </TabsContent>

            {/* ─── TAB: Dokumente ─── */}
            <TabsContent value="documents" className="flex-1 overflow-y-auto p-5 mt-0">
              <div className="max-w-3xl mx-auto space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-sm font-semibold flex items-center gap-2"><FileText className="h-4 w-4 text-primary" /> Hochgeladene Dokumente</h3>
                  {isHR && documentUploads.length > 0 && (
                    <button
                      onClick={downloadAllDocuments}
                      disabled={downloadingAll}
                      className="inline-flex items-center gap-1.5 rounded-md border bg-primary text-primary-foreground px-3 py-1.5 text-xs font-medium hover:opacity-90 disabled:opacity-50">
                      {downloadingAll ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
                      Alle als ZIP
                    </button>
                  )}
                </div>
                {documentUploads.length === 0 ? (
                  <div className="text-center py-12">
                    <FileText className="h-10 w-10 text-muted-foreground/40 mx-auto mb-3" />
                    <p className="text-sm text-muted-foreground">Keine Dokumente vorhanden</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {documentUploads.map((doc: any) => {
                      const isInsightR4 = (doc.file_type || '').toLowerCase() === 'insight_r4'
                        || /insight.*r4/i.test(doc.file_name || '');
                      const canPreview = !!doc.file_path && isPreviewable(doc.file_name || '');
                      return (
                        <div key={doc.id} className={cn(
                          "flex items-center justify-between rounded-lg border p-3",
                          isInsightR4 && "border-violet-300 bg-violet-50 dark:bg-violet-950/30 dark:border-violet-800",
                        )}>
                          <div className="flex items-center gap-3 min-w-0">
                            <FileText className={cn("h-4 w-4 shrink-0", isInsightR4 ? "text-violet-600" : "text-blue-600")} />
                            <div className="min-w-0">
                              <p className="text-sm font-medium truncate flex items-center gap-2">
                                {doc.file_name}
                                {isInsightR4 && <span className="rounded-full bg-violet-100 text-violet-700 px-2 py-0.5 text-[10px] font-semibold border border-violet-200">Insight R4</span>}
                              </p>
                              <p className="text-xs text-muted-foreground">{doc.file_type} • {(doc.file_size / 1024).toFixed(0)} KB • {new Date(doc.uploaded_at).toLocaleDateString('de-CH')}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            {canPreview && (
                              <button onClick={() => previewDocument(doc)}
                                className="inline-flex items-center gap-1 rounded-md border bg-background px-2.5 py-1 text-xs font-medium hover:bg-muted">
                                <Eye className="h-3.5 w-3.5" /> Vorschau
                              </button>
                            )}
                            {(isHR || isControlling || isGeschaeftsleitung) && (
                              <button onClick={() => downloadDocument(doc)}
                                className="inline-flex items-center gap-1 rounded-md border bg-background px-2.5 py-1 text-xs font-medium hover:bg-muted">
                                <Download className="h-3.5 w-3.5" /> Download
                              </button>
                            )}
                            <span className="text-xs text-emerald-600 font-medium flex items-center gap-1"><CheckCircle2 className="h-3.5 w-3.5" /></span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </TabsContent>

            {/* ─── TAB: Personalien ─── */}
            <TabsContent value="personnel" className="flex-1 overflow-y-auto p-5 mt-0">
              <div className="max-w-3xl mx-auto space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-sm font-semibold flex items-center gap-2"><UserSquare2 className="h-4 w-4 text-primary" /> Personalien (Personalblatt)</h3>
                  {isHR && personnelData && (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openPersonnelPdf(personnelData, selectedLead.name, { position: selectedLead.position, agency: agency?.name })}
                        className="inline-flex items-center gap-1.5 rounded-md border bg-primary text-primary-foreground px-3 py-1.5 text-xs font-medium hover:opacity-90">
                        <FileText className="h-3.5 w-3.5" /> PDF erstellen
                      </button>
                      <button
                        onClick={() => downloadPersonnelCsv(personnelData, selectedLead.name)}
                        className="inline-flex items-center gap-1.5 rounded-md border bg-background px-3 py-1.5 text-xs font-medium hover:bg-muted">
                        <Download className="h-3.5 w-3.5" /> CSV exportieren
                      </button>
                    </div>
                  )}
                </div>
                <div className={cn(
                  "rounded-xl border p-5 flex items-center gap-4",
                  personnelComplete ? "border-emerald-200 bg-emerald-50 dark:bg-emerald-950/30" : "border-amber-200 bg-amber-50 dark:bg-amber-950/30",
                )}>
                  {personnelComplete
                    ? <CheckCircle2 className="h-8 w-8 text-emerald-600 shrink-0" />
                    : <AlertTriangle className="h-8 w-8 text-amber-600 shrink-0" />}
                  <div className="min-w-0">
                    <p className={cn("text-base font-bold", personnelComplete ? "text-emerald-700" : "text-amber-700")}>
                      {personnelComplete ? 'Personalien vollständig eingereicht' : 'Personalien unvollständig'}
                    </p>
                    {personnelMeta
                      ? <p className="text-xs text-muted-foreground mt-0.5">Version {personnelMeta.version} • Aktualisiert {personnelMeta.updated_at ? new Date(personnelMeta.updated_at).toLocaleString('de-CH') : '—'}</p>
                      : <p className="text-xs text-muted-foreground mt-0.5">Es wurden noch keine Personalien erfasst.</p>}
                  </div>
                </div>

                {isHR ? (
                  personnelData ? (
                    <div className="rounded-xl border bg-card p-4">
                      <PersonnelFormFields data={personnelData} onChange={() => {}} disabled />
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground">Es wurden noch keine Personalien-Daten erfasst.</p>
                  )
                ) : (
                  <p className="text-xs text-muted-foreground">
                    Aus Datenschutzgründen werden die detaillierten Personalien nicht in dieser Ansicht angezeigt.
                  </p>
                )}
              </div>
            </TabsContent>

            {/* ─── TAB: Termine (nur HR) ─── */}
            {isHR && (
              <TabsContent value="appointments" className="flex-1 overflow-y-auto p-5 mt-0">
                <div className="max-w-3xl mx-auto space-y-4">
                  <ContractAppointmentPanel leadId={selectedLead.id} mode="hr" />

                  <div className="space-y-2">
                    <h3 className="text-sm font-semibold flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-primary" /> Alle Termine des Kandidaten
                    </h3>
                    {leadAppointments.length === 0 ? (
                      <p className="text-sm text-muted-foreground py-6 text-center">Keine Termine vorhanden</p>
                    ) : leadAppointments.map(apt => {
                      const isPast = new Date(`${apt.date}T${apt.time || '00:00'}`) < new Date();
                      return (
                        <div key={apt.id} className={cn('rounded-lg border p-3', isPast ? 'bg-muted/30 opacity-70' : 'bg-card')}>
                          <p className="text-sm font-medium">{apt.title}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {new Date(apt.date).toLocaleDateString('de-CH', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' })}
                            {' • '}{apt.time} • {apt.duration} Min.
                            {apt.type === 'phone' ? ' • Telefon' : apt.type === 'video' ? ' • Video-Call' : ' • Vor Ort'}
                            {isPast ? ' • vergangen' : ''}
                          </p>
                          {apt.notes && <p className="text-xs text-muted-foreground mt-1">{apt.notes}</p>}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </TabsContent>
            )}

            {/* ─── TAB: Verlauf ─── */}
            <TabsContent value="history" className="flex-1 overflow-y-auto p-5 mt-0">
              <div className="max-w-3xl mx-auto space-y-2">
                <h3 className="text-sm font-semibold mb-3 flex items-center gap-2"><Clock className="h-4 w-4 text-primary" /> Aktivitäten-Verlauf</h3>
                {allLeadActivities.length === 0 ? (
                  <p className="text-sm text-muted-foreground py-8 text-center">Keine Aktivitäten vorhanden</p>
                ) : allLeadActivities.map(act => (
                  <div key={act.id} className="flex items-start gap-2.5 rounded-lg bg-muted/30 p-3 border">
                    <Clock className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm">{act.description}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        <span className="capitalize">{act.type.replace('_', ' ')}</span> • {act.user} • {new Date(act.timestamp).toLocaleString('de-CH')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Document Preview Dialog */}
      <Dialog open={!!previewDoc} onOpenChange={(o) => !o && closePreview()}>
        <DialogContent className="max-w-5xl h-[85vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="text-base truncate">{previewDoc?.file_name}</DialogTitle>
          </DialogHeader>
          <div className="flex-1 flex items-center justify-center overflow-hidden bg-muted/30 rounded">
            {previewLoading && <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />}
            {!previewLoading && previewUrl && previewDoc && (
              previewDoc.file_name.toLowerCase().endsWith('.pdf') ? (
                <iframe src={previewUrl} className="w-full h-full rounded border bg-white" title={previewDoc.file_name} />
              ) : (
                <img src={previewUrl} alt={previewDoc.file_name} className="max-w-full max-h-full rounded shadow-lg object-contain" />
              )
            )}
          </div>
        </DialogContent>
      </Dialog>

      <ApprovalWizardDialog open={wizardOpen} onOpenChange={setWizardOpen} wizardType={wizardType} leadId={selectedLead.id} leadName={selectedLead.name} />

      {/* HR: Einstellung bestätigen */}
      <Dialog open={hireConfirmOpen} onOpenChange={setHireConfirmOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Einstellung bestätigen</DialogTitle>
            <DialogDescription>
              Bestätigen Sie, dass alle Unterlagen vollständig sind und der Kandidat
              <strong> {selectedLead.name}</strong> definitiv eingestellt wird. Diese Aktion setzt den Status auf <strong>"Eingestellt"</strong>.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setHireConfirmOpen(false)} disabled={hrActionLoading}>Abbrechen</Button>
            <Button
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
              disabled={hrActionLoading}
              onClick={async () => {
                if (!selectedLead) return;
                setHrActionLoading(true);
                try {
                  await updateLead(selectedLead.id, { status: 'hired' } as any);
                  await addActivity(selectedLead.id, 'status_change', `HR hat Einstellung bestätigt – alle Unterlagen vollständig.`);
                  toast({ title: 'Kandidat eingestellt', description: `${selectedLead.name} wurde als eingestellt markiert.` });
                  setHireConfirmOpen(false);
                } catch (e: any) {
                  toast({ title: 'Fehler', description: e?.message ?? 'Status konnte nicht gesetzt werden.', variant: 'destructive' });
                } finally {
                  setHrActionLoading(false);
                }
              }}
            >
              {hrActionLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
              Eingestellt bestätigen
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* HR: Auf Pendent setzen */}
      <Dialog open={pendingOpen} onOpenChange={setPendingOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Auf "HR Pendent" setzen</DialogTitle>
            <DialogDescription>
              Geben Sie eine schriftliche Begründung an, welche Unterlagen fehlen. Der Lead geht
              zurück an den zuständigen Mitarbeiter zur Nachreichung. Der Prozess startet danach
              <strong> nicht</strong> erneut über Controlling und Geschäftsleitung.
            </DialogDescription>
          </DialogHeader>
          <Textarea
            value={pendingReason}
            onChange={(e) => setPendingReason(e.target.value)}
            placeholder="z. B. AHV-Ausweis, Bankverbindung und Lohnausweis fehlen noch."
            rows={5}
            maxLength={1000}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setPendingOpen(false)} disabled={hrActionLoading}>Abbrechen</Button>
            <Button
              className="bg-amber-600 hover:bg-amber-700 text-white"
              disabled={hrActionLoading || pendingReason.trim().length < 5}
              onClick={async () => {
                if (!selectedLead) return;
                const reason = pendingReason.trim();
                setHrActionLoading(true);
                try {
                  await updateLead(selectedLead.id, { status: 'hr_pending' } as any);
                  await addActivity(selectedLead.id, 'note', `HR-Pendent: Nachreichung erforderlich – ${reason}`);
                  await addActivity(selectedLead.id, 'status_change', `Status auf "HR Pendent" gesetzt – zurück an Mitarbeiter zur Nachreichung.`);
                  toast({ title: 'Auf Pendent gesetzt', description: 'Der Mitarbeiter wurde informiert und kann die Unterlagen nachreichen.' });
                  setPendingOpen(false);
                  setPendingReason('');
                } catch (e: any) {
                  toast({ title: 'Fehler', description: e?.message ?? 'Status konnte nicht gesetzt werden.', variant: 'destructive' });
                } finally {
                  setHrActionLoading(false);
                }
              }}
            >
              {hrActionLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Clock className="h-4 w-4" />}
              Auf Pendent setzen
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* HR: Komplett ablehnen */}
      <Dialog open={rejectOpen} onOpenChange={setRejectOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Lead komplett ablehnen</DialogTitle>
            <DialogDescription>
              Diese Aktion setzt den Status final auf <strong>"Abgelehnt"</strong>. Der Mitarbeiter
              sieht den Lead anschliessend mit dem Status "Abgelehnt". Bitte geben Sie eine
              Begründung an (insb. nach geteilter GL-Entscheidung).
            </DialogDescription>
          </DialogHeader>
          <Textarea
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="z. B. Nach Rücksprache mit beiden GL-Mitgliedern keine Einstellung – Begründung..."
            rows={5}
            maxLength={1000}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectOpen(false)} disabled={hrActionLoading}>Abbrechen</Button>
            <Button
              className="bg-red-600 hover:bg-red-700 text-white"
              disabled={hrActionLoading || rejectReason.trim().length < 5}
              onClick={async () => {
                if (!selectedLead) return;
                const reason = rejectReason.trim();
                setHrActionLoading(true);
                try {
                  await updateLead(selectedLead.id, { status: 'rejected' } as any);
                  await addActivity(selectedLead.id, 'note', `HR-Ablehnung – ${reason}`);
                  await addActivity(selectedLead.id, 'status_change', `Status auf "Abgelehnt" gesetzt durch HR.`);
                  toast({ title: 'Lead abgelehnt', description: 'Der Lead wurde final abgelehnt.' });
                  setRejectOpen(false);
                  setRejectReason('');
                } catch (e: any) {
                  toast({ title: 'Fehler', description: e?.message ?? 'Status konnte nicht gesetzt werden.', variant: 'destructive' });
                } finally {
                  setHrActionLoading(false);
                }
              }}
            >
              {hrActionLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <XCircle className="h-4 w-4" />}
              Endgültig ablehnen
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>

  );
}


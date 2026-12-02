// Pure gate logic for «Bewertung & Gates». No I/O — unit-tested in src/test/assessment-gates.test.ts.
export type Decision = 'released' | 'released_with_reason' | 'stopped' | 'override';
export interface GateStepRow {
  step: number;
  decision: Decision | null;
  final_grade: 'A' | 'B' | 'C' | null;
  completed_at?: string | null;
}

export const ASSESSMENT_GATES_KEY = 'assessment_gates';
export const STEP_LABELS: Record<number, string> = {
  1: 'Leadanalyse', 2: 'Telefongespräch', 3: 'Kennenlerngespräch 1', 4: 'Insights & BG 2', 5: 'Vertrag',
};

/** Gates gelten nur, wenn ein Stichtag gesetzt ist und der Lead an/nach diesem Tag eingegangen ist. */
export function isGateActive(leadCreatedAt: string | null | undefined, gatesFrom: string | null | undefined): boolean {
  if (!gatesFrom || !leadCreatedAt) return false;
  const from = new Date(gatesFrom.length === 10 ? `${gatesFrom}T00:00:00` : gatesFrom).getTime();
  const created = new Date(leadCreatedAt).getTime();
  if (Number.isNaN(from) || Number.isNaN(created)) return false;
  return created >= from;
}

export function isReleased(row?: GateStepRow | null): boolean {
  if (!row?.decision) return false;
  if (row.decision === 'released' || row.decision === 'released_with_reason') return true;
  return row.decision === 'override' && row.final_grade !== 'C';
}

/** Letzte Entscheidung (nach completed_at, dann höherer Step) – gleiche Reihenfolge wie public.lead_assessment_stopped. */
export function latestDecision(rows: GateStepRow[]): GateStepRow | null {
  const t = (r: GateStepRow) => (r.completed_at ? new Date(r.completed_at).getTime() : -Infinity);
  return rows.filter((r) => r.decision).sort((a, b) => t(b) - t(a) || b.step - a.step)[0] ?? null;
}

/** Gestoppt nur, wenn die LETZTE Entscheidung «stopped» ist (Wiedereröffnung setzt «override» mit neuem Zeitstempel). */
export function stoppedStep(rows: GateStepRow[]): GateStepRow | null {
  const last = latestDecision(rows);
  return last?.decision === 'stopped' ? last : null;
}

/** Status, auf den ein Wiedereröffnen zurücksetzt, wenn der Status vor dem Stopp unbekannt ist. */
export function statusForStep(step: number): string {
  return ({ 1: 'new', 2: 'new', 3: 'appointment', 4: 'follow_up', 5: 'hr_processing' } as Record<number, string>)[step] ?? 'new';
}

export type CallDeadlineState = 'done' | 'overdue' | 'today' | 'upcoming';
/** Frist für den ersten Anruf: +24 h bei A, +48 h bei B (Leadanalyse). Erledigt, sobald Step 2 entschieden oder Status über «Neuer Lead». */
export function callDeadline(createdAt: string, rows: GateStepRow[], status: string, now: Date = new Date()): { due: Date; state: CallDeadlineState } | null {
  const s1 = rows.find((r) => r.step === 1);
  if (!s1?.decision || !isReleased(s1) || (s1.final_grade !== 'A' && s1.final_grade !== 'B')) return null;
  const due = new Date(new Date(createdAt).getTime() + (s1.final_grade === 'A' ? 24 : 48) * 3600_000);
  if (rows.some((r) => r.step === 2 && r.decision) || status !== 'new') return { due, state: 'done' };
  if (due.getTime() < now.getTime()) return { due, state: 'overdue' };
  if (due.toDateString() === now.toDateString()) return { due, state: 'today' };
  return { due, state: 'upcoming' };
}

/** Zuletzt freigegebene Note (höchster freigegebener Step). */
export function latestGrade(rows: GateStepRow[]): 'A' | 'B' | 'C' | null {
  const stop = stoppedStep(rows);
  if (stop) return 'C';
  const rel = rows.filter(isReleased).sort((a, b) => b.step - a.step)[0];
  return rel?.final_grade ?? null;
}

export interface GateState {
  active: boolean;
  stopped: GateStepRow | null;
  needsLeadAnalysis: boolean;
  callFirstBadge: boolean;
  /** «Kontaktiert» / Termin BG 1 festlegen */
  lockContactedOutcome: boolean;
  /** Folgeschritt nach BG 1 (Insights-Link senden / Follow-up) */
  lockAfterInterview1: boolean;
  /** Termine anlegen */
  lockAppointments: boolean;
  /** Einstellungsgespräch terminieren / Vertragsphase (Step 4) */
  lockContractPhase: boolean;
  /** Status «Eingestellt» (Step 5) */
  lockHire: boolean;
}

export function computeGateState(rows: GateStepRow[], active: boolean, isSuperadmin = false): GateState {
  const by = new Map(rows.map((r) => [r.step, r]));
  const stopped = stoppedStep(rows);
  const s1 = by.get(1);
  const base: GateState = {
    active, stopped: active ? stopped : null,
    needsLeadAnalysis: active && !s1?.decision,
    callFirstBadge: active && isReleased(s1) && s1?.final_grade === 'A',
    lockContactedOutcome: false, lockAfterInterview1: false, lockAppointments: false,
    lockContractPhase: false, lockHire: false,
  };
  if (!active || isSuperadmin) return base;
  base.lockContactedOutcome = !!stopped || !isReleased(by.get(2));
  base.lockAfterInterview1 = !!stopped || !isReleased(by.get(3));
  base.lockAppointments = !!stopped;
  base.lockContractPhase = !!stopped || !isReleased(by.get(4));
  base.lockHire = !!stopped || by.get(5)?.decision !== 'released';
  return base;
}

/** Aktueller Bewertungs-Step anhand des Lead-Status. */
export function stepForStatus(status: string): number {
  if (['new'].includes(status)) return 1;
  if (['contacted', 'callback', 'not_reached'].includes(status)) return 2;
  if (['appointment', 'interview_1'].includes(status)) return 3;
  if (['insights', 'interview_2', 'follow_up'].includes(status)) return 4;
  return 5;
}

/** Vorausgewählter Step: erster nicht abgeschlossener Step bis zum Status-Step, sonst Status-Step. */
export function defaultStep(status: string, rows: GateStepRow[]): number {
  const s = stepForStatus(status);
  const done = new Set(rows.filter((r) => r.decision).map((r) => r.step));
  for (let i = 1; i <= Math.min(s, 3); i++) if (!done.has(i)) return i;
  return s;
}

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

/** Der Lead ist gestoppt, solange ein Step die Entscheidung «stopped» trägt (Wiedereröffnung setzt «override»). */
export function stoppedStep(rows: GateStepRow[]): GateStepRow | null {
  return rows.filter((r) => r.decision === 'stopped').sort((a, b) => a.step - b.step)[0] ?? null;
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
  };
  if (!active || isSuperadmin) return base;
  base.lockContactedOutcome = !!stopped || !isReleased(by.get(2));
  base.lockAfterInterview1 = !!stopped || !isReleased(by.get(3));
  base.lockAppointments = !!stopped;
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

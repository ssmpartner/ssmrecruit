// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { isGateActive, computeGateState, latestGrade, defaultStep, type GateStepRow } from '@/lib/assessment/gates';

const rel = (step: number, g: 'A' | 'B' = 'A'): GateStepRow => ({ step, decision: g === 'A' ? 'released' : 'released_with_reason', final_grade: g });

describe('isGateActive', () => {
  it('ist aus ohne Stichtag', () => expect(isGateActive('2026-12-05T10:00:00Z', null)).toBe(false));
  it('gilt für Leads ab Stichtag', () => expect(isGateActive('2026-12-01T00:00:01', '2026-12-01')).toBe(true));
  it('gilt nicht für ältere Leads', () => expect(isGateActive('2026-11-30T23:59:00', '2026-12-01')).toBe(false));
});

describe('computeGateState', () => {
  it('sperrt nichts, wenn Gates inaktiv', () => {
    const s = computeGateState([], false);
    expect(s.lockContactedOutcome || s.lockAfterInterview1 || s.lockAppointments || s.needsLeadAnalysis).toBe(false);
  });
  it('sperrt «Kontaktiert», bis Telefonbewertung freigegeben ist', () => {
    expect(computeGateState([rel(1)], true).lockContactedOutcome).toBe(true);
    expect(computeGateState([rel(1), rel(2, 'B')], true).lockContactedOutcome).toBe(false);
  });
  it('sperrt den Folgeschritt nach BG 1, bis Step 3 freigegeben ist', () => {
    expect(computeGateState([rel(1), rel(2)], true).lockAfterInterview1).toBe(true);
    expect(computeGateState([rel(1), rel(2), rel(3)], true).lockAfterInterview1).toBe(false);
  });
  it('C-Stopp sperrt Termine und alle Folgeschritte', () => {
    const s = computeGateState([rel(1), { step: 2, decision: 'stopped', final_grade: 'C' }], true);
    expect(s.stopped?.step).toBe(2);
    expect(s.lockAppointments && s.lockContactedOutcome && s.lockAfterInterview1).toBe(true);
  });
  it('Wiedereröffnung (override) hebt den Stopp auf', () => {
    const s = computeGateState([rel(1), { step: 2, decision: 'override', final_grade: 'B' }], true);
    expect(s.stopped).toBeNull();
    expect(s.lockAppointments).toBe(false);
    expect(s.lockContactedOutcome).toBe(false);
  });
  it('Superadmin wird nie gesperrt', () => {
    const s = computeGateState([{ step: 1, decision: 'stopped', final_grade: 'C' }], true, true);
    expect(s.lockAppointments || s.lockContactedOutcome).toBe(false);
  });
  it('Leadanalyse-Karte und 24h-Badge', () => {
    expect(computeGateState([], true).needsLeadAnalysis).toBe(true);
    expect(computeGateState([rel(1)], true).callFirstBadge).toBe(true);
    expect(computeGateState([rel(1, 'B')], true).callFirstBadge).toBe(false);
  });
});

describe('latestGrade / defaultStep', () => {
  it('liefert die Note des höchsten freigegebenen Steps', () => expect(latestGrade([rel(1), rel(2, 'B')])).toBe('B'));
  it('ohne Bewertung keine Note', () => expect(latestGrade([])).toBeNull());
  it('wählt ersten offenen Step', () => expect(defaultStep('appointment', [rel(1)])).toBe(2));
});

import { callDeadline, stoppedStep, statusForStep } from '@/lib/assessment/gates';

describe('Stopp-Logik (letzte Entscheidung)', () => {
  it('gestoppt, wenn letzte Entscheidung stopped', () => {
    expect(stoppedStep([{ step: 1, decision: 'released', final_grade: 'A', completed_at: '2026-12-01T08:00:00Z' }, { step: 2, decision: 'stopped', final_grade: 'C', completed_at: '2026-12-01T09:00:00Z' }])?.step).toBe(2);
  });
  it('nicht gestoppt, wenn danach wieder freigegeben wurde', () => {
    const rows: GateStepRow[] = [{ step: 2, decision: 'stopped', final_grade: 'C', completed_at: '2026-12-01T09:00:00Z' }, { step: 3, decision: 'released', final_grade: 'A', completed_at: '2026-12-02T09:00:00Z' }];
    expect(stoppedStep(rows)).toBeNull();
    expect(computeGateState(rows, true).lockAppointments).toBe(false);
  });
  it('Fallback-Status beim Wiedereröffnen', () => { expect(statusForStep(2)).toBe('new'); expect(statusForStep(3)).toBe('appointment'); });
});

describe('Step-4/5-Gates', () => {
  const base = [rel(1), rel(2), rel(3)];
  it('Vertragsphase gesperrt bis Step 4 frei', () => {
    expect(computeGateState(base, true).lockContractPhase).toBe(true);
    expect(computeGateState([...base, rel(4, 'B')], true).lockContractPhase).toBe(false);
  });
  it('Eingestellt erst nach Step 5 (released)', () => {
    expect(computeGateState([...base, rel(4)], true).lockHire).toBe(true);
    expect(computeGateState([...base, rel(4), rel(5)], true).lockHire).toBe(false);
  });
  it('ohne aktives Gate nie gesperrt', () => expect(computeGateState([], false).lockHire).toBe(false));
});

describe('Anruf-Frist', () => {
  const now = new Date('2026-12-02T12:00:00');
  it('A = 24 h, überfällig', () => expect(callDeadline('2026-12-01T08:00:00', [rel(1)], 'new', now)?.state).toBe('overdue'));
  it('B = 48 h, heute fällig', () => expect(callDeadline('2026-11-30T15:00:00', [rel(1, 'B')], 'new', now)?.state).toBe('today'));
  it('A, noch nicht fällig', () => expect(callDeadline('2026-12-02T10:00:00', [rel(1)], 'new', now)?.state).toBe('upcoming'));
  it('erledigt nach Step 2 oder Statuswechsel', () => {
    expect(callDeadline('2026-12-01T08:00:00', [rel(1), rel(2)], 'new', now)?.state).toBe('done');
    expect(callDeadline('2026-12-01T08:00:00', [rel(1)], 'contacted', now)?.state).toBe('done');
  });
  it('ohne Leadanalyse keine Frist', () => expect(callDeadline('2026-12-01T08:00:00', [], 'new', now)).toBeNull());
});

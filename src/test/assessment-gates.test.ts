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

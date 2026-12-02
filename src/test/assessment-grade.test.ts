// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { computeStepResult, type GradeQuestion, type GradeAnswer, type AnswerValue } from '@/lib/assessment/grade';

const q = (id: string, o: Partial<GradeQuestion> = {}): GradeQuestion => ({
  id, question: id, answer_type: 'score', is_required: true, is_warning: false, active: true, ...o,
});
const a = (question_id: string, answer: AnswerValue, remark = ''): GradeAnswer => ({ question_id, answer, remark });
const five = ['q1', 'q2', 'q3', 'q4', 'q5'].map((id) => q(id));

describe('computeStepResult – score steps', () => {
  it('A at >= 80% without required 0', () => {
    const r = computeStepResult(five, [a('q1','5'),a('q2','5'),a('q3','5'),a('q4','3'),a('q5','3')]);
    expect(r.percent).toBe(84);
    expect(r.grade).toBe('A');
    expect(r.locked).toBe(false);
  });
  it('B between thresholds', () => {
    const r = computeStepResult(five, [a('q1','3'),a('q2','3'),a('q3','3'),a('q4','3'),a('q5','5')]);
    expect(r.grade).toBe('B');
  });
  it('C below 50%', () => {
    const r = computeStepResult(five, [a('q1','3'),a('q2','3'),a('q3','0','x'),a('q4','3'),a('q5','3')].map(x => x.question_id === 'q4' ? a('q4','0','x') : x));
    expect(r.percent).toBeLessThan(50);
    expect(r.grade).toBe('C');
  });
  it('open required question => no grade, locked', () => {
    const r = computeStepResult(five, [a('q1','5'),a('q2','5'),a('q3','5'),a('q4','5'),a('q5','open')]);
    expect(r.grade).toBeNull();
    expect(r.locked).toBe(true);
  });
  it('2 required with 0 => C even with high percent', () => {
    const qs = [...five, ...['q6','q7','q8','q9','q10'].map((id) => q(id))];
    const ans = qs.map((x) => a(x.id, '5'));
    ans[0] = a('q1','0','r'); ans[1] = a('q2','0','r');
    const r = computeStepResult(qs, ans);
    expect(r.percent).toBe(80);
    expect(r.grade).toBe('C');
  });
  it('one required 0 blocks A => B', () => {
    const qs = [...five, ...['q6','q7','q8','q9','q10'].map((id) => q(id))];
    const ans = qs.map((x) => a(x.id, '5'));
    ans[0] = a('q1','0','r');
    expect(computeStepResult(qs, ans).grade).toBe('B');
  });
  it('warning signal blocks A and needs remark', () => {
    const qs = [...five, q('w', { is_warning: true, is_required: false })];
    const ans = [...five.map((x) => a(x.id, '5')), a('w', '0')];
    const r = computeStepResult(qs, ans);
    expect(r.warnings).toHaveLength(1);
    expect(r.grade).toBe('B');
    expect(r.locked).toBe(true);
    expect(r.blockers.some((b) => b.startsWith('Bemerkung fehlt'))).toBe(true);
    const r2 = computeStepResult(qs, [...five.map((x) => a(x.id, '5')), a('w', '0', 'Widerspruch')]);
    expect(r2.locked).toBe(false);
  });
});

describe('computeStepResult – step 4 conditions', () => {
  const cs = ['c1','c2','c3'].map((id) => q(id, { answer_type: 'condition' }));
  it('all V => free', () => {
    const r = computeStepResult(cs, cs.map((c) => a(c.id, 'V')));
    expect(r.locked).toBe(false);
  });
  it('F locks and needs remark', () => {
    const r = computeStepResult(cs, [a('c1','V'),a('c2','V'),a('c3','F')]);
    expect(r.locked).toBe(true);
    expect(r.blockers).toHaveLength(1);
    const r2 = computeStepResult(cs, [a('c1','V'),a('c2','V'),a('c3','F','klären')]);
    expect(r2.locked).toBe(true);
    expect(r2.blockers).toHaveLength(0);
  });
  it('N locks and recommends C', () => {
    const r = computeStepResult(cs, [a('c1','V'),a('c2','N'),a('c3','V')]);
    expect(r.locked).toBe(true);
    expect(r.recommendation).toBe('C empfohlen');
  });
});

describe('computeStepResult – step 5 checkpoints', () => {
  const ks = ['k1','k2'].map((id) => q(id, { answer_type: 'checkpoint' }));
  it('closable only when all confirmed', () => {
    expect(computeStepResult(ks, [a('k1','confirmed'),a('k2','pending')]).locked).toBe(true);
    expect(computeStepResult(ks, [a('k1','confirmed'),a('k2','failed')]).locked).toBe(true);
    expect(computeStepResult(ks, [a('k1','confirmed'),a('k2','confirmed')]).locked).toBe(false);
  });
});

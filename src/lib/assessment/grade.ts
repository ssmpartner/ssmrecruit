// Pure grading logic for «Bewertung & Gates». No I/O — unit-tested in src/test/assessment-grade.test.ts.
export type AnswerType = 'score' | 'condition' | 'checkpoint';
export type AnswerValue = '5' | '3' | '0' | 'open' | 'V' | 'F' | 'N' | 'confirmed' | 'pending' | 'failed';
export type Grade = 'A' | 'B' | 'C';

export interface GradeQuestion {
  id: string;
  question: string;
  area?: string | null;
  answer_type: AnswerType;
  is_required: boolean;
  is_warning: boolean;
  active: boolean;
}
export interface GradeAnswer {
  question_id: string;
  answer: AnswerValue | null;
  remark?: string | null;
}
export interface GradeThresholds {
  a_min_percent: number;
  c_below_percent: number;
  c_required_zero_count: number;
  a_requires_no_warning: boolean;
}
export const DEFAULT_THRESHOLDS: GradeThresholds = { a_min_percent: 80, c_below_percent: 50, c_required_zero_count: 2, a_requires_no_warning: true };

export interface StepResult {
  score: number;
  maxScore: number;
  percent: number;
  requiredMet: number;
  requiredTotal: number;
  openCount: number;
  warnings: string[];
  zeroRequired: string[];
  grade: Grade | null;
  locked: boolean;
  blockers: string[];
  recommendation?: string;
}

const label = (q: GradeQuestion) => (q.area ? `${q.area}: ${q.question}` : q.question);
const hasRemark = (a?: GradeAnswer) => !!a?.remark && a.remark.trim().length > 0;

export function answerPoints(answer: AnswerValue | null | undefined): number | null {
  if (answer === '5') return 5;
  if (answer === '3') return 3;
  if (answer === '0') return 0;
  return null;
}

export function computeStepResult(
  questions: GradeQuestion[],
  answers: GradeAnswer[],
  thresholds: GradeThresholds = DEFAULT_THRESHOLDS,
): StepResult {
  const active = questions.filter((q) => q.active);
  const byQ = new Map(answers.map((a) => [a.question_id, a]));
  const type: AnswerType = active[0]?.answer_type ?? 'score';
  const res: StepResult = {
    score: 0, maxScore: 0, percent: 0, requiredMet: 0,
    requiredTotal: active.filter((q) => q.is_required).length,
    openCount: 0, warnings: [], zeroRequired: [], grade: null, locked: false, blockers: [],
  };

  if (type === 'condition') {
    res.maxScore = active.length;
    let hasFN = false;
    for (const q of active) {
      const a = byQ.get(q.id);
      const v = a?.answer;
      if (v !== 'V' && v !== 'F' && v !== 'N') {
        res.openCount++;
        res.blockers.push(`Offen: ${label(q)}`);
        continue;
      }
      if (v === 'V') { res.score++; if (q.is_required) res.requiredMet++; }
      if (v === 'F') { hasFN = true; if (!hasRemark(a)) res.blockers.push(`Bemerkung fehlt (F): ${label(q)}`); }
      if (v === 'N') { hasFN = true; res.warnings.push(`Nicht akzeptiert: ${label(q)}`); }
    }
    if (active.some((q) => byQ.get(q.id)?.answer === 'N')) res.recommendation = 'C empfohlen';
    res.percent = res.maxScore ? Math.round((res.score / res.maxScore) * 100) : 0;
    res.locked = hasFN || res.blockers.length > 0;
    return res;
  }

  if (type === 'checkpoint') {
    res.maxScore = active.length;
    for (const q of active) {
      const v = byQ.get(q.id)?.answer;
      if (v === 'confirmed') { res.score++; if (q.is_required) res.requiredMet++; }
      else {
        res.openCount++;
        res.blockers.push(`${v === 'failed' ? 'Nicht erfüllt' : 'Noch offen'}: ${label(q)}`);
      }
    }
    res.percent = res.maxScore ? Math.round((res.score / res.maxScore) * 100) : 0;
    res.locked = res.blockers.length > 0;
    return res;
  }

  // score step
  res.maxScore = 5 * active.length;
  let requiredOpen = false;
  for (const q of active) {
    const a = byQ.get(q.id);
    const pts = answerPoints(a?.answer);
    if (pts === null) {
      res.openCount++;
      if (q.is_required) { requiredOpen = true; res.blockers.push(`Pflichtfrage offen: ${label(q)}`); }
      continue;
    }
    res.score += pts;
    if (q.is_required && pts >= 3) res.requiredMet++;
    if (q.is_required && pts === 0) res.zeroRequired.push(label(q));
    const isWarning = q.is_warning && pts === 0;
    if (isWarning) res.warnings.push(label(q));
    if ((pts === 0 || isWarning) && !hasRemark(a)) res.blockers.push(`Bemerkung fehlt: ${label(q)}`);
  }
  res.percent = res.maxScore ? Math.round((res.score / res.maxScore) * 1000) / 10 : 0;

  if (!requiredOpen) {
    if (res.percent < thresholds.c_below_percent || res.zeroRequired.length >= thresholds.c_required_zero_count) {
      res.grade = 'C';
    } else if (
      res.percent >= thresholds.a_min_percent &&
      res.zeroRequired.length === 0 &&
      (!thresholds.a_requires_no_warning || res.warnings.length === 0)
    ) {
      res.grade = 'A';
    } else {
      res.grade = 'B';
    }
  }
  res.locked = requiredOpen || res.blockers.length > 0;
  return res;
}

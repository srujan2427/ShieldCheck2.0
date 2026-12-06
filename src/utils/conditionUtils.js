/**
 * Declarative Condition Evaluator
 * ===============================
 * FUNCTIONAL + DECLARATIVE PROGRAMMING PARADIGMS
 *
 * Questions, risk factors, recovery actions and support resources are all
 * described as DATA. When they should apply is also data: a small condition
 * object such as `{ q: 'moneyLost', eq: 'yes' }` evaluated against the
 * user's answers by this one pure function. No scenario is hard-coded in
 * the UI or the engine.
 *
 * Supported condition shapes
 *   { q, eq }            answer strictly equals a value
 *   { q, in: [...] }     single-value answer is one of the listed values
 *   { q, has }           multi-select answer contains a value
 *   { q, hasAny: [...] } multi-select answer contains at least one value
 *   { q, answered }      answer is (true) / is not (false) filled in
 *   { all: [...] }       every sub-condition holds   (an array means `all`)
 *   { any: [...] }       at least one sub-condition holds
 *   { not: cond }        negation
 *   undefined / null     always true
 * An unrecognised shape evaluates to false (fail closed).
 */

const isFilled = (v) =>
  v !== undefined && v !== null && v !== '' && !(Array.isArray(v) && v.length === 0);

export const evaluateCondition = (cond, answers = {}) => {
  if (cond === undefined || cond === null) return true;
  if (Array.isArray(cond)) return cond.every(c => evaluateCondition(c, answers));
  if (typeof cond !== 'object') return false;

  if ('all' in cond) return cond.all.every(c => evaluateCondition(c, answers));
  if ('any' in cond) return cond.any.some(c => evaluateCondition(c, answers));
  if ('not' in cond) return !evaluateCondition(cond.not, answers);

  const value = answers[cond.q];
  if ('eq' in cond) return value === cond.eq;
  if ('in' in cond) return cond.in.includes(value);
  if ('has' in cond) return Array.isArray(value) && value.includes(cond.has);
  if ('hasAny' in cond) return Array.isArray(value) && cond.hasAny.some(x => value.includes(x));
  if ('answered' in cond) return isFilled(value) === cond.answered;
  return false;
};

// Tiny builders so data files stay readable. They return plain, serialisable objects.
export const is = (q, eq) => ({ q, eq });
export const isOneOf = (q, list) => ({ q, in: list });
export const has = (q, value) => ({ q, has: value });
export const hasAny = (q, list) => ({ q, hasAny: list });
export const all = (...conds) => ({ all: conds });
export const any = (...conds) => ({ any: conds });
export const not = (cond) => ({ not: cond });

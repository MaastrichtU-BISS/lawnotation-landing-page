// Word-level agreement scoring for the "Agreement Lab · alternative" demo.
//
// The demo compares two annotators on the same excerpt, so every number is
// computed from the spans themselves rather than hard-coded in the copy. Unit:
// one token of the excerpt, every token getting exactly one category — a label
// name, or `null` for "no label".

/** Category for a word no annotation covers. */
export const UNLABELED = null;

/** Split text into whitespace-delimited tokens with their character offsets. */
export function tokenize(text) {
  const tokens = [];
  const pattern = /\S+/g;
  let match;
  while ((match = pattern.exec(text)) !== null) {
    tokens.push({ text: match[0], start: match.index, end: match.index + match[0].length });
  }
  return tokens;
}

/**
 * Category per token for one annotator. A token belongs to a span when the two
 * character ranges overlap; at word granularity that is the same as the word
 * being inside the selection.
 */
export function categoriesFor(tokens, span) {
  return tokens.map((token) =>
    span && token.start < span.end && token.end > span.start ? span.label : UNLABELED,
  );
}

/** Cohen's κ over two equal-length category lists. */
export function cohenKappa(a, b) {
  const total = a.length;
  if (!total || total !== b.length) return null;

  const counts = (categories) => {
    const result = new Map();
    for (const category of categories) {
      result.set(category, (result.get(category) || 0) + 1);
    }
    return result;
  };

  const aCounts = counts(a);
  const bCounts = counts(b);

  let agreed = 0;
  for (let index = 0; index < total; index += 1) {
    if (a[index] === b[index]) agreed += 1;
  }

  // Σ p_A(category) · p_B(category): agreement expected if both annotators
  // labelled at their observed rates but independently.
  let expected = 0;
  for (const [category, count] of aCounts) {
    expected += (count / total) * ((bCounts.get(category) || 0) / total);
  }

  const observed = agreed / total;

  return {
    total,
    agreed,
    observed,
    expected,
    // Expected agreement of 1 means 0/0 — e.g. both annotators left every word
    // unlabelled. κ is then undefined, not perfect.
    kappa: expected === 1 ? null : (observed - expected) / (1 - expected),
  };
}

/**
 * Word-level precision, recall and F1 for one label as the positive class;
 * unlabelled words and other labels are the negative class.
 */
export function labelF1(a, b, label) {
  let truePositives = 0;
  let falsePositives = 0;
  let falseNegatives = 0;

  for (let index = 0; index < a.length; index += 1) {
    if (a[index] === label && b[index] === label) truePositives += 1;
    else if (a[index] !== label && b[index] === label) falsePositives += 1;
    else if (a[index] === label && b[index] !== label) falseNegatives += 1;
  }

  // With no predicted or no actual positives the ratio is 0/0; report 0 so the
  // score reads as a miss rather than as perfect precision.
  const precision =
    truePositives + falsePositives === 0 ? 0 : truePositives / (truePositives + falsePositives);
  const recall =
    truePositives + falseNegatives === 0 ? 0 : truePositives / (truePositives + falseNegatives);
  const f1 =
    precision + recall === 0 ? 0 : (2 * precision * recall) / (precision + recall);

  return { truePositives, falsePositives, falseNegatives, precision, recall, f1 };
}

/** True when both sides mark exactly the same characters with the same label. */
export function spansMatch(a, b) {
  if (!a || !b) return false;
  return a.label === b.label && a.start === b.start && a.end === b.end;
}

/** Locate `phrase` in `text` and return a span, failing loudly if it moved. */
export function locate(text, phrase, label) {
  const start = text.indexOf(phrase);
  if (start === -1) throw new Error(`Agreement demo phrase not found: ${phrase}`);
  return { start, end: start + phrase.length, label, text: phrase };
}

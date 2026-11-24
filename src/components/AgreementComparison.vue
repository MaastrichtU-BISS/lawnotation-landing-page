<template>
  <div id="agreement-alternative" class="card overflow-hidden">
    <div class="border-b border-slate-200/80 bg-gradient-to-r from-secondary-light/70 via-white to-beige/70 px-6 py-7 sm:px-10">
      <p class="eyebrow">Agreement Lab · alternative</p>
      <h2 id="alt-title" class="mt-2 font-slab text-2xl font-medium tracking-tight sm:text-3xl">
        Four annotations, four kinds of disagreement
      </h2>
      <p class="mt-2 max-w-2xl">
        The first four default annotations from the Live Demo above, scored word by word.
        Annotator A is on the left, Annotator B on the right — same excerpt, same label set.
      </p>
    </div>

    <div
      class="flex gap-1 overflow-x-auto border-b border-slate-200/80 bg-white px-4 py-3 sm:px-8"
      role="tablist"
      aria-label="Agreement examples"
    >
      <button
        v-for="(example, index) in examples"
        :key="example.id"
        :ref="(el) => (tabEls[index] = el)"
        type="button"
        role="tab"
        :id="`alt-tab-${example.id}`"
        aria-controls="alt-panel"
        :aria-selected="index === active"
        :tabindex="index === active ? 0 : -1"
        class="shrink-0 rounded-full px-3.5 py-2 text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 motion-reduce:transition-none"
        :class="index === active ? 'bg-primary text-white' : 'text-slate-600 hover:bg-secondary-light/70 hover:text-primary'"
        @click="go(index)"
        @keydown="onTabKeydown($event, index)"
      >
        <span
          class="mr-1.5 text-xs font-semibold tabular-nums"
          :class="index === active ? 'text-white/70' : 'text-slate-400'"
        >{{ index + 1 }}</span>{{ example.tab }}
      </button>
    </div>

    <div
      id="alt-panel"
      role="tabpanel"
      :aria-labelledby="`alt-tab-${current.id}`"
      tabindex="0"
      class="focus-visible:outline-none"
    >
      <div class="grid gap-px bg-slate-200/80 lg:grid-cols-2">
        <div
          v-for="side in ['A', 'B']"
          :key="side"
          class="bg-white px-6 py-7 sm:px-10"
          :class="side === 'B' ? 'lg:bg-secondary-light/30' : ''"
        >
          <div class="flex items-center justify-between gap-3">
            <h3 class="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">
              Annotator {{ side }}
            </h3>
            <span
              class="rounded-full px-2.5 py-0.5 text-xs font-semibold"
              :class="labelStyle(panels[side].label).chip"
            >
              {{ panels[side].label ?? 'No label' }}
            </span>
          </div>

          <p class="mt-4 font-slab text-lg leading-relaxed">
            <template v-for="(segment, index) in panels[side].segments" :key="`${side}-${index}`">
              <mark
                v-if="segment.state !== 'plain'"
                class="rounded-[2px] px-0.5 transition-colors duration-300 motion-reduce:transition-none"
                :style="segmentStyle(panels[side].label, segment.state)"
              >{{ segment.text }}</mark>
              <span v-else>{{ segment.text }}</span>
            </template>
          </p>

          <p class="mt-3 text-xs text-slate-500">{{ caption(panels[side]) }}</p>
        </div>
      </div>

      <div class="border-t border-slate-200/80 bg-beige/50 px-6 py-6 sm:px-10">
        <div class="grid gap-3 sm:grid-cols-3">
          <div class="rounded-xl border border-slate-200/80 bg-white px-4 py-4">
            <span class="block text-xs font-medium uppercase tracking-wide text-slate-500">Cohen’s κ</span>
            <strong class="mt-1 block font-slab text-3xl font-medium tabular-nums">{{ format(current.kappa.kappa) }}</strong>
            <span class="mt-1 block text-xs text-slate-500">word level</span>
          </div>
          <div class="rounded-xl border border-slate-200/80 bg-white px-4 py-4">
            <span class="block text-xs font-medium uppercase tracking-wide text-slate-500">F1 · {{ current.focus }}</span>
            <strong class="mt-1 block font-slab text-3xl font-medium tabular-nums">{{ format(current.f1.f1) }}</strong>
            <span class="mt-1 block text-xs text-slate-500">precision {{ format(current.f1.precision) }} · recall {{ format(current.f1.recall) }}</span>
          </div>
          <div class="rounded-xl border border-slate-200/80 bg-white px-4 py-4">
            <span class="block text-xs font-medium uppercase tracking-wide text-slate-500">Boundary-exact</span>
            <strong class="mt-1 block font-slab text-3xl font-medium" :class="current.match ? 'text-emerald-700' : 'text-rose-700'">
              {{ current.match ? 'Match' : 'Miss' }}
            </strong>
            <span class="mt-1 block text-xs text-slate-500">{{ boundaryNote }}</span>
          </div>
        </div>
        <p class="mt-4 text-xs leading-relaxed text-slate-500">
          {{ current.words }} words compared · A labels {{ current.labelledA }} · B labels {{ current.labelledB }}.
          Solid underline marks words both sides selected, a dashed underline words only one side selected.
        </p>
      </div>

      <div class="border-t border-slate-200/80 px-6 py-8 sm:px-10" aria-live="polite">
        <p class="eyebrow">Example {{ active + 1 }} · {{ current.tab }}</p>
        <h3 class="mt-2 font-slab text-xl font-medium">{{ current.headline }}</h3>
        <p class="mt-3 max-w-3xl leading-relaxed">{{ copy.lead }}</p>
        <p class="mt-3 max-w-3xl leading-relaxed">{{ copy.detail }}</p>

        <ul class="mt-5 grid gap-2.5 sm:grid-cols-3">
          <li
            v-for="point in copy.points"
            :key="point"
            class="rounded-xl border border-slate-200/80 bg-white px-4 py-3 text-sm leading-relaxed"
          >
            {{ point }}
          </li>
        </ul>

        <p class="mt-5 text-xs leading-relaxed text-slate-500">
          Method: every word of the excerpt is a token, and “no label” is a category of its own.
          κ = (pₒ − pₑ) / (1 − pₑ). F1 is scored for Annotator A’s label, with every other word counting as
          negative; boundary-exact is 1 only when start, end and label all match. Text:
          GDPR, Article 17 (CELEX:32016R0679).
        </p>
      </div>

      <div class="flex items-center justify-between gap-4 border-t border-slate-200/80 bg-white px-6 py-4 sm:px-10">
        <button
          type="button"
          class="btn-ghost"
          :disabled="active === 0"
          :class="active === 0 ? 'cursor-not-allowed opacity-40' : ''"
          @click="go(active - 1)"
        >
          <span aria-hidden="true">←</span> Previous
        </button>
        <p class="text-xs tabular-nums text-slate-500">Example {{ active + 1 }} of {{ examples.length }}</p>
        <button
          type="button"
          class="btn-ghost"
          :disabled="active === examples.length - 1"
          :class="active === examples.length - 1 ? 'cursor-not-allowed opacity-40' : ''"
          @click="go(active + 1)"
        >
          Next <span aria-hidden="true">→</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, nextTick, ref } from "vue";
import {
  categoriesFor,
  cohenKappa,
  labelF1,
  locate,
  spansMatch,
  tokenize,
} from "../lib/agreement.js";

// ---------------------------------------------------------------------------
// The four examples. Each one takes a default annotation from the Live Demo
// above and pairs it with a second annotator. `a` is the annotation as shipped;
// `b` is the deviation under discussion. Spans are located by phrase so the
// excerpt and the metrics cannot drift apart.
// ---------------------------------------------------------------------------

const DUTY_PHRASE = "shall have the obligation to erase personal data";
const CONDITION_PHRASE = "where one of the following grounds applies";
const CONSENT_PHRASE = "withdraws consent";
const STEPS_PHRASE = "shall take reasonable steps";

const RAW_EXAMPLES = [
  {
    id: "exact",
    tab: "Exact match",
    excerpt:
      "the controller shall have the obligation to erase personal data without undue delay where one of the following grounds applies",
    a: { text: DUTY_PHRASE, label: "Duty" },
    b: { text: DUTY_PHRASE, label: "Duty" },
    headline: "Two annotators, one answer",
    lead:
      "Both annotators pick out “{spanText}” and both call it a Duty; nothing else in the excerpt is marked. Every one of the {words} words therefore gets the same category on both sides.",
    detail:
      "That gives κ = {kappa} and F1 = {f1}: perfect agreement. Be precise about what that says. It says the two annotators did not disagree. It does not say the annotation is right, because neither metric can see a gold standard — a shared mistake produces exactly the same {kappa}. It also depends on the shape of the score: κ reaches 1 only when observed agreement exceeds chance, and it is undefined when chance agreement is already 1. Had both annotators left every word unlabelled, the excerpt would contain no conflict at all and you would get 0/0, not 1.00.",
    points: [
      "Observed agreement: {agreeWords} of {words} words.",
      "Chance agreement: {expectedPct}, because one label plus “no label” is already enough to make chance substantial.",
      "Boundaries and label are identical, so boundary-exact F1 is 1.00 as well.",
    ],
  },
  {
    id: "off-by-one",
    tab: "Off by one word",
    excerpt:
      "the controller shall have the obligation to erase personal data without undue delay where one of the following grounds applies",
    a: { text: CONDITION_PHRASE, label: "Condition" },
    b: { text: "delay where one of the following grounds applies", label: "Condition" },
    headline: "One word too far",
    lead:
      "Same excerpt, and both annotators are after the same condition — but B dragged the selection one word to the left and picked up “delay”. A marks {labelledA} words, B marks {labelledB}.",
    detail:
      "Word-level F1 falls to {f1}. The {labelledA} shared words count as true positives and the one extra word counts as a false positive, which puts precision at {precision} and recall at {recall}. κ falls further, to {kappa}, for two reasons: {agreeWords} of {words} words now agree instead of all of them, and the word that moved shifts both annotators’ marginals, which is exactly what κ tries to correct for. Change the scoring unit and the size of the mistake changes with it. Boundary-exact scoring finds no shared span at all, because B’s range does not equal A’s, so span-level F1 is 0.00. One word is a rounding error to a token classifier and a complete miss to a span extractor — which is why an agreement figure without its unit cannot be read.",
    points: [
      "F1: precision {precision}, recall {recall} → {f1}.",
      "κ: {observedPct} observed against {expectedPct} expected → {kappa}.",
      "Boundary-exact F1: 0.00, because the endpoints differ by exactly one word.",
    ],
  },
  {
    id: "different-labels",
    tab: "Different labels",
    excerpt:
      "the data subject withdraws consent on which the processing is based according to point (a) of Article 6(1), or point (a) of Article 9(2), and where there is no other legal ground for the processing",
    a: { text: CONSENT_PHRASE, label: "Condition" },
    b: { text: CONSENT_PHRASE, label: "Duty" },
    headline: "Same words, different meaning",
    lead:
      "Both annotators select exactly the same {labelledA} words — “{spanText}” — but they do not agree on what those words are: A calls them a Condition, B calls them a Duty.",
    detail:
      "F1 for A’s label collapses to {f1}. The {labelledA} words A calls a Condition are all missed and nothing B marks is a Condition either, so precision and recall are both 0; scoring B’s {otherLabel} instead gives the same 0 from the other direction. κ tells a very different story: {kappa}, a number a reader could easily mistake for moderate agreement. The cause is prevalence. {unlabelled} of the {words} words carry no label and both annotators agree on all of them, so observed agreement stays high at {observedPct}, while chance agreement is {expectedPct}, because a two-word slice barely moves the marginals. This is the kappa paradox: with severely imbalanced categories, a total disagreement on the only content that matters can still produce a middling κ. F1 asks the question the label set actually cares about — did both annotators put the same positive label on the same words — and answers no.",
    points: [
      "F1: no shared positive word, precision 0, recall 0.",
      "κ: {observedPct} observed vs {expectedPct} expected → {kappa}.",
      "Boundary-exact F1: 0.00 too — the spans match, the labels do not. Diagnosis: label confusion, not a boundary error.",
    ],
  },
  {
    id: "one-sided",
    tab: "One side silent",
    excerpt:
      "the controller, taking account of available technology and the cost of implementation, shall take reasonable steps",
    a: { text: STEPS_PHRASE, label: "Duty" },
    b: null,
    headline: "Silence is not a disagreement",
    lead:
      "A marks “{spanText}” as a Duty. B leaves the excerpt completely untouched — no span, no label, nothing to compare against.",
    detail:
      "F1 is {f1}: B offers no positive word, so recall is 0 and precision is 0 for the label A used. κ lands at exactly {kappa}, and that zero is no coincidence. With B labelling nothing, every word B reports is “unlabelled”, so B’s marginal is 1 for no-label and 0 for everything else, which makes chance agreement equal A’s own unlabelled share. Observed agreement is also exactly A’s unlabelled share — {unlabelled} of {words} words — because the only words the two sides agree on are the words A left alone. Observed therefore equals expected, and κ = 0 by construction. Both metrics score the missing annotation as a miss, but they disagree about why: to κ this is chance-level agreement, indistinguishable from an annotator who was simply asleep. Report coverage next to agreement, or a contributor who skipped the task disappears into the average.",
    points: [
      "F1: recall 0, precision 0 — nothing overlaps.",
      "κ: 0.00 exactly, because observed = expected = {observedPct}.",
      "Check completion before interpreting κ: an absent annotation is not a disagreement.",
    ],
  },
];

// ---------------------------------------------------------------------------
// Label styling. Class names stay literal so Tailwind keeps them.
// ---------------------------------------------------------------------------

const LABEL_STYLES = {
  Duty: { color: "#0D5984", chip: "bg-primary/10 text-primary ring-1 ring-inset ring-primary/20" },
  Condition: { color: "#0D8435", chip: "bg-emerald-50 text-emerald-800 ring-1 ring-inset ring-emerald-200" },
  Exception: { color: "#840D22", chip: "bg-rose-50 text-rose-800 ring-1 ring-inset ring-rose-200" },
  "No label": { color: "#94A3B8", chip: "bg-slate-100 text-slate-500 ring-1 ring-inset ring-slate-200" },
};

function labelStyle(label) {
  return LABEL_STYLES[label] ?? LABEL_STYLES["No label"];
}

// ---------------------------------------------------------------------------
// Metrics. Computed once per example from its own spans, so the prose in the
// explanations can interpolate whatever the numbers actually are.
// ---------------------------------------------------------------------------

const format = (value) => (value === null || value === undefined ? "—" : value.toFixed(2));
const percent = (value) => `${Math.round(value * 100)}%`;

function build(raw) {
  const tokens = tokenize(raw.excerpt);
  const spanA = raw.a ? locate(raw.excerpt, raw.a.text, raw.a.label) : null;
  const spanB = raw.b ? locate(raw.excerpt, raw.b.text, raw.b.label) : null;
  const categoriesA = categoriesFor(tokens, spanA);
  const categoriesB = categoriesFor(tokens, spanB);
  const kappa = cohenKappa(categoriesA, categoriesB);
  const focus = spanA ? spanA.label : spanB.label;
  const f1 = labelF1(categoriesA, categoriesB, focus);

  const labelledA = categoriesA.filter((category) => category !== null).length;
  const labelledB = categoriesB.filter((category) => category !== null).length;
  const other = spanA && spanB && spanA.label !== spanB.label ? spanB.label : focus;

  const values = {
    kappa: format(kappa.kappa),
    f1: format(f1.f1),
    precision: format(f1.precision),
    recall: format(f1.recall),
    words: String(tokens.length),
    labelledA: String(labelledA),
    labelledB: String(labelledB),
    unlabelled: String(tokens.length - labelledA),
    agreeWords: String(kappa.agreed),
    observedPct: percent(kappa.observed),
    expectedPct: percent(kappa.expected),
    label: focus,
    otherLabel: other,
    spanText: spanA?.text ?? spanB?.text ?? "",
  };

  return {
    ...raw,
    tokens,
    spanA,
    spanB,
    kappa,
    f1,
    focus,
    labelledA,
    labelledB,
    words: tokens.length,
    match: spansMatch(spanA, spanB),
    values,
  };
}

const examples = RAW_EXAMPLES.map(build);

// ---------------------------------------------------------------------------
// Rendering: split the excerpt at every span boundary so each piece can carry
// its own underline state — shared, one-sided, or plain.
// ---------------------------------------------------------------------------

function paint(excerpt, own, other) {
  const cuts = new Set([0, excerpt.length]);
  for (const span of [own, other]) {
    if (!span) continue;
    cuts.add(span.start);
    cuts.add(span.end);
  }

  const points = [...cuts].sort((left, right) => left - right);
  const segments = [];

  for (let index = 0; index < points.length - 1; index += 1) {
    const start = points[index];
    const end = points[index + 1];
    if (end <= start) continue;

    const inOwn = Boolean(own) && start >= own.start && end <= own.end;
    const inOther = Boolean(other) && start >= other.start && end <= other.end;

    segments.push({
      text: excerpt.slice(start, end),
      state: !inOwn ? "plain" : inOther ? "shared" : "extra",
    });
  }

  return segments;
}

function segmentStyle(label, state) {
  const color = labelStyle(label).color;
  return {
    backgroundColor: `${color}${state === "extra" ? "26" : "1a"}`,
    color: "#16324A",
    textDecorationLine: "underline",
    textDecorationStyle: state === "shared" ? "solid" : "dashed",
    textDecorationColor: color,
    textDecorationThickness: "2px",
    textUnderlineOffset: "3px",
  };
}

function caption(panel) {
  if (!panel.span) return "No annotation on this excerpt.";
  return `Marks “${panel.span.text}” as ${panel.label}.`;
}

// ---------------------------------------------------------------------------
// Step state and navigation.
// ---------------------------------------------------------------------------

const active = ref(0);
const tabEls = [];
const current = computed(() => examples[active.value]);

const panels = computed(() => {
  const example = current.value;
  return {
    A: {
      span: example.spanA,
      label: example.spanA?.label ?? null,
      segments: paint(example.excerpt, example.spanA, example.spanB),
    },
    B: {
      span: example.spanB,
      label: example.spanB?.label ?? null,
      segments: paint(example.excerpt, example.spanB, example.spanA),
    },
  };
});

const boundaryNote = computed(() => {
  const example = current.value;
  if (example.match) return "same endpoints and label";
  if (!example.spanA || !example.spanB) return "B marks nothing";
  if (example.spanA.start !== example.spanB.start || example.spanA.end !== example.spanB.end) {
    return "endpoints differ";
  }
  return "same span, different label";
});

const interpolate = (values, text) =>
  text.replace(/\{(\w+)\}/g, (match, key) => (key in values ? values[key] : match));

const copy = computed(() => {
  const example = current.value;
  const fill = (text) => interpolate(example.values, text);
  return {
    lead: fill(example.lead),
    detail: fill(example.detail),
    points: example.points.map(fill),
  };
});

function go(index) {
  if (index < 0 || index >= examples.length) return;
  active.value = index;
}

function onTabKeydown(event, index) {
  let next = null;
  if (event.key === "ArrowRight") next = (index + 1) % examples.length;
  else if (event.key === "ArrowLeft") next = (index - 1 + examples.length) % examples.length;
  else if (event.key === "Home") next = 0;
  else if (event.key === "End") next = examples.length - 1;
  if (next === null) return;

  event.preventDefault();
  active.value = next;
  nextTick(() => tabEls[next]?.focus());
}
</script>

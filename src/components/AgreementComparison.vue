<template>
  <div id="agreement-alternative" class="card overflow-hidden">
    <div class="border-b border-slate-200/80 bg-gradient-to-r from-secondary-light/70 via-white to-beige/70 px-6 py-7 sm:px-10">
      <p class="eyebrow">Agreement Lab · alternative</p>
      <h2 id="alt-title" class="mt-2 font-slab text-2xl font-medium tracking-tight sm:text-3xl">
        Four annotations, four kinds of disagreement
      </h2>
      <p class="mt-2 max-w-2xl">
        The first four default annotations from the Live Demo above, compared annotator against annotator.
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
        <p class="eyebrow">Example {{ active + 1 }} · {{ current.tab }}</p>
        <p class="mt-3 max-w-3xl leading-relaxed">{{ copy.lead }}</p>

        <ul class="mt-4 grid gap-2.5 sm:grid-cols-2">
          <li
            v-for="point in copy.points"
            :key="point"
            class="rounded-xl border border-slate-200/80 bg-white px-4 py-3 text-sm leading-relaxed"
          >
            {{ point }}
          </li>
        </ul>

        <p class="mt-4 text-xs text-slate-500">
          {{ current.words }} words in the excerpt · A marks {{ current.labelledA }} · B marks {{ current.labelledB }}.
          Solid underline marks text both sides selected, a dashed underline text only one side selected.
        </p>
      </div>

      <div class="border-t border-slate-200/80 px-6 py-8 sm:px-10">
        <h3 class="text-xs font-semibold uppercase tracking-[0.12em] text-slate-500">How this looks in the app</h3>
        <p class="mt-2 max-w-2xl text-sm leading-relaxed">
          In Lawnotation, agreement is computed per character over every document in a task and shown on a
          dedicated metrics page. The table below is a simplified, illustrative preview of that page for this excerpt.
        </p>

        <div class="mt-4 overflow-x-auto rounded-xl border border-slate-200/80 bg-white">
          <table class="w-full min-w-[480px] text-left text-sm">
            <caption class="sr-only">Simplified preview of the agreement metrics for this example</caption>
            <thead>
              <tr class="border-b border-slate-200/80 bg-beige/60 text-xs uppercase tracking-wide text-slate-500">
                <th scope="col" class="px-4 py-2.5 font-semibold">Label</th>
                <th scope="col" class="px-4 py-2.5 font-semibold">Cohen’s κ</th>
                <th scope="col" class="px-4 py-2.5 font-semibold">Strict F1</th>
                <th scope="col" class="px-4 py-2.5 font-semibold">Lenient F1</th>
                <th scope="col" class="px-4 py-2.5 font-semibold">Coverage</th>
              </tr>
            </thead>
            <tbody class="tabular-nums">
              <tr
                v-for="row in current.preview"
                :key="row.label"
                class="border-b border-slate-100 last:border-b-0"
              >
                <th scope="row" class="px-4 py-2.5 font-medium" :class="row.focus ? 'text-slate-900' : 'text-slate-400'">
                  {{ row.label }}
                </th>
                <td class="px-4 py-2.5" :class="row.kappa === null ? 'text-slate-300' : 'text-slate-700'">{{ row.kappa ?? '—' }}</td>
                <td class="px-4 py-2.5" :class="row.strict === null ? 'text-slate-300' : 'text-slate-700'">{{ row.strict ?? '—' }}</td>
                <td class="px-4 py-2.5" :class="row.lenient === null ? 'text-slate-300' : 'text-slate-700'">{{ row.lenient ?? '—' }}</td>
                <td class="px-4 py-2.5" :class="row.coverage === null ? 'text-slate-300' : 'text-slate-700'">{{ row.coverage ?? '—' }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <p class="mt-4 text-xs leading-relaxed text-slate-500">
          Sample values for illustration, not computed here. Strict F1 only credits spans with identical
          boundaries and label; lenient F1 credits overlapping spans. Coverage is the share of the text an
          annotator marked. Text: GDPR, Article 17 (CELEX:32016R0679).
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
import { locate } from "../lib/agreement.js";

// ---------------------------------------------------------------------------
// The four examples. Each one takes a default annotation from the Live Demo
// above and pairs it with a second annotator. `a` is the annotation as shipped;
// `b` is the deviation under discussion. Spans are located by phrase so the
// excerpt and the highlighted text cannot drift apart.
//
// The demo deliberately does not compute agreement scores. It shows what two
// annotators did, and previews the metrics page they would see in the app.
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
    lead:
      "Both annotators pick out the same span and both call it a Duty. Identical span, identical label — the strongest signal two annotators can give.",
    points: [
      "A perfect match on the first pair of annotations suggests the guidelines are clear enough to follow.",
      "One match proves little on its own: agreement only becomes meaningful across many documents.",
    ],
    // Simplified metrics-page preview. Sample values, not computed.
    preview: [
      { label: "Duty", focus: true, kappa: "1.00", strict: "1.00", lenient: "1.00", coverage: "100%" },
      { label: "Condition", kappa: null, strict: null, lenient: null, coverage: null },
      { label: "Exception", kappa: null, strict: null, lenient: null, coverage: null },
    ],
  },
  {
    id: "off-by-one",
    tab: "Off by one word",
    excerpt:
      "the controller shall have the obligation to erase personal data without undue delay where one of the following grounds applies",
    a: { text: CONDITION_PHRASE, label: "Condition" },
    b: { text: "delay where one of the following grounds applies", label: "Condition" },
    lead:
      "Both annotators are after the same condition, but B’s selection runs one word to the left. Boundary slips like this are common in legal text, where clauses run long.",
    points: [
      "Lenient matching still credits the overlap; strict matching does not, because the boundaries differ.",
      "The metrics page shows both scores side by side, so a team can decide how much boundary precision its task needs.",
    ],
    preview: [
      { label: "Condition", focus: true, kappa: "0.87", strict: "0.00", lenient: "0.93", coverage: "100%" },
      { label: "Duty", kappa: null, strict: null, lenient: null, coverage: null },
      { label: "Exception", kappa: null, strict: null, lenient: null, coverage: null },
    ],
  },
  {
    id: "different-labels",
    tab: "Different labels",
    excerpt:
      "the data subject withdraws consent on which the processing is based according to point (a) of Article 6(1), or point (a) of Article 9(2), and where there is no other legal ground for the processing",
    a: { text: CONSENT_PHRASE, label: "Condition" },
    b: { text: CONSENT_PHRASE, label: "Duty" },
    lead:
      "Both annotators select exactly the same span, but they do not agree on what it is: A calls it a Condition, B calls it a Duty. The guidelines need another look before these annotations can be pooled.",
    points: [
      "The spans match, the labels do not — so the problem is interpretation, not where the text was marked.",
      "The per-label breakdown on the metrics page makes confusions like this visible at a glance.",
    ],
    preview: [
      { label: "Condition", focus: true, kappa: "0.44", strict: "0.00", lenient: "0.00", coverage: "100%" },
      { label: "Duty", focus: true, kappa: "0.44", strict: "0.00", lenient: "0.00", coverage: "100%" },
      { label: "Exception", kappa: null, strict: null, lenient: null, coverage: null },
    ],
  },
  {
    id: "one-sided",
    tab: "One side silent",
    excerpt:
      "the controller, taking account of available technology and the cost of implementation, shall take reasonable steps",
    a: { text: STEPS_PHRASE, label: "Duty" },
    b: null,
    lead:
      "A marks the span as a Duty. B leaves the excerpt completely untouched. That is missing work, not disagreement — and the two need different remedies.",
    points: [
      "Coverage shows who annotated what, so a contributor who skipped the task does not disappear into an average.",
      "Agreement scores alone would read this as chance-level agreement; check completion before interpreting κ.",
    ],
    preview: [
      { label: "Duty", focus: true, kappa: "0.00", strict: "0.00", lenient: "0.00", coverage: "0%" },
      { label: "Condition", kappa: null, strict: null, lenient: null, coverage: null },
      { label: "Exception", kappa: null, strict: null, lenient: null, coverage: null },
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
// Build: locate each span inside its excerpt and count marked words for the
// one-line summary under the panels.
// ---------------------------------------------------------------------------

function countWords(text) {
  return text.trim().split(/\s+/).length;
}

function build(raw) {
  const spanA = raw.a ? locate(raw.excerpt, raw.a.text, raw.a.label) : null;
  const spanB = raw.b ? locate(raw.excerpt, raw.b.text, raw.b.label) : null;

  return {
    ...raw,
    spanA,
    spanB,
    words: countWords(raw.excerpt),
    labelledA: spanA ? countWords(spanA.text) : 0,
    labelledB: spanB ? countWords(spanB.text) : 0,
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

const copy = computed(() => {
  const example = current.value;
  return { lead: example.lead, points: example.points };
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

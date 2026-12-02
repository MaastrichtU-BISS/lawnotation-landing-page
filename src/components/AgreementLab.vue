<template>
  <section
    id="agreement-lab"
    class="agreement-lab mx-auto my-16 w-full max-w-6xl border p-6 md:p-8"
    aria-labelledby="agreement-lab-heading"
  >
    <header class="mb-8 max-w-3xl">
      <h2 id="agreement-lab-heading" class="mb-3 text-3xl md:text-4xl">
        Try the Agreement Lab
      </h2>
      <p class="text-base md:text-lg leading-7">
        Change either annotator’s labels to see exact agreement and Cohen’s κ
        update across this fictional sample.
      </p>
    </header>

    <div class="lab-grid">
      <div class="sample-section">
        <h3 class="mb-3 text-xl font-bold">Illustrative legal-text sample</h3>
        <p class="sample-text">
          <mark class="highlight highlight-1">An application must be filed within thirty days after service of the decision.</mark>
          <mark class="highlight highlight-2">If the final day falls on a weekend or public holiday, the deadline moves to the next business day.</mark>
          <mark class="highlight highlight-3">This extension does not apply where a statute sets a different period.</mark>
        </p>
      </div>

      <div class="controls-section">
        <h3 class="mb-3 text-xl font-bold">Compare two annotators</h3>
        <div class="row row-head" aria-hidden="true">
          <span>Annotator A</span><span>Annotator B</span>
        </div>
        <fieldset
          v-for="(span, index) in spans"
          :key="span.id"
          class="row span-controls"
          :class="`row-${span.id}`"
        >
          <legend class="sr-only">Span {{ span.id }}</legend>
          <div class="control-wrapper">
            <label :for="`span-${span.id}-a`" class="control-label">Span {{ span.id }}: Annotator A</label>
            <select
              :id="`span-${span.id}-a`"
              :value="labels.a[index]"
              @change="updateLabel('a', index, $event)"
            >
              <option v-for="label in labelOptions" :key="label" :value="label">
                {{ label }}
              </option>
            </select>
          </div>
          <div class="control-wrapper">
            <label :for="`span-${span.id}-b`" class="control-label">Span {{ span.id }}: Annotator B</label>
            <select
              :id="`span-${span.id}-b`"
              :value="labels.b[index]"
              @change="updateLabel('b', index, $event)"
            >
              <option v-for="label in labelOptions" :key="label" :value="label">
                {{ label }}
              </option>
            </select>
          </div>
        </fieldset>
      </div>
    </div>

    <div
      class="agreement-results mt-8 pt-6"
      :class="{ 'is-updating': isResultUpdating }"
      aria-live="polite"
      aria-atomic="true"
    >
      <p class="mb-3 text-sm text-gray-600">Illustrative results across {{ spans.length }} sample spans</p>
      <dl class="stats">
        <div class="stat">
          <dt class="text-sm font-semibold">Exact agreement</dt>
          <dd class="text-3xl font-bold">{{ agreementPercent }}</dd>
        </div>
        <div class="stat">
          <dt class="text-sm font-semibold">Cohen's κ</dt>
          <dd class="text-3xl font-bold">{{ kappaDisplay }}</dd>
        </div>
      </dl>
    </div>

    <p class="mt-6 text-sm leading-6 text-gray-600">
      Sample text and statistics are illustrative and are not Lawnotation’s live metrics-service output.
    </p>
  </section>
</template>

<script setup>
import { computed, onBeforeUnmount, reactive, ref } from "vue";
import { calculateAgreement } from "../utils/agreement.mjs";

const labelOptions = ["Duty", "Condition", "Exception", "No label"];
const spans = [{ id: 1 }, { id: 2 }, { id: 3 }];
const labels = reactive({
  a: ["Duty", "Condition", "Exception"],
  b: ["Duty", "Condition", "Duty"],
});
const isResultUpdating = ref(false);
const agreement = computed(() => calculateAgreement(labels.a, labels.b));
const agreementPercent = computed(
  () => `${Math.round(agreement.value.exactAgreement * 100)}%`,
);
const kappaDisplay = computed(() =>
  agreement.value.kappa === null
    ? "undefined (no variation in labels)"
    : agreement.value.kappa.toFixed(2),
);

let animationFrame;
let updateTimer;

function updateLabel(annotator, index, event) {
  labels[annotator][index] = event.target.value;
  isResultUpdating.value = false;
  window.cancelAnimationFrame(animationFrame);
  window.clearTimeout(updateTimer);
  animationFrame = window.requestAnimationFrame(() => {
    isResultUpdating.value = true;
    updateTimer = window.setTimeout(() => {
      isResultUpdating.value = false;
    }, 180);
  });
}

onBeforeUnmount(() => {
  window.cancelAnimationFrame(animationFrame);
  window.clearTimeout(updateTimer);
});
</script>

<style scoped>
.agreement-lab {
  --color-surface: #ffffff;
  --color-ink: #1a1a1a;
  --color-border: #d1d5db;
  --color-accent: #0d5984;
  --color-on-accent: #ffffff;
  --color-highlight-1: #fce4d6;
  --color-highlight-2: #d4f1f4;
  --color-highlight-3: #e8d5f2;

  background-color: var(--color-surface);
  border-color: var(--color-border);
  border-radius: 0;
  color: var(--color-ink);
}

h2,
h3 {
  font-family: "Roboto Slab Variable", Georgia, serif;
  color: var(--color-ink);
}

.lab-grid {
  display: grid;
  grid-template-columns: 1.1fr 0.9fr;
  gap: 2rem;
}

.sample-section,
.controls-section {
  display: flex;
  flex-direction: column;
}

.sample-text {
  margin: 0;
  font-size: 1.12rem;
  line-height: 2;
  color: var(--color-ink);
}

.row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  align-items: center;
  gap: 0.5rem;
  margin: 0;
  min-width: 0;
  padding: 0.6rem 0;
}

.row-head {
  font-size: 0.9rem;
  font-weight: 700;
  color: var(--color-ink);
}

.row.span-controls {
  border-top: 1px solid var(--color-border);
  padding: 0.6rem 0.75rem;
  border-radius: 0;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.5rem;
}

.control-wrapper {
  display: flex;
  flex-direction: column;
}

.control-label {
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--color-ink);
  margin-bottom: 0.25rem;
}

@media (max-width: 768px) {
  .lab-grid {
    grid-template-columns: 1fr;
  }

  .row.span-controls {
    grid-template-columns: 1fr;
    gap: 1rem;
  }

  .control-label {
    display: inline;
  }
}

.stats {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1.5rem;
}

.stat {
  padding: 1rem 0;
}

.stat dt {
  color: var(--color-ink);
}

.stat dd {
  color: var(--color-accent);
  margin-top: 0.5rem;
}

.highlight {
  color: inherit;
  padding: 0.2rem 0.25rem;
  -webkit-box-decoration-break: clone;
  box-decoration-break: clone;
}

.sample-text .highlight {
  background: transparent;
  border-radius: 0;
}

.sample-text .highlight-1 {
  background-color: var(--color-highlight-1);
}

.sample-text .highlight-2 {
  background-color: var(--color-highlight-2);
}

.sample-text .highlight-3 {
  background-color: var(--color-highlight-3);
}

.span-controls {
  border-color: var(--color-border);
}

.row-1 { background-color: var(--color-highlight-1); }
.row-2 { background-color: var(--color-highlight-2); }
.row-3 { background-color: var(--color-highlight-3); }

select {
  width: 100%;
  min-height: 44px;
  border: 1px solid var(--color-border);
  background-color: var(--color-surface);
  color: var(--color-ink);
  padding: 0.5rem 0.5rem;
  border-radius: 0;
  font-size: 1rem;
  font-family: Arial, Helvetica, sans-serif;
}

select:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}

.agreement-results {
  border-color: var(--color-border);
  transition: opacity 180ms ease, transform 180ms ease;
}

.agreement-results.is-updating {
  opacity: 0.85;
  transform: translateY(-2px);
}

@media (prefers-reduced-motion: reduce) {
  .agreement-results {
    transition: none;
  }
}
</style>

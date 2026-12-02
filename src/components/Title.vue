<template>
  <section id="home" class="intro-title-section bg-[length:80px] z-0" ref="scrollRef">
    <div class="container mx-auto p-4 pb-8 flex flex-col gap-4 lg:gap-8">
      <div class="catch-title">
        <h1
          class="font-roboto-slab text-5xl leading-snug md:text-6xl md:leading-snug lg:text-7xl lg:leading-snug text-center"
        >
          Find legal documents. Coordinate annotation. Compare agreement.
        </h1>
      </div>
      <div class="supporting-text text-center max-w-2xl mx-auto mb-4">
        <p class="text-base md:text-lg leading-relaxed">
          Find decisions by ECLI or bring your own documents. Set up an annotation task, work with a team, and inspect how consistently you apply your labels. Available as free hosted use or self-hosted deployment.
        </p>
      </div>
      <div class="cta-group flex flex-col gap-3 md:flex-row md:justify-center md:flex-wrap md:gap-4">
        <a href="https://app.lawnotation.org/auth/login" class="cta-primary">
          Start now
        </a>
        <a href="https://docs.lawnotation.org" target="_blank" class="cta-secondary">
          How to get started
        </a>
        <a href="https://app.lawnotation.org/archives" target="_blank" class="cta-secondary">
          Find documents
        </a>
        <a href="https://github.com/MaastrichtU-BISS/lawnotation" target="_blank" class="cta-secondary">
          Our code
        </a>
      </div>
    </div>
  </section>
</template>

<script setup>
import { onScrollIntersect } from "../composables/onScrollIntersect";
import { ref, onMounted, onUnmounted } from "vue";

const observer = ref({});
const scrollRef = ref({});

const emit = defineEmits(["home"]);

function onEnter(entry) {
  emit("home");
}
// When the component is mounted, start observing
onMounted(() => {
  observer.value = onScrollIntersect(scrollRef.value, onEnter);
});

// When the component is removed, disconnect the observer (clean-up step)
onUnmounted(() => {
  observer.value.disconnect();
});
</script>

<style scoped>
h1 {
  color: var(--color-ink, #1a1a1a);
}

.supporting-text p {
  color: var(--color-ink, #1a1a1a);
  font-size: 1rem;
  line-height: 1.6;
}

.cta-group {
  padding-top: 1rem;
}

.cta-primary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.75rem 2rem;
  background-color: var(--color-accent, #0d5984);
  color: var(--color-on-accent, #ffffff);
  border: 1px solid var(--color-accent, #0d5984);
  text-decoration: none;
  font-weight: 500;
  min-height: 44px;
  font-size: 1rem;
  transition: opacity 150ms ease;
}

.cta-primary:hover,
.cta-primary:focus {
  opacity: 0.9;
}

.cta-primary:focus-visible {
  outline: 2px solid var(--color-accent, #0d5984);
  outline-offset: 2px;
}

.cta-secondary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.75rem 2rem;
  background-color: var(--color-surface, #ffffff);
  color: var(--color-accent, #0d5984);
  border: 1px solid var(--color-border, #d1d5db);
  text-decoration: none;
  font-weight: 500;
  min-height: 44px;
  font-size: 1rem;
  transition: background-color 150ms ease, border-color 150ms ease;
}

.cta-secondary:hover,
.cta-secondary:focus {
  background-color: #f9fafb;
}

.cta-secondary:focus-visible {
  outline: 2px solid var(--color-accent, #0d5984);
  outline-offset: 2px;
}

@media (prefers-reduced-motion: reduce) {
  .cta-primary,
  .cta-secondary {
    transition: none;
  }
}
</style>


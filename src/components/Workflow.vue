<template>
  <section id="workflow" class="workflow-section py-12 md:py-16 lg:py-20">
    <div class="container mx-auto px-4 max-w-4xl">
      <h2 class="font-roboto-slab text-3xl md:text-4xl mb-12 md:mb-16 text-center">
        How it works
      </h2>
      
      <div class="workflow-steps">
        <div class="workflow-step">
          <div class="step-number">1</div>
          <h3 class="font-roboto-slab text-xl md:text-2xl mb-2">
            Find or upload
          </h3>
          <p class="text-base md:text-lg leading-relaxed text-gray-700">
            Search our database of legal decisions by ECLI identifier, or upload your own documents to begin annotation.
          </p>
        </div>

        <div class="workflow-step">
          <div class="step-number">2</div>
          <h3 class="font-roboto-slab text-xl md:text-2xl mb-2">
            Assign a team
          </h3>
          <p class="text-base md:text-lg leading-relaxed text-gray-700">
            Create an annotation task, define your label scheme, and invite team members to participate in labeling.
          </p>
        </div>

        <div class="workflow-step">
          <div class="step-number">3</div>
          <h3 class="font-roboto-slab text-xl md:text-2xl mb-2">
            Compare and share
          </h3>
          <p class="text-base md:text-lg leading-relaxed text-gray-700">
            Calculate agreement statistics to evaluate consistency, then publish your annotations and insights for reuse.
          </p>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
const emit = defineEmits(["workflow"]);
</script>

<style scoped>
.workflow-section {
  background-color: var(--color-surface, #ffffff);
  color: var(--color-ink, #1a1a1a);
}

h2 {
  color: var(--color-ink, #1a1a1a);
}

h3 {
  color: var(--color-ink, #1a1a1a);
}

.workflow-steps {
  display: flex;
  flex-direction: column;
  gap: 3rem;
}

.workflow-step {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.step-number {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 3rem;
  height: 3rem;
  background-color: transparent;
  border: 2px solid var(--color-accent, #0d5984);
  color: var(--color-accent, #0d5984);
  font-size: 1.25rem;
  font-weight: bold;
  border-radius: 0;
  margin-bottom: 1.5rem;
  font-family: "Roboto Slab Variable", Georgia, serif;
}

.workflow-step p {
  color: var(--color-ink, #1a1a1a);
}

@media (min-width: 768px) {
  .workflow-steps {
    gap: 4rem;
  }

  .step-number {
    font-size: 1.5rem;
    width: 3.5rem;
    height: 3.5rem;
  }
}
</style>

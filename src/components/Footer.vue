<template>
  <footer id="contact" class="bg-white px-4 py-12 md:py-16">
    <Partners />
    <section class="mt-12 lg:mt-16 max-w-4xl mx-auto" ref="scrollRef">
      <h3 class="font-roboto-slab text-2xl md:text-3xl mb-4">
        Interested in joining the development or in using the platform?
      </h3>
      <p class="text-lg md:text-xl leading-relaxed mb-6">
        Send an email to:
        <a
          class="underline underline-offset-2 text-[#0D5984]"
          href="mailto:biss-devs@maastrichtuniversity.nl"
          >biss-devs@maastrichtuniversity.nl</a
        >
      </p>
      
      <div class="mt-8 pt-8 border-t border-gray-200">
        <p class="text-base text-gray-700 mb-4">Ready to get started?</p>
        <a href="https://app.lawnotation.org/auth/login" class="inline-block text-[#0D5984] hover:underline text-base font-medium">
          Start now →
        </a>
      </div>
      
      <div class="mt-8 pt-8 border-t border-gray-200 text-sm text-gray-600">
        <p>Lawnotation is open source and free to use. Visit our code repository or self-host your own instance.</p>
        <a href="https://github.com/MaastrichtU-BISS/lawnotation" class="inline-block mt-4 text-blue-600 hover:underline">
          View on GitHub →
        </a>
      </div>
    </section>
  </footer>
</template>

<script setup>
import Partners from "./Partners.vue";
import { onScrollIntersect } from "../composables/onScrollIntersect";
import { ref, onMounted, onUnmounted } from "vue";

const observer = ref({});
const scrollRef = ref({});

function onEnter() {
  // Emit contact event if needed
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

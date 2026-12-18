<template>
  <div
    ref="rootRef"
    class="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-card"
    role="region"
    aria-label="Lawnotation workflow animation"
  >
    <div class="showcase-stage relative aspect-[16/10] w-full overflow-hidden sm:aspect-[16/9]">
      <canvas ref="canvasRef" class="block h-full w-full" aria-hidden="true"></canvas>
    </div>

    <div
      class="border-t border-slate-200/80 bg-slate-50/85"
      :class="compact ? 'px-3.5 py-3 sm:px-4 sm:py-3.5' : 'px-4 py-3.5 sm:px-6 sm:py-4'"
    >
      <div class="flex items-center gap-3">
        <button
          type="button"
          class="inline-flex shrink-0 items-center justify-center rounded-full border border-slate-300/90 bg-white text-ink shadow-sm transition hover:border-primary/40 hover:bg-secondary-light/70 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-slate-50"
          :class="compact ? 'h-8 w-8' : 'h-9 w-9'"
          :aria-label="isPlaying ? 'Pause workflow animation' : 'Play workflow animation'"
          :aria-pressed="isPlaying"
          @click="togglePlay"
        >
          <svg
            v-if="isPlaying"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="currentColor"
            class="h-4 w-4"
            aria-hidden="true"
          >
            <path
              d="M5.75 3a.75.75 0 0 0-.75.75v12.5c0 .414.336.75.75.75h1.5a.75.75 0 0 0 .75-.75V3.75A.75.75 0 0 0 7.25 3h-1.5ZM12.75 3a.75.75 0 0 0-.75.75v12.5c0 .414.336.75.75.75h1.5a.75.75 0 0 0 .75-.75V3.75a.75.75 0 0 0-.75-.75h-1.5Z"
            />
          </svg>
          <svg
            v-else
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="currentColor"
            class="h-4 w-4 translate-x-[1px]"
            aria-hidden="true"
          >
            <path
              d="M6.3 2.84A1.5 1.5 0 0 0 4 4.11v11.78a1.5 1.5 0 0 0 2.3 1.27l9.344-5.891a1.5 1.5 0 0 0 0-2.538L6.3 2.841Z"
            />
          </svg>
        </button>

        <div class="grid min-w-0 flex-1 items-center">
          <span
            v-for="scene in scenes"
            :key="`sizer-${scene.id}`"
            class="pointer-events-none invisible col-start-1 row-start-1 select-none font-medium leading-snug"
            :class="compact ? 'text-xs sm:text-[13px]' : 'text-sm sm:text-[15px]'"
            aria-hidden="true"
          >
            {{ scene.caption }}
          </span>
          <Transition name="showcase-caption" mode="out-in">
            <p
              :key="activeScene.id"
              class="col-start-1 row-start-1 font-medium leading-snug text-ink"
              :class="compact ? 'text-xs sm:text-[13px]' : 'text-sm sm:text-[15px]'"
              data-testid="showcase-caption"
            >
              {{ activeScene.caption }}
            </p>
          </Transition>
        </div>

        <span
          class="hidden shrink-0 font-mono text-xs tabular-nums text-slate-400 sm:inline-block"
          aria-hidden="true"
        >
          {{ String(activeIndex + 1).padStart(2, "0") }} / {{ String(scenes.length).padStart(2, "0") }}
        </span>
      </div>

      <div
        class="grid grid-cols-5 gap-1.5 sm:gap-2"
        :class="compact ? 'mt-2.5' : 'mt-3 sm:gap-2.5'"
        role="group"
        aria-label="Workflow steps"
      >
        <button
          v-for="(scene, index) in scenes"
          :key="scene.id"
          type="button"
          class="group rounded-md px-0.5 py-1 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-slate-50"
          :aria-current="index === activeIndex ? 'step' : undefined"
          @click="selectScene(scene)"
        >
          <span class="block h-1 w-full overflow-hidden rounded-full bg-slate-200/90">
            <span
              :ref="(el) => setBarRef(el, index)"
              class="block h-full w-full origin-left rounded-full transition-colors group-hover:bg-primary"
              :class="index === activeIndex ? 'bg-primary' : 'bg-secondary-dark'"
              style="transform: scaleX(0)"
            ></span>
          </span>
          <span
            class="mt-1.5 block truncate text-[11px] font-medium transition-colors sm:text-xs"
            :class="index === activeIndex ? 'font-semibold text-ink' : 'text-slate-500 group-hover:text-ink'"
          >
            {{ scene.label }}
          </span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import {
  WORKFLOW_DURATION,
  WORKFLOW_SCENES,
  drawWorkflowFrame,
  sceneAtTime,
} from "../lib/workflowCanvas";

const props = defineProps({
  compact: {
    type: Boolean,
    default: false,
  },
});

const scenes = WORKFLOW_SCENES;
const rootRef = ref(null);
const canvasRef = ref(null);
const barRefs = [];

const isPlaying = ref(true);
const activeSceneId = ref(scenes[0].id);

const activeIndex = computed(() => {
  const idx = scenes.findIndex((s) => s.id === activeSceneId.value);
  return idx >= 0 ? idx : 0;
});
const activeScene = computed(() => scenes[activeIndex.value]);

let currentTime = 0;
let lastFrameMs = 0;
let rafId = 0;
let isInView = true;
let isTabVisible = true;
let resizeObserver = null;
let intersectionObserver = null;

function setBarRef(el, index) {
  barRefs[index] = el;
}

function updateProgressBars(t) {
  const wrapped = ((t % WORKFLOW_DURATION) + WORKFLOW_DURATION) % WORKFLOW_DURATION;
  for (let i = 0; i < scenes.length; i++) {
    const bar = barRefs[i];
    if (!bar) continue;
    const s = scenes[i];
    let ratio = 0;
    if (wrapped >= s.end) {
      ratio = 1;
    } else if (wrapped > s.start) {
      ratio = (wrapped - s.start) / (s.end - s.start);
    }
    bar.style.transform = `scaleX(${Math.max(0, Math.min(1, ratio))})`;
  }
}

function renderAt(t) {
  const el = canvasRef.value;
  if (!el) return;
  const W = el.clientWidth;
  const H = el.clientHeight;
  if (!W || !H) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const targetW = Math.round(W * dpr);
  const targetH = Math.round(H * dpr);
  if (el.width !== targetW || el.height !== targetH) {
    el.width = targetW;
    el.height = targetH;
  }

  const ctx = el.getContext("2d");
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  drawWorkflowFrame(ctx, t, W, H);

  const nextScene = sceneAtTime(t);
  if (activeSceneId.value !== nextScene.id) {
    activeSceneId.value = nextScene.id;
  }
  updateProgressBars(t);
}

function stopLoop() {
  if (rafId) {
    cancelAnimationFrame(rafId);
    rafId = 0;
  }
  lastFrameMs = 0;
}

function tick(now) {
  if (!isPlaying.value || !isInView || !isTabVisible) {
    stopLoop();
    return;
  }
  if (lastFrameMs) {
    const dt = Math.min((now - lastFrameMs) / 1000, 0.1);
    currentTime = (currentTime + dt) % WORKFLOW_DURATION;
  }
  lastFrameMs = now;
  renderAt(currentTime);
  rafId = requestAnimationFrame(tick);
}

function syncLoop() {
  if (isPlaying.value && isInView && isTabVisible) {
    if (!rafId) {
      lastFrameMs = 0;
      rafId = requestAnimationFrame(tick);
    }
  } else {
    stopLoop();
  }
}

function togglePlay() {
  isPlaying.value = !isPlaying.value;
  syncLoop();
}

function selectScene(scene) {
  currentTime = isPlaying.value ? scene.start : scene.previewTime;
  lastFrameMs = 0;
  renderAt(currentTime);
  syncLoop();
}

function handleVisibilityChange() {
  isTabVisible = document.visibilityState !== "hidden";
  syncLoop();
}

onMounted(() => {
  const prefersReduced =
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (prefersReduced) {
    // Show the side-by-side annotator comparison with agreement score as a rich static frame.
    isPlaying.value = false;
    currentTime = scenes[3].previewTime;
  } else {
    isPlaying.value = true;
    currentTime = 0;
  }

  renderAt(currentTime);

  if (typeof ResizeObserver !== "undefined" && canvasRef.value) {
    resizeObserver = new ResizeObserver(() => renderAt(currentTime));
    resizeObserver.observe(canvasRef.value);
  }

  if (typeof IntersectionObserver !== "undefined" && rootRef.value) {
    intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        isInView = Boolean(entry?.isIntersecting);
        syncLoop();
      },
      { threshold: 0.05 }
    );
    intersectionObserver.observe(rootRef.value);
  }

  document.addEventListener("visibilitychange", handleVisibilityChange);
  syncLoop();
});

onBeforeUnmount(() => {
  stopLoop();
  resizeObserver?.disconnect();
  intersectionObserver?.disconnect();
  document.removeEventListener("visibilitychange", handleVisibilityChange);
});
</script>

<style scoped>
.showcase-stage {
  background: radial-gradient(
    ellipse 85% 75% at 50% 42%,
    rgba(233, 240, 244, 0.72),
    rgba(255, 255, 255, 1) 75%
  );
}

.showcase-caption-enter-active,
.showcase-caption-leave-active {
  transition: opacity 220ms ease, transform 220ms ease;
}

.showcase-caption-enter-from {
  opacity: 0;
  transform: translateY(4px);
}

.showcase-caption-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>

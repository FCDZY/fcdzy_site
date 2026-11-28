<script setup lang="ts">
import { computed, ref } from 'vue'
import HeroParallax from '@/components/HeroParallax.vue'
import { useSiteStore } from '@/stores/site'
import { SITE_SHORT_NAME } from '@/constants/site'

const site = useSiteStore()
const heroRef = ref<HTMLElement | null>(null)

const bannerTitle = computed(() => site.config.homeBannerTitle || site.siteName)
const bannerSubtitle = computed(() => site.config.homeBannerSubtitle || '')
const heroImage = computed(() =>
  document.documentElement.classList.contains('dark')
    ? site.config.homeHeroImageDark || site.config.homeHeroImage
    : site.config.homeHeroImage || site.config.homeHeroImageDark
)

/** 光斑跟随指针（背景视差由 HeroParallax 自己处理） */
function onPointerMove(event: PointerEvent) {
  const el = heroRef.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  el.style.setProperty('--spot-x', `${((event.clientX - rect.left) / rect.width) * 100}%`)
  el.style.setProperty('--spot-y', `${((event.clientY - rect.top) / rect.height) * 100}%`)
  el.style.setProperty('--spot-o', '1')
}

function onPointerLeave() {
  heroRef.value?.style.setProperty('--spot-o', '0')
}

/** 下滑箭头：滚过 Hero 即可，内页内容紧接其后 */
function scrollDown() {
  const el = heroRef.value
  if (!el) return
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({ top: el.offsetHeight, behavior: reduce ? 'auto' : 'smooth' })
}
</script>

<template>
  <section ref="heroRef" class="hero" @pointermove="onPointerMove" @pointerleave="onPointerLeave">
    <HeroParallax :fallback-src="heroImage" />
    <div class="hero-overlay" aria-hidden="true" />
    <div class="hero-spot" aria-hidden="true" />

    <div class="container hero-content">
      <p class="hero-brand">{{ SITE_SHORT_NAME }}</p>
      <h1 class="hero-title">{{ bannerTitle }}</h1>
      <p v-if="bannerSubtitle" class="hero-subtitle">{{ bannerSubtitle }}</p>
    </div>

    <button class="hero-scroll" type="button" aria-label="下滑查看内容" @click="scrollDown">
      <svg
        viewBox="0 0 24 24"
        width="26"
        height="26"
        fill="none"
        stroke="currentColor"
        stroke-width="2.6"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="m6 6 6 6 6-6" />
        <path d="m6 13 6 6 6-6" />
      </svg>
    </button>
  </section>
</template>

<style scoped>
.hero {
  position: relative;
  display: flex;
  align-items: center;
  /* 按原图 1920×873 的比例算高度，整幅画连底部桥架一起露出 */
  height: 58vh;
  height: min(calc(100vw * 0.4547), 84vh);
  overflow: hidden;
  isolation: isolate;
}

.hero-overlay {
  position: absolute;
  inset: 0;
  z-index: 1;
  background: linear-gradient(180deg, rgba(10, 14, 20, 0.34) 0%, rgba(10, 14, 20, 0.1) 14%, transparent 30%);
}

.hero-content {
  position: relative;
  z-index: 2;
  text-align: center;
}

.hero-brand {
  margin: 0 0 10px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.42em;
  color: rgba(255, 255, 255, 0.82);
  text-shadow: 0 1px 6px rgba(4, 10, 18, 0.5);
}

.hero-title {
  margin: 0;
  font-family: 'Songti SC', 'Noto Serif SC', STSong, SimSun, Georgia, serif;
  font-size: clamp(28px, 3.4vw, 46px);
  font-weight: 700;
  line-height: 1.28;
  color: #fff;
  text-shadow: 0 2px 18px rgba(4, 10, 18, 0.55), 0 1px 3px rgba(4, 10, 18, 0.45);
}

.hero-subtitle {
  margin: 14px 0 0;
  font-size: 14px;
  letter-spacing: 0.06em;
  color: rgba(255, 255, 255, 0.9);
  text-shadow: 0 1px 10px rgba(4, 10, 18, 0.6);
}

.hero-scroll {
  position: absolute;
  bottom: 22px;
  left: 50%;
  z-index: 3;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  color: #fff;
  cursor: pointer;
  background: transparent;
  border: 0;
  filter: drop-shadow(0 2px 6px rgba(0, 0, 0, 0.55));
  transform: translateX(-50%);
  animation: hero-bob 2.4s ease-in-out infinite;
}

.hero-scroll:hover {
  filter: drop-shadow(0 2px 10px rgba(0, 0, 0, 0.75));
}

@keyframes hero-bob {
  0%,
  100% {
    transform: translateX(-50%) translateY(0);
  }
  50% {
    transform: translateX(-50%) translateY(7px);
  }
}

.hero-spot {
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
  background: radial-gradient(
    240px circle at var(--spot-x, 50%) var(--spot-y, 50%),
    rgba(255, 255, 255, 0.1) 0%,
    rgba(255, 255, 255, 0.04) 40%,
    transparent 70%
  );
  opacity: var(--spot-o, 0);
  transition: opacity 0.3s ease;
}

@media (max-width: 960px) {
  .hero {
    height: 68svh;
    min-height: 380px;
  }

  .hero-subtitle {
    font-size: 12.5px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .hero-scroll {
    animation: none;
  }

  .hero-spot {
    display: none;
  }
}
</style>

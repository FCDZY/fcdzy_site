<script setup lang="ts">
import { useRouter } from 'vue-router'
import PageHero from '@/components/PageHero.vue'
import ProfileCard from '@/components/ProfileCard.vue'
import SiteHeader from '@/components/SiteHeader.vue'

withDefaults(defineProps<{ articleCount?: number }>(), { articleCount: 0 })

const router = useRouter()

/** 个人卡里的搜索：内页统一回首页并带上关键词 */
function onSearch(keyword: string) {
  router.push({ path: '/', query: { keyword } })
}
</script>

<template>
  <div class="shell">
    <PageHero />

    <div class="shell-body">
      <SiteHeader />
      <div class="container shell-grid">
        <ProfileCard :article-count="articleCount" :top-offset="0" @search="onSearch" />
        <main class="shell-main">
          <slot />
        </main>
      </div>
    </div>
  </div>
</template>

<style scoped>
.shell-body {
  position: relative;
  padding-bottom: 72px;
}

.shell-grid {
  display: grid;
  /* 与首页同一套几何：内容在左、个人卡在右 */
  grid-template-columns: minmax(0, 1fr) 260px;
  gap: 22px;
  align-items: start;
  margin-top: 44px;
  max-width: none;
  width: calc(100% - 159px);
  margin-left: 144px;
}

.shell-main {
  position: relative;
  grid-column: 1;
  grid-row: 1;
  min-width: 0;
}

/* 与首页同一条细线：内容右缘 1162 → 线 1190 → 个人卡 1218 */
.shell-main::after {
  content: '';
  position: absolute;
  top: 0;
  bottom: 0;
  right: 177px;
  width: 1px;
  background: var(--row-line);
  pointer-events: none;
}

/* 与首页保持同一套几何：内容右留 205px、个人卡左移 171px */
@media (min-width: 961px) {
  .shell-main {
    padding-right: 205px;
  }

  .shell-grid :deep(.profile) {
    margin-left: -171px;
    width: 260px;
    justify-self: start;
  }
}

@media (max-width: 960px) {
  .shell-main::after {
    display: none;
  }

  .shell-grid {
    grid-template-columns: minmax(0, 1fr);
    width: 100%;
    margin-left: auto;
    gap: 26px;
  }

  .shell-main {
    grid-column: 1;
    grid-row: 1;
  }

  /* 手机上内容在前、个人卡在后 */
  .shell-grid :deep(.profile) {
    grid-column: 1;
    grid-row: 2;
    margin-top: 0;
    position: static;
  }
}
</style>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { useSiteStore } from '@/stores/site'

const props = withDefaults(
  defineProps<{
    /** 文章总数（首页传已过滤后的总数，内页可传全站总数） */
    articleCount?: number
    /** 与左侧内容顶部对齐的偏移：首页 62，内页 0 */
    topOffset?: number
  }>(),
  { articleCount: 0, topOffset: 62 }
)

const emit = defineEmits<{ search: [keyword: string] }>()

const site = useSiteStore()
const route = useRoute()
const keyword = ref('')

const avatarUrl = computed(() => site.config.authorAvatar || '')
const authorName = computed(() => site.config.authorName || '站长')
const authorBio = computed(() => site.config.authorBio || '')
const bannerTitle = computed(() => '')

const navs = [
  { label: '首页', to: '/' },
  { label: '分类', to: '/categories' },
  { label: '专题', to: '/topics' },
  { label: '关于', to: '/about' }
]

function isActive(to: string) {
  if (to === '/') return route.path === '/'
  return route.path === to || route.path.startsWith(`${to}/`)
}

function submit() {
  const value = keyword.value.trim()
  if (!value) return
  emit('search', value)
}
</script>

<template>
  <aside class="profile" :style="{ marginTop: `${props.topOffset}px` }">
    <div class="profile-avatar">
      <img v-if="avatarUrl" :src="avatarUrl" :alt="authorName" />
      <span v-else class="avatar-fallback">{{ authorName.slice(0, 1) }}</span>
    </div>
    <h2 class="profile-name">{{ authorName }}</h2>
    <p class="profile-bio">{{ authorBio }}</p>

    <div class="profile-social">
      <a
        v-if="site.config.githubUrl"
        class="social-link"
        :href="site.config.githubUrl"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="GitHub"
      >
        <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
          <path
            d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.8c-2.8.6-3.4-1.3-3.4-1.3-.4-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.3 1.1 2.9.8.1-.7.3-1.1.6-1.4-2.2-.3-4.6-1.1-4.6-5 0-1.1.4-2 1-2.7-.1-.3-.4-1.3.1-2.7 0 0 .8-.3 2.7 1a9.4 9.4 0 0 1 5 0c1.9-1.3 2.7-1 2.7-1 .5 1.4.2 2.4.1 2.7.6.7 1 1.6 1 2.7 0 3.9-2.4 4.7-4.6 5 .4.3.7 1 .7 2v3c0 .3.2.6.7.5A10 10 0 0 0 12 2z"
          />
        </svg>
      </a>
      <a v-if="site.config.email" class="social-link" :href="`mailto:${site.config.email}`" aria-label="Email">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
          <rect x="3" y="5.5" width="18" height="13" rx="2.5" />
          <path d="m4 7.5 8 5.5 8-5.5" />
        </svg>
      </a>
    </div>

    <div class="profile-divider profile-divider--align-top" aria-hidden="true"></div>

    <div class="profile-stats">
      <div class="stat">
        <b>{{ articleCount }}</b>
        <span>文章</span>
      </div>
      <div class="stat">
        <b>{{ site.categories.length }}</b>
        <span>分类</span>
      </div>
      <div class="stat">
        <b>{{ site.tags.length }}</b>
        <span>标签</span>
      </div>
    </div>

    <div class="profile-divider" aria-hidden="true"></div>

    <nav class="profile-nav">
      <router-link
        v-for="item in navs"
        :key="item.to"
        class="nav-item"
        :class="{ 'is-on': isActive(item.to) }"
        :to="item.to"
        >{{ item.label }}</router-link
      >
    </nav>

    <form class="profile-search" @submit.prevent="submit">
      <input
        v-model="keyword"
        class="profile-search-input"
        type="search"
        placeholder="搜索文章…"
        aria-label="搜索文章"
      />
      <button class="profile-search-btn" type="submit" aria-label="搜索">
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
      </button>
    </form>
  </aside>
</template>

<style scoped>
.profile {
  position: sticky;
  z-index: 2;
  grid-column: 2;
  grid-row: 1;
  top: calc(var(--header-height, 62px) + 16px);
  padding: 22px 18px 16px;
  text-align: center;
  background: var(--profile-surface);
  border: 0;
  border-radius: 18px;
  box-shadow: none;
  /* 卡片内统一一套黑体：思源黑体优先，缺失时回落系统黑体 */
  font-family: 'Noto Sans SC', 'Source Han Sans SC', 'PingFang SC', 'Microsoft YaHei', sans-serif;
}

.profile-avatar {
  width: 88px;
  height: 88px;
  margin: 0 auto 10px;
  overflow: hidden;
  background: var(--surface-muted, rgba(15, 23, 42, 0.06));
  border: 3px solid var(--profile-surface);
  border-radius: 50%;
  box-shadow: 0 8px 22px rgba(16, 24, 40, 0.14);
}

.profile-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.avatar-fallback {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  font-size: 26px;
  font-weight: 700;
  color: var(--text-3);
}

.profile-name {
  margin: 0;
  font-size: 17px;
  font-weight: 600;
  color: var(--text-1);
}

.profile-bio {
  margin: 6px 0 0;
  font-size: 11.5px;
  line-height: 1.7;
  color: var(--text-3);
}

.profile-social {
  display: flex;
  gap: 14px;
  justify-content: center;
  margin-top: 10px;
  color: var(--text-3);
}

.social-link {
  display: inline-flex;
  color: inherit;
  opacity: 0.8;
  transition: opacity 0.18s ease;
}

.social-link:hover {
  opacity: 1;
}

.profile-divider {
  height: 1px;
  margin: 15px 0;
  background: var(--row-line);
}

.profile-divider--align-top {
  margin-top: 30px;
}

.profile-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
}

.stat {
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.stat b {
  font-size: 17px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  color: var(--text-1);
}

.stat span {
  font-size: 10.5px;
  color: var(--text-3);
}

.stat + .stat {
  border-left: 1px solid var(--border-soft, rgba(15, 23, 42, 0.08));
}

.profile-nav {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 0;
  text-align: center;
}

.nav-item {
  display: block;
  padding: 11px 12px;
  font-size: 15px;
  font-weight: 600;
  color: var(--row-title);
  text-align: center;
  text-decoration: none;
  background: var(--profile-pill);
  border-radius: 10px;
  transition: background-color 0.18s ease, color 0.18s ease;
}

.nav-item:hover {
  background: var(--profile-pill-hover);
}

.nav-item.is-on,
.nav-item.is-on:hover {
  color: #fff;
  background: var(--brand);
}

html.dark .nav-item.is-on,
html.dark .nav-item.is-on:hover {
  color: #0b1220;
}

.profile-search {
  display: flex;
  gap: 8px;
  align-items: center;
  height: 38px;
  margin-top: 14px;
  padding: 0 6px 0 14px;
  background: var(--profile-pill);
  border: 1px solid var(--row-line);
  border-radius: 999px;
}

.profile-search-input {
  flex: 1;
  min-width: 0;
  padding: 0;
  font-size: 13px;
  color: var(--row-title);
  background: transparent;
  border: 0;
  outline: none;
}

.profile-search-input::placeholder {
  color: var(--meta-faint);
  letter-spacing: 0.5px;
}

.profile-search-btn {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  color: var(--meta-faint);
  cursor: pointer;
  background: transparent;
  border: 0;
  transition: color 0.18s ease;
}

.profile-search-btn:hover {
  color: var(--row-title);
}
</style>

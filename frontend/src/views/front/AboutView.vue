<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { publicApi } from '@/api'
import { useSiteStore } from '@/stores/site'
import { renderMarkdown } from '@/composables/useMarkdown'
import { useSeo } from '@/composables/useSeo'
import PageShell from '@/components/PageShell.vue'
import type { Article } from '@/types'

/**
 * 「关于」页正文复用文章系统：后台新建一篇 slug 为 about 的文章即可，
 * 它不会出现在文章列表 / 首页 / 搜索里（后端 specPublic 已排除）。
 */
const ABOUT_SLUG = 'about'

const site = useSiteStore()
const article = ref<Article | null>(null)
const loading = ref(true)

const html = computed(() => (article.value?.content ? renderMarkdown(article.value.content).html : ''))
const articleCount = computed(() => site.categories.reduce((sum, item) => sum + (item.articleCount || 0), 0))

async function loadAbout() {
  loading.value = true
  try {
    article.value = await publicApi.article(ABOUT_SLUG)
  } catch {
    article.value = null
  } finally {
    loading.value = false
  }
}

watch(
  () => site.siteName,
  () => {
    useSeo({
      title: '关于',
      description: site.config.siteDescription,
      keywords: site.config.siteKeywords
    })
  },
  { immediate: true }
)

onMounted(loadAbout)
</script>

<template>
  <PageShell :article-count="articleCount">
    <article v-if="html" class="markdown-body about-body" v-html="html" />

    <div v-else-if="loading" class="about-empty">正在加载…</div>

    <div v-else class="about-empty">
      <p>还没有「关于」页的正文。</p>
      <p class="hint">到后台「文章管理」新建一篇 slug 为 <code>about</code> 的文章，内容会直接显示在这里。</p>
    </div>
  </PageShell>
</template>

<style scoped>
.about-body {
  max-width: 820px;
}

.about-empty {
  padding: 40px 0;
  color: var(--row-summary);
  font-size: 14px;
}

.about-empty .hint {
  margin-top: 8px;
  font-size: 13px;
  color: var(--meta-faint);
}

.about-empty code {
  padding: 1px 5px;
  border-radius: 4px;
  background: var(--row-hover);
  font-size: 12.5px;
}
</style>

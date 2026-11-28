<script setup lang="ts">
import { computed, watch } from 'vue'
import { useSiteStore } from '@/stores/site'
import { useSeo } from '@/composables/useSeo'
import PageShell from '@/components/PageShell.vue'
import { buildTagColorVars } from '@/utils/tagColor'

const site = useSiteStore()

/** 个人卡里的「文章」总数：按各分类文章数求和（专题会一篇多挂，不用专题求和） */
const articleCount = computed(() =>
  site.categories.reduce((sum, item) => sum + (item.articleCount || 0), 0)
)

/** 专题名下文章数（同一篇可挂多个专题，只用于副标题，不做去重） */
const topicArticleCount = computed(() =>
  site.topics.reduce((sum, item) => sum + (item.articleCount || 0), 0)
)

/** 每个专题一个稳定的小圆点颜色（复用标签调色板） */
const topicColors = computed(() => buildTagColorVars(site.topics.map((item) => item.name)))

watch(
  () => [site.siteName, site.topics.length],
  () => {
    useSeo({
      title: '专题',
      description: site.config.siteDescription,
      keywords: site.config.siteKeywords
    })
  },
  { immediate: true }
)
</script>

<template>
  <PageShell :article-count="articleCount">
    <h1 class="page-title">专题</h1>
    <p class="page-subtitle">
      {{ site.topics.length }} 个专题 · {{ topicArticleCount }} 篇文章
    </p>

    <div v-if="site.topics.length" class="cat-index">
      <router-link
        v-for="(item, index) in site.topics"
        :key="item.id"
        class="cat-row"
        :style="{ '--cat-color': topicColors[index] }"
        :to="`/topic/${item.slug}`"
      >
        <span class="cat-dot" aria-hidden="true"></span>
        <span class="cat-body">
          <span class="cat-line">
            <span class="cat-name">{{ item.name }}</span>
            <span class="cat-leader" aria-hidden="true"></span>
            <span class="cat-num">{{ item.articleCount || 0 }}</span>
          </span>
          <span class="cat-desc">{{ item.description || '暂无描述' }}</span>
        </span>
      </router-link>
    </div>
    <div v-else class="card empty">
      <p>暂无专题</p>
    </div>
  </PageShell>
</template>

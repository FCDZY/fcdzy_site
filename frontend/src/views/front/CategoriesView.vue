<script setup lang="ts">
import { computed, watch } from 'vue'
import { useSiteStore } from '@/stores/site'
import { useSeo } from '@/composables/useSeo'
import PageShell from '@/components/PageShell.vue'
import { TAG_PALETTE_SIZE, buildTagColorVars, tagColorIndex } from '@/utils/tagColor'

const site = useSiteStore()

/** 个人卡里的「文章」总数：按各分类文章数求和 */
const articleCount = computed(() =>
  site.categories.reduce((sum, item) => sum + (item.articleCount || 0), 0)
)

/** 每个分类一个稳定的小圆点颜色（复用标签调色板） */
const categoryColors = computed(() => buildTagColorVars(site.categories.map((item) => item.name)))

/** 标签云：按文章数降序，字号随数量放大（平方根压缩，避免一个标签独占一行） */
const sortedTags = computed(() =>
  [...site.tags].sort((a, b) => (b.articleCount || 0) - (a.articleCount || 0) || a.name.localeCompare(b.name))
)

/**
 * 标签云用色：尽量让同一屏里的标签各不相同。
 * buildTagColorVars 只保证「相邻不撞色」，标签云是并排展示，撞色更显眼。
 */
const tagColors = computed(() => {
  const used = new Set<number>()
  return sortedTags.value.map((item) => {
    let index = tagColorIndex(item.name)
    for (let step = 0; step < TAG_PALETTE_SIZE && used.has(index); step += 1) {
      index = (index + 1) % TAG_PALETTE_SIZE
    }
    used.add(index)
    return `var(--tag-c-${index})`
  })
})

const tagMaxCount = computed(() =>
  sortedTags.value.reduce((max, item) => Math.max(max, item.articleCount || 0), 0)
)

function tagFontSize(count: number): string {
  const max = tagMaxCount.value
  if (max <= 1) return '16px'
  const ratio = Math.sqrt(count / max)
  return (`${(13 + ratio * 16).toFixed(1)}px`)
}

watch(
  () => [site.siteName, site.categories.length],
  () => {
    useSeo({
      title: '分类',
      description: site.config.siteDescription,
      keywords: site.config.siteKeywords
    })
  },
  { immediate: true }
)
</script>

<template>
  <PageShell :article-count="articleCount">
    <h1 class="page-title">分类</h1>
    <p class="page-subtitle">
      {{ site.categories.length }} 个分类 · {{ articleCount }} 篇文章
    </p>

    <div v-if="site.categories.length" class="cat-index">
      <router-link
        v-for="(item, index) in site.categories"
        :key="item.id"
        class="cat-row"
        :style="{ '--cat-color': categoryColors[index] }"
        :to="`/category/${item.slug}`"
      >
        <span class="cat-dot" aria-hidden="true"></span>
        <span class="cat-body">
          <span class="cat-line">
            <span class="cat-name">{{ item.name }}</span>
            <span class="cat-leader" aria-hidden="true"></span>
            <span class="cat-num">{{ item.articleCount || 0 }}</span>
          </span>
        </span>
      </router-link>
    </div>
    <div v-else class="card empty">
      <p>暂无分类</p>
    </div>

    <section class="tags-section">
      <h2 class="block-title">标签云</h2>
      <div v-if="site.tags.length" class="tag-cloud">
        <router-link
          v-for="(item, index) in sortedTags"
          :key="item.id"
          class="tag-cloud__item"
          :style="{ color: tagColors[index], fontSize: tagFontSize(item.articleCount || 0) }"
          :to="`/tag/${item.slug}`"
        >
          {{ item.name }}<sup>{{ item.articleCount || 0 }}</sup>
        </router-link>
      </div>
      <div v-else class="card empty">
        <p>暂无标签</p>
      </div>
    </section>
  </PageShell>
</template>

<style scoped>
.tags-section {
  margin-top: 30px;
}

.block-title {
  font-size: 18px;
  font-weight: 700;
  margin: 0 0 14px;
}

/* 标签云：无卡片、无胶囊，文字按文章数放大，同屏多色 */
.tag-cloud {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 12px 20px;
  padding: 2px 0 6px;
}

.tag-cloud__item {
  font-weight: 600;
  line-height: 1.45;
  text-decoration: none;
  transition: opacity 0.16s ease;
}

.tag-cloud__item:hover {
  opacity: 0.68;
}

.tag-cloud__item sup {
  margin-left: 2px;
  font-size: 0.56em;
  font-weight: 500;
  opacity: 0.62;
  vertical-align: super;
}

@media (max-width: 768px) {
  .block-title {
    font-size: 16.5px;
  }
}
</style>

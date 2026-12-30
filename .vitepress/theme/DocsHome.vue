<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue'
import { withBase } from 'vitepress'

const examples = [
  {
    label: '网页截图',
    commands: ['xbrowser "goto https://example.com && title && screenshot"'],
    output: [['title', 'Example Domain'], ['output', '…/screenshots/screenshot-….png']],
    href: '/guide/getting-started',
    more: '了解会话与截图',
  },
  {
    label: '提取文本',
    commands: ['xbrowser goto https://example.com', 'xbrowser text h1 --json'],
    output: [['text', 'Example Domain']],
    href: '/guide/commands#query',
    more: '查看页面查询命令',
  },
  {
    label: '本地插件',
    commands: ['xbrowser create hello-local --template hello', 'cd hello-local', 'npm install && xbrowser plugin install .', 'xbrowser hello-local hello --name Alice'],
    output: [['message', 'Hello, Alice!']],
    href: '/plugins/plugin-guide',
    more: '查看模板与版本要求',
  },
]
const paths = [
  {
    icon: 'M4 6l6 6-6 6M12 18h8',
    title: '操作浏览器',
    intro: '安装 CLI，打开网页，把标题和截图保存到本地。',
    links: [['快速开始', '/guide/getting-started'], ['命令参考', '/guide/commands'], ['串联多个步骤', '/guide/chains']],
  },
  {
    icon: 'M5 4h5a2.5 2.5 0 1 1 5 0h4a1 1 0 0 1 1 1v5a2.5 2.5 0 1 1 0 5v4a1 1 0 0 1-1 1h-5a2.5 2.5 0 1 0-5 0H5a1 1 0 0 1-1-1v-4a2.5 2.5 0 1 0 0-5V5a1 1 0 0 1 1-1Z',
    title: '开发插件',
    intro: '从离线问候开始，给插件加上读取页面的能力。',
    links: [['写第一个插件', '/plugins/plugin-guide'], ['读取网页标题', '/plugins/page-plugin'], ['填写插件元数据', '/plugins/plugin-metadata']],
  },
  {
    icon: 'M12 16V3m-5 5 5-5 5 5M4 14v5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5',
    title: '提交市场',
    intro: '检查权限和打包内容，提交版本并跟进审核。',
    links: [['发布流程', '/plugins/publish-guide'], ['上传文件或使用 npm', '/plugins/publish-guide#source'], ['安装与更新', '/plugins/using-plugins']],
  },
]
const extra = [['Node.js API', '/api/api'], ['HTTP 服务', '/api/http'], ['AI Agent', '/guide/skill'], ['录制与回放', '/guide/recording']]
const selected = ref(0)
const example = computed(() => examples[selected.value])
const status = ref('')
const tabs = ref<HTMLButtonElement[]>([])
let timer: ReturnType<typeof setTimeout>
function selectTab(index: number, focus = false) {
  selected.value = (index + examples.length) % examples.length
  status.value = ''
  if (focus) tabs.value[selected.value]?.focus()
}
async function copy() {
  const idx = selected.value
  try {
    await navigator.clipboard.writeText(example.value.commands.join('\n'))
    if (idx === selected.value) status.value = '已复制'
  } catch {
    if (idx === selected.value) status.value = '请手动选择命令'
  }
  clearTimeout(timer)
  timer = setTimeout(() => { status.value = '' }, 2400)
}
onUnmounted(() => clearTimeout(timer))
</script>

<template>
  <div class="docs-home">
    <section class="intro" aria-labelledby="docs-title">
      <div class="lead">
        <p class="eyebrow">XBROWSER &nbsp; / &nbsp; 开发文档</p>
        <h1 id="docs-title">用命令行<br><span>操作浏览器</span></h1>
        <p>打开网页、提取内容、截取画面。把常用操作写成插件，让脚本和 AI Agent 都能调用。</p>
        <div class="actions">
          <a class="start" :href="withBase('/guide/getting-started')">快速开始 <span aria-hidden="true">→</span></a>
          <a :href="withBase('/guide/commands')">查命令</a>
        </div>
      </div>
      <div class="terminal">
        <div class="examples" role="tablist" aria-label="命令示例">
          <button v-for="(item, index) in examples" :id="'tab-' + index" :key="item.label" ref="tabs"
            role="tab" :aria-selected="index === selected" :tabindex="index === selected ? 0 : -1"
            aria-controls="sample" @click="selectTab(index)"
            @keydown.left.prevent="selectTab(index - 1, true)" @keydown.right.prevent="selectTab(index + 1, true)"
            @keydown.home.prevent="selectTab(0, true)" @keydown.end.prevent="selectTab(examples.length - 1, true)">
            {{ item.label }}
          </button>
        </div>
        <div id="sample" class="sample" role="tabpanel" :aria-labelledby="'tab-' + selected" tabindex="0">
          <div class="bar">
            <span>Shell</span>
            <button class="copy" aria-live="polite" @click="copy">
              <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><rect x="8" y="8" width="12" height="13" rx="2"/><path d="M5 16H4a1 1 0 0 1-1-1V5a2 2 0 0 1 2-2h10a1 1 0 0 1 1 1v1"/></svg>
              {{ status || '复制命令' }}
            </button>
          </div>
          <code v-for="line in example.commands" :key="line" class="command">{{ line }}</code>
          <div class="result">
            <div>输出示例</div>
            <code v-for="[name, value] in example.output" :key="name"><span>{{ name }}</span> {{ value }}</code>
          </div>
        </div>
        <a :href="withBase(example.href)" class="example-link">{{ example.more }} →</a>
      </div>
    </section>
    <section class="paths" aria-label="使用指南">
      <article v-for="path in paths" :key="path.title">
        <h2>
          <svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24"><path :d="path.icon"/></svg>
          {{ path.title }}
        </h2>
        <p>{{ path.intro }}</p>
        <a v-for="[label, href] in path.links" :key="label" :href="withBase(href)">{{ label }} <span aria-hidden="true">→</span></a>
      </article>
    </section>
    <nav class="more" aria-label="更多用法">
      <a v-for="[label, href] in extra" :key="label" :href="withBase(href)">{{ label }} ↗</a>
    </nav>
  </div>
</template>

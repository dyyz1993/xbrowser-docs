import { defineConfig } from 'vitepress'
import { checkLinks } from '../scripts/check-links.mjs'

const guide = [
  { text: '快速开始', link: '/guide/getting-started' },
  { text: '命令参考', link: '/guide/commands' },
  { text: '链式执行', link: '/guide/chains' },
  { text: '脚本与循环', link: '/guide/code' },
  { text: '连接 AI Agent', link: '/guide/skill' },
  { text: '录制与回放', link: '/guide/recording' },
  { text: '架构与会话', link: '/guide/architecture' },
]
const plugins = [
  { text: '安装与管理', link: '/plugins/using-plugins' },
  { text: '写第一个插件', link: '/plugins/plugin-guide' },
  { text: '在页面上运行', link: '/plugins/page-plugin' },
  { text: '插件元数据', link: '/plugins/plugin-metadata' },
  { text: '发布到市场', link: '/plugins/publish-guide' },
]
const api = [
  { text: 'Node.js API', link: '/api/api' },
  { text: 'HTTP 服务', link: '/api/http' },
]
const sidebar = [
  { text: '浏览器自动化', items: guide },
  { text: '插件开发', items: plugins },
  { text: '程序接入', items: api },
  { text: '应用指南', collapsed: true, items: [
    { text: 'SEO 插件', link: '/plugins/seo-plugins' },
    { text: '外链指南', link: '/plugins/backlinks-guide' },
  ] },
]

export default defineConfig({
  lang: 'zh-CN',
  title: 'xbrowser 文档',
  description: '用命令行、Node.js 和 HTTP 控制浏览器，为 xbrowser 开发和发布插件。',
  lastUpdated: true,
  cleanUrls: true,
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/logo.svg' }],
    ['meta', { name: 'theme-color', content: '#6746dd' }],
  ],
  sitemap: { hostname: 'https://docs.xbrowser.dev' },
  async buildEnd({ outDir }) {
    const { pages, checked } = checkLinks(outDir)
    console.info('Checked ' + checked + ' local links across ' + pages + ' pages.')
  },
  themeConfig: {
    logo: '/logo.svg',
    nav: [
      { text: '指南', link: guide[0].link, activeMatch: '^/guide/(?!commands)' },
      { text: '命令参考', link: guide[1].link },
      { text: '插件开发', link: plugins[1].link, activeMatch: '^/plugins/' },
      { text: 'API', link: api[0].link, activeMatch: '^/api/' },
      { text: '插件市场', link: 'https://xbrowser.dev/zh/marketplace' },
    ],
    sidebar,
    search: {
      provider: 'local',
      options: {
        translations: {
          button: { buttonText: '搜索文档', buttonAriaLabel: '搜索文档' },
          modal: {
            displayDetails: '显示内容摘要',
            resetButtonTitle: '清空',
            backButtonTitle: '返回',
            noResultsText: '没有找到相关文档',
            footer: { selectText: '打开', navigateText: '选择', closeText: '关闭' },
          },
        },
        // Keep English command names intact and split Chinese prose into words.
        miniSearch: {
          options: {
            tokenize: (text) =>
              Array.from(new Intl.Segmenter('zh-CN', { granularity: 'word' }).segment(text))
                .filter(({ isWordLike }) => isWordLike)
                .map(({ segment }) => segment),
          },
        },
      },
    },
    outline: { level: [2, 3], label: '本页目录' },
    docFooter: { prev: '上一篇', next: '下一篇' },
    lastUpdated: { text: '上次更新' },
    sidebarMenuLabel: '全部文档',
    returnToTopLabel: '回到顶部',
    darkModeSwitchLabel: '外观',
    lightModeSwitchTitle: '切换到浅色模式',
    darkModeSwitchTitle: '切换到深色模式',
    editLink: {
      pattern: 'https://github.com/dyyz1993/xbrowser-docs/edit/main/:path',
      text: '在 GitHub 上编辑此页',
    },
    socialLinks: [{ icon: 'github', link: 'https://github.com/dyyz1993/xbrowser' }],
    footer: { message: '<a href="https://xbrowser.dev/zh">xbrowser 官网</a> · <a href="https://github.com/dyyz1993/xbrowser-plugins">插件源码</a> · MIT' },
  },
})

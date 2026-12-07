import { defineConfig } from 'vitepress'

export default defineConfig({
  lang: 'zh-CN',
  title: 'Mingxuan Yan | Research & Notes',
  description: 'AI4Math · 形式化推理验证 · 多智能体教育系统与前沿论文精读',
  cleanUrls: true,
  lastUpdated: true,

  markdown: {
    math: true,
    lineNumbers: true
  },

  head: [
    ['meta', { name: 'theme-color', content: '#2563eb' }],
    ['meta', { name: 'keywords', content: 'AI4Math, Autoformalization, Lean 4, Multi-Agent Systems, LLM Reasoning, ProofFlow' }]
  ],

  themeConfig: {
    siteTitle: 'Mingxuan Yan',

    nav: [
      { text: '首页', link: '/' },
      { text: '论文精读', link: '/papers/', activeMatch: '/papers/' },
      { text: '研究项目', link: '/projects/', activeMatch: '/projects/' },
      { text: '关于我', link: '/about' }
    ],

    sidebar: {
      '/papers/': [
        {
          text: '专栏导览',
          items: [
            { text: '论文精读索引', link: '/papers/' }
          ]
        },
        {
          text: 'AI4Math 与形式化推理 (2026)',
          items: [
            {
              text: 'ProofFlow (ICLR 2026)：基于依赖图的忠实证明自动形式化',
              link: '/papers/2026-12-proofflow-iclr2026'
            }
          ]
        }
      ],
      '/projects/': [
        {
          text: '代表性研究工程',
          items: [
            { text: '项目总览', link: '/projects/' }
          ]
        }
      ]
    },

    outline: {
      level: [2, 3],
      label: '本页目录'
    },

    search: {
      provider: 'local',
      options: {
        translations: {
          button: { buttonText: '搜索笔记与项目', buttonAriaLabel: '搜索' },
          modal: {
            noResultsText: '未找到相关内容',
            resetButtonTitle: '清除查询',
            footer: { selectText: '选择', navigateText: '切换', closeText: '关闭' }
          }
        }
      }
    },

    socialLinks: [
      { icon: 'github', link: 'https://github.com/mingxuanyan07-lgtm' }
    ],

    docFooter: {
      prev: '上一篇',
      next: '下一篇'
    },

    lastUpdated: {
      text: '最后更新于'
    },

    footer: {
      message: 'Built with VitePress · Focused on AI4Math, Formal Verification & Reasoning Agents',
      copyright: 'Copyright © 2026 Mingxuan Yan (mingxuanyan07-lgtm)'
    }
  }
})

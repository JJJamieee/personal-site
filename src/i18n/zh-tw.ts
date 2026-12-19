export const zhTw = {
  site: {
    title: 'Personal Site',
    description: '軟體工程師個人品牌與技術部落格',
    lang: 'zh-Hant',
    locale: 'zh_TW',
  },
  a11y: {
    skipToContent: '跳至主要內容',
  },
  nav: {
    ariaLabel: '主要導覽',
    items: [
      { key: 'home', label: '首頁', href: '/' },
      { key: 'posts', label: '文章', href: '/posts' },
      { key: 'about', label: '關於', href: '/about' },
    ],
  },
  footer: {
    copyright: '保留所有權利。',
  },
  foundation: {
    heading: 'Personal Site',
    status: 'Milestone 0 地基建置完成。',
  },
} as const;

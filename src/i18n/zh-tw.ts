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
  home: {
    seo: {
      title: 'Personal Site',
      description: '軟體工程師個人品牌與部落格，記錄技術實踐、架構取捨與日常開發隨筆。',
    },
    heading: '你好，我是軟體工程師',
    tagline: '專注於 Web 應用開發、系統架構與工程實踐',
    intro:
      '這是我用來記錄技術筆記、專案架構取捨與開發隨筆的個人網站，希望把模糊的實作直覺整理成清楚、可重用的經驗。',
    latestPostsHeading: '最新文章',
    viewAllPosts: '查看全部文章',
    empty: {
      title: '目前還沒有已發佈的文章',
      description: '新文章正在整理中，歡迎之後再回來看看。',
    },
  },
  postCard: {
    publishedAtLabel: '發佈日期',
    categoryLabel: '分類',
  },
  emptyState: {
    defaultTitle: '目前沒有內容',
    defaultDescription: '稍後再回來看看。',
  },
} as const;

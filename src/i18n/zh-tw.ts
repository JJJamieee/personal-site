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
  posts: {
    seo: {
      title: '文章',
      description: '所有已發佈的技術筆記與開發隨筆，支援依主分類與標籤篩選瀏覽。',
    },
    heading: '文章',
    intro: '記錄技術實踐、架構取捨與日常開發隨筆。',
    listHeading: '文章列表',
    filter: {
      ariaLabel: '文章篩選',
      categoryLabel: '主分類',
      allCategories: '全部',
      tagLabel: '標籤',
      clearFilters: '清除篩選',
    },
    emptyAll: {
      title: '目前還沒有已發佈的文章',
      description: '新文章正在整理中，歡迎之後再回來看看。',
    },
    emptyFiltered: {
      title: '找不到符合條件的文章',
      description: '試著切換其他主分類或標籤，或清除篩選查看全部文章。',
      resetAction: '清除篩選',
    },
  },
  about: {
    seo: {
      title: '關於',
      description: '認識這位軟體工程師的技術背景、擅長領域，以及開放合作與接案的聯絡方式。',
    },
    heading: '關於我',
    introParagraphs: [
      '我是一名專注於 Web 應用開發與系統架構的軟體工程師，喜歡把複雜的問題拆解成簡單、好維護的結構，並在實務中持續累積型別安全與工程品質的經驗。',
      '這個網站用來記錄我在技術實作、架構取捨與日常開發中的思考與隨筆，希望能留下清楚、可重用的筆記，也幫助遇到類似問題的開發者。',
    ],
    expertise: {
      heading: '擅長領域',
      items: [
        'Web 前端與全端應用開發（TypeScript、現代瀏覽器與框架實踐）',
        '系統架構設計、資料流規劃與型別安全建模',
        '自動化測試（Unit / E2E）與 CI/CD 品質把關流程',
        '靜態網站效能最佳化與無障礙（Accessibility）基礎實作',
      ],
    },
    collaboration: {
      heading: '開放合作／接案',
      description:
        '目前開放技術顧問、前端與全端開發合作，或中小型網站與產品原型建置。如果你有明確的想法或想交流技術議題，歡迎直接透過以下方式聯繫。',
    },
    contact: {
      heading: '聯絡方式',
      ariaLabel: '聯絡方式清單',
      externalLinkHint: '（另開新分頁）',
      items: [
        {
          key: 'email',
          label: 'Email',
          value: 'hello@example.com',
          href: 'mailto:hello@example.com',
          external: false,
        },
        {
          key: 'github',
          label: 'GitHub',
          value: 'github.com/JJJamieee',
          href: 'https://github.com/JJJamieee',
          external: true,
        },
        {
          key: 'linkedin',
          label: 'LinkedIn',
          value: 'linkedin.com/in/jamie-lin',
          href: 'https://www.linkedin.com/in/jamie-lin',
          external: true,
        },
      ],
    },
  },
  notFound: {
    seo: {
      title: '找不到頁面',
      description: '你造訪的頁面不存在或已被移除，請返回首頁繼續瀏覽。',
    },
    code: '404',
    heading: '找不到這個頁面',
    description: '你輸入的網址可能不存在、已經移動，或該文章尚未公開發佈。',
    backHome: '返回首頁',
  },
  postDetail: {
    backToPosts: '返回文章列表',
    publishedAtLabel: '發佈日期',
    categoryLabel: '主分類',
    tagsLabel: '標籤',
    draftBadge: '草稿預覽',
    toc: {
      title: '文章目錄',
      ariaLabel: '文章目錄',
    },
  },
} as const;

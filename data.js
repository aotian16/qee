// ============================================================
//  qee.loc.cc · 个人导航
//  只改这个文件就行：站点信息、分组、入口、短链都在这里。
//  保存后刷新页面，或重新部署到 Cloudflare Pages 即可生效。
//
//  入口字段：
//    title   名称（必填）
//    url     链接（必填）
//    desc    一句话描述
//    icon    图标，支持：
//              1) 内置名：git / workflow / terminal / book-open /
//                 home / server / layout / sparkles / feather / ...
//              2) emoji
//              3) Dashboard Icons 简写：di:gitea、di:nextcloud
//              4) 图片 URL，或 https://dashboardicons.com/icons/<name>
//    iconUrl 单独的图片字段（优先级高于 icon），也可以写 di:<name>
//    short   短链 key：qee.loc.cc/<key> 自动跳转到 url
//    badge   卡片标题旁的小标签，比如 "内网"、"需登录"
// ============================================================
window.SITE_DATA = {
  site: {
    name: "Qee",
    domain: "qee.loc.cc",
    shortDomain: "qee.loc.cc",
    eyebrow: "PERSONAL HUB",
    avatar: "Q",
    tagline: "常用服务、零碎工具，还有一点日常。都收在这里。",
    accent: "#8b5cf6",
    timezone: "Asia/Shanghai",
    footer: "© 2026 Qee · 保持好奇，保持折腾。",
  },

  // 不属于导航卡片、但需要短链跳转的地址
  extraShortLinks: {
    // repo: "https://git.qefee.com/aotian16",
  },

  groups: [
    {
        title: "常用网站",
        description: "常用网站",
        icon: "terminal",
        items: [
            {
                title: "bilibili",
                desc: "bilibili",
                url: "https://www.bilibili.com/",
                icon: "di:bilibili",
                short: "",
            },
            {
                title: "deepseek",
                desc: "deepseek",
                url: "https://www.deepseek.com/",
                icon: "di:deepseek",
                short: "",
            },
            {
                title: "知乎",
                desc: "知乎",
                url: "https://www.zhihu.com/",
                icon: "https://cdn.simpleicons.org/zhihu/0084FF",
                short: "",
            },
            {
                title: "youtube",
                desc: "youtube",
                url: "https://www.youtube.com/",
                icon: "di:youtube",
                short: "",
            },
            {
                title: "opencode",
                desc: "opencode",
                url: "https://opencode.ai/",
                icon: "di:opencode",
                short: "",
            },
        ],
    },
    {
      title: "开发与自动化",
      description: "写代码、跑任务的地方",
      icon: "terminal",
      items: [
        {
          title: "Gitea",
          desc: "自建代码仓库 · 仓库、Issue 与 Release",
          url: "https://git.qefee.com",
          icon: "di:gitea",
          short: "git",
        },
        {
          title: "n8n",
          desc: "工作流自动化与定时任务",
          url: "https://n8n.qefee.com",
          icon: "di:n8n",
          short: "n8n",
        },
        {
          title: "博客",
          desc: "技术笔记与一些日常记录",
          url: "https://blog.qefee.com",
          icon: "book-open",
          short: "blog",
        },
      ],
    },
    {
      title: "家里与设备",
      description: "NAS、面板和随身服务",
      icon: "home",
      items: [
        {
          title: "Homepage",
          desc: "内网服务总览与状态",
          url: "https://home.qefee.com",
          icon: "layout",
          short: "home",
        },
        {
          title: "DSM 杭州",
          desc: "群晖 NAS 管理面板",
          url: "https://dsm.qefee.com",
          icon: "server",
          iconUrl: "https://cdn.jsdelivr.net/gh/homarr-labs/dashboard-icons/svg/synology-dsm.svg",
          short: "dsm",
          badge: "需登录",
        },
        {
          title: "DSH m4",
          desc: "DeepSeek Harness Web 入口",
          url: "https://dsh-m4.qefee.com",
          icon: "sparkles",
          short: "dsh",
          badge: "需登录",
        },
      ],
    },
    {
      title: "阅读与记录",
      description: "书、文字和碎碎念",
      icon: "book",
      items: [
        {
          title: "Calibre-Web",
          desc: "电子书库与 OPDS 下载",
          url: "https://calibre.hz.qefee.com",
          icon: "di:calibre-web",
          short: "calibre",
          badge: "内网",
        },
        {
          title: "Memos",
          desc: "碎碎念与随手记",
          url: "https://qefee.com",
          icon: "di:memos",
          short: "memos",
        },
      ],
    },
  ],
};

# Qee · 个人导航 Demo

一个「现代静态导航 + 短链」小站：Vue 3 + 原生 CSS，无构建步骤、无外部 CDN，直接当静态文件托管。

## 预览

```sh
cd demo/qee-nav
python3 serve.py          # 默认监听 0.0.0.0:8787，局域网可访问，自带短链路径回退
# 或 `npx serve -s .`（-s 让短链路径回退到 index.html）
# 仅本机访问：HOST=127.0.0.1 python3 serve.py
```

启动后终端会打印 Local 和 LAN 地址，比如 `http://192.168.31.108:8787/`；在 tjpc 上用 LAN 地址打开即可。

## 文件说明

| 文件 | 作用 |
| --- | --- |
| `data.js` | **日常只需要改这个文件**：站点信息、分组、卡片、短链全在这里 |
| `index.html` | 页面结构，一般不用动 |
| `styles.css` | 视觉样式（深色 / 浅色主题、响应式） |
| `app.js` | 搜索、主题、复制短链、短链跳转等逻辑 |
| `vendor/vue.global.prod.js` | 本地化的 Vue 3，运行时不依赖外网 |

## 改内容

编辑 `data.js`：

- `site`：名字、域名、头像字母、标语、主题色 `accent`、时区、页脚
- `groups`：分组与卡片
  - `title` 名称、`url` 链接、`desc` 描述
  - `icon` 图标，支持：
    - 内置图标名（如 `git`、`workflow`、`home`、`server`、`book-open`）
    - emoji
    - Dashboard Icons 简写：`di:gitea`、`di:nextcloud`、`di:calibre-web`
    - 图片 URL：`https://cdn.jsdelivr.net/gh/homarr-labs/dashboard-icons/svg/gitea.svg`
    - Dashboard Icons 页面地址：`https://dashboardicons.com/icons/gitea`
  - `iconUrl` 单独的图片字段，优先级高于 `icon`，同样支持 `di:<name>` 或 URL；加载失败会自动回退到 `icon` 的内置图标
  - `short` 短链 key：`https://go.qee.loc.cc/<key>` 会自动跳转到 `url`
  - `badge` 卡片上的小标签（如 `内网`、`需登录`）
- `extraShortLinks`：不在导航卡片上展示、但需要短链跳转的地址

改完保存、刷新页面即可；部署后 push 一次就生效。

### 图标说明

- 内置图标是一组写在 `app.js` 里的内联 SVG，不依赖外网，当前 `icon` 的默认行为就是如此。
- 使用 Dashboard Icons 时，简单写 `di:<图标名>` 即可，例如 `di:gitea`，页面会从 jsDelivr CDN 加载 `https://cdn.jsdelivr.net/gh/homarr-labs/dashboard-icons/svg/gitea.svg`。
- 图标名用 Dashboard Icons 的 kebab-case 名字，例如 `nextcloud`、`calibre-web`、`synology-dsm`；也可写 `di:gitea.png` 之类指定格式。
- 如果 jsDelivr 在某些网络不稳定，可以把 SVG 下载到仓库的 `icons/` 目录，然后写 `iconUrl: "/icons/gitea.svg"` 即可自托管。
- 外部图标会放在白色圆角底板上显示，避免深色品牌图标在深色主题里看不清。

## 部署到 Cloudflare Pages

任选一种：

1. **Direct Upload**：Cloudflare Dashboard → Workers & Pages → Create → Pages → Upload assets，把本目录所有文件拖进去即可（无构建命令、输出目录就是根目录）。
2. **Git 集成（自动部署）**：把目录推到一个 GitHub 仓库，Pages 连接该仓库；Framework preset 选 `None`，Build command 留空，Build output directory 填 `/`。推送 `data.js` 后自动重新部署。

### 短链是怎么工作的

Cloudflare Pages 对不存在的路径会自动回退到根目录的 `index.html`（SPA fallback）。页面里的 `app.js` 启动时读取 `location.pathname`，如果命中 `data.js` 里的短链就 `location.replace(url)`。因此：

- `go.qee.loc.cc/git` → 跳转到 Gitea（页面加载后由 JS 执行的客户端跳转）
- 不需要写 `_redirects`，新增/修改短链只改 `data.js`
- 如果以后换到没有 SPA fallback 的静态托管（或自己用 nginx），需要把未知路径 rewrite 到 `/index.html`
- 如果之后想要真正的 HTTP 301/302（而不是客户端跳转），可以再改用 `_redirects` 或 Cloudflare Worker

## 关于 Gitea

当前 `git.qefee.com` 的 Gitea 可以作为代码仓库保存源码，但：

- Cloudflare Pages 的 Git 集成不直接支持自建 Gitea（主要支持 GitHub / GitLab / Bitbucket）
- 这台 Gitea 目前没有可用 runner，Gitea Actions 不能直接跑自动部署

所以如果希望「push 即部署」，最省事的是 GitHub → Cloudflare Pages；如果坚持用 Gitea 当源，可以：

- 平时把仓库放 Gitea，部署时手动执行 `wrangler pages deploy`（需 CF Token 的 Pages:Edit 权限）；或
- Gitea 推送到 GitHub 镜像（push mirror），让 Pages 从 GitHub 自动构建。

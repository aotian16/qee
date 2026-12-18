# AGENTS.md — qee.loc.cc 个人导航

本文件给后续接手这个仓库的 agent/维护者看。项目很小，但部署方式、缓存行为和静态托管约定有几个容易踩的点。

## 项目概览

- 线上地址：https://qee.loc.cc
- `www` 同站：https://www.qee.loc.cc
- 仓库：https://github.com/aotian16/qee （public，默认分支 `main`）
- 类型：纯静态导航 + 短链站；Vue 3 global build + 原生 CSS，无构建步骤、无 npm 依赖
- 当前工作副本（m4）：`~/dev/git/qee`
- 不再使用 `go.qee.loc.cc`；短链已统一在 `qee.loc.cc/<key>`
- 这个站点以前曾通过 yc nginx 镜像 `qefee.com` 的 memos，现在根域已经是导航站；yc 上对应的 nginx server 块已删除

## 目录结构

| 路径 | 作用 |
| --- | --- |
| `data.js` | **日常只改这个文件**：站点信息、分组、卡片、短链 |
| `index.html` | 页面结构（Vue in-DOM 模板） |
| `app.js` | 搜索、主题、显示模式、短链跳转、短链弹层、图标解析等逻辑 |
| `styles.css` | 视觉样式（深/浅主题、完整/简略视图、响应式） |
| `vendor/vue.global.prod.js` | 本地 Vue 3 全局构建，运行时不依赖 CDN |
| `serve.py` | 本地预览：静态文件 + SPA fallback，默认监听 `0.0.0.0:8787` |
| `.github/workflows/deploy.yml` | push 后自动部署到 Cloudflare Pages |
| `_headers` | Pages 响应头（注意：根目录 JS/CSS 实际仍返回 `max-age=14400`，见「缓存」） |
| `README.md` | 面向人的使用说明 |

## 内容数据（`data.js`）

```js
window.SITE_DATA = {
  site: {
    name, domain, shortDomain, eyebrow, avatar,
    tagline, accent, timezone, footer
  },
  extraShortLinks: { /* key: url */ },
  groups: [
    {
      title, description, icon,
      items: [{
        title, desc, url,
        icon,        // 内置名 / emoji / di:xxx / URL
        iconUrl,     // 可选，优先级高于 icon
        short,       // 短链 key：qee.loc.cc/<key>
        badge        // 可选小标签，如「需登录」「内网」
      }]
    }
  ]
}
```

### 图标

- 内置图标在 `app.js` 的 `ICONS` 中，为内联 SVG 名字（如 `git`、`home`、`server`、`book-open`）。
- 支持 emoji。
- Dashboard Icons 支持：
  - `icon: "di:gitea"` → `https://cdn.jsdelivr.net/gh/homarr-labs/dashboard-icons/svg/gitea.svg`
  - `icon: "https://dashboardicons.com/icons/gitea"` 或直接 CDN URL
  - `iconUrl` 字段同样支持上述形式
- Simple Icons 支持：
  - `icon: "si:zhihu"` → `https://cdn.simpleicons.org/zhihu`（不加颜色时用 Simple Icons 的默认品牌色）
  - `icon: "si:zhihu/0084FF"` → 指定颜色；颜色写斜杠后，允许 3–8 位字母数字（hex / `black` / `white` 等）
  - Dashboard Icons 没收的品牌（如 `zhihu`，仓库里没有该 SVG）用 `si:` 或直接 URL
- 外部图片加载失败会回退到 `icon` 的内置图标；外部图标显示在白色圆角底板上。
- `icon` 字段的 Dashboard Icons 命名用 kebab-case，如 `calibre-web`、`synology-dsm`。
- 如果 jsDelivr 被网络阻断，可把 SVG 放到仓库 `icons/`，写 `iconUrl: "/icons/xxx.svg"` 自托管。

### 短链

- `data.js` 中任意入口的 `short` 字段生成 `qee.loc.cc/<short>`。
- `extraShortLinks` 也支持不在卡片展示的跳转。
- 机制：Cloudflare Pages 对不存在的路径自动 SPA fallback 到根 `index.html`，`app.js` 读取 `location.pathname` 后 `location.replace(url)`。
- 因此短链是**客户端跳转**，不是 HTTP 301/302；也不需要 `_redirects`。
- 不存在的 short 会显示「这条短链还没接线」页面。
- `/ql`（原青龙面板）已随青龙清理移除，不要重新加回。

## 前端行为约定

- 主题：`qee-nav-theme`（`dark` / `light`），`index.html` head 内联脚本先设置，避免闪白；顶栏太阳/月亮按钮切换。
- 显示模式：`qee-nav-view`（`full` 默认 / `compact`），由 `html[data-view]` 控制：
  - 完整：标题在 icon 右侧，保留描述/域名/短链/badge/箭头；桌面 `auto-fill minmax(244px, 1fr)`，1440px 下 5 列
  - 简略：仅 icon + 标题，隐藏描述、域名、短链、badge、箭头；桌面 `minmax(150px,1fr)`，手机 2 列
- 搜索：顶栏内输入框（`brand` 与操作区之间）；`/` 或 `⌘K` 聚焦，`Esc` 清空/失焦；支持标题、描述、URL、short、badge、tag、图标名及分组标题匹配。
- 短链弹层：顶栏右上角「短链 N」按钮打开；点击 chip 复制短链；点外部、`Esc`、× 关闭。
- 无 hero 区（greeting、标题、标语、统计都已移除）；内容区无最大宽度限制，顶栏和 `.shell` 都是全宽 + `clamp(20px, 3vw, 44px)` 左右边距。
- 顶栏布局：桌面单行（68px），搜索框 `flex: 1 1 320px`、`max-width: 520px`；≤1024px 隐藏日期只留时间；≤860px 折成两行（第一行 brand + 操作，第二行搜索占满整行），手机 ≤640px 顶栏约 106px 高，短链弹层固定在其下方。

## 本地预览

```sh
cd ~/dev/git/qee
python3 serve.py          # 0.0.0.0:8787，局域网可访问
# 仅本机：HOST=127.0.0.1 python3 serve.py
```

- 启动后打印 Local / LAN 地址；m4 当前 LAN 地址是 `192.168.31.108`（DHCP 可能变，以终端输出为准）。
- `serve.py` 会把不存在的无扩展名路径回退到 `index.html`，所以本地可测 `/git` 等短链。
- 验证完本地预览后记得停掉，用户不希望长期保留预览服务。
- 如果使用无头 Chrome 测试，注意 CDP 命令行版的 key 事件和沙箱差异；视觉/交互检查可用 `node` + CDP。

## 部署（Cloudflare Pages + GitHub Actions）

- Cloudflare 账户：`5afa7d32046001ede2e0c67b728c3da9`
- Pages 项目：`qee`（**Direct Upload 模式**，不是 Cloudflare 原生 Git 集成）
- 项目子域：`qee-eyk.pages.dev`
- 自定义域：`qee.loc.cc`、`www.qee.loc.cc`（均为 Pages custom domain，DNS CNAME 到 `qee-eyk.pages.dev`，已代理）
- zone：`qee.loc.cc`（ID `c2ab9154b5d744db4b1a42dc3256d906`）

### 自动部署

`.github/workflows/deploy.yml`：

- 触发：push 到 `main`、手动 `workflow_dispatch`
- 步骤：
  1. checkout
  2. setup node 22
  3. 复制 `index.html app.js data.js styles.css _headers vendor` 到 `dist/`
  4. 用提交 SHA 前 8 位重写 `dist/index.html` 里 `styles.css?v=...`、`data.js?v=...`、`app.js?v=...`
  5. `npx --yes wrangler@4 pages deploy dist --project-name=qee --branch=main`
- GitHub Secrets（已配置，**不要在仓库里写值**）：`CLOUDFLARE_API_TOKEN`、`CLOUDFLARE_ACCOUNT_ID`
- 当前 Cloudflare Token 有效期到 **2027-12-18**；到期前更新 Secret。Token 只需 Account → Cloudflare Pages: Edit + Zone qee.loc.cc 的 DNS/Zone 权限即可。
- 本机的 Cloudflare token 不要 commit；如用脚本操作 API，从环境或临时文件读。

### 缓存（重要）

Cloudflare Pages 对根目录 `.js` / `.css` / `data.js` 默认返回：

```text
Cache-Control: max-age=14400
```

`_headers` 里给 `/app.js`、`/styles.css` 等写的 `no-cache` 实测没有覆盖成功（`/` 和 `/vendor/*` 生效）；**因此依赖 workflow 里的 SHA 版本戳记**。不要删掉 deploy.yml 里那段 `SHA="${GITHUB_SHA::8}"` + `sed` 的步骤，否则用户会继续遇到「新 HTML + 旧 JS，按钮点不动」的问题。

若以后新增静态资源，记得：

1. 在 workflow 的 `cp -R` 列表里加入它；
2. 若在 `index.html` 引用，加上 `?v=...` 并在 `sed` 里同步替换。

### 为什么不是 Cloudflare 原生 Git 集成

API 用 `source.type=github` 创建项目时返回 Cloudflare Pages Git installation 错误（GitHub App 未安装/授权），所以当前采用 **GitHub Actions + Direct Upload**，效果是 push 即部署。不要随意用 PATCH 把项目切成 Git 集成；切换通常需要重新安装 GitHub App/重建项目。

## 检查与发布清单

1. 改完本地用 `python3 serve.py 8787` 检查：完整/简略模式、搜索、短链、弹层、手机 390px 无横向溢出、控制台无报错。
2. `git add` + `git commit` + `git push origin main`。
3. `gh run list --repo aotian16/qee --limit 1` 看最新 Actions 运行，`gh run watch <id> --repo aotian16/qee --exit-status` 等成功。
4. 线上验证：
   - `curl -sS https://qee.loc.cc/ | grep -E 'styles.css|data.js\?|app.js\?'` 应为当前 commit 前 8 位
   - 必要时用无头浏览器打开 https://qee.loc.cc/ 做真实点击检查
5. 本地临时服务/Chrome 进程在验证后关闭。

## 历史清理记录（避免误恢复）

- 2026-12-18：qee.loc.cc 从 yc nginx（原 memos 镜像）切到 Cloudflare Pages；yc 上 `/etc/nginx/conf.d/qee.loc.cc.conf`、对应 Let's Encrypt 证书、webroot 已删除。
- 2026-12-18：青龙面板（qinglong）已下线，已从 yc nginx、sy1 frpc、Cloudflare DNS、GitHub qee `data.js`（含 `/ql` 短链）移除。不要无请求地恢复。
- `qee.loc.cc` 的旧 A 记录（68.64.178.68）和 `www` 的旧 CNAME（qefee.com）已替换为 Pages CNAME。
- 旧本地路径 `/Users/tongjin/.agents/demo/qee-nav` 已删除；工作副本是 `~/dev/git/qee`。

## 约定

- 仓库 public：不要把 token、密码、私钥、内部凭据写进任何文件。
- 不提交 `.wrangler/`、`.DS_Store`（已在 `.gitignore`）。
- 不引入构建链/npm 依赖，除非用户明确要求；保持「直接上传静态文件」的简洁性。
- 数据/链接变更优先只改 `data.js`；改 UI 才碰 `index.html`/`app.js`/`styles.css`。
- 不要未经用户确认就删/改其他线上服务（yc、sy1、frpc、Cloudflare Tunnel 等）；本仓库只管 qee.loc.cc 导航站。

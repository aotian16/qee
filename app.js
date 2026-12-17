/* ============================================================
 *  qee.loc.cc · 个人导航
 *  逻辑都在这里，日常只改 data.js 就行。
 * ============================================================ */
(function () {
  "use strict";

  var raw = window.SITE_DATA || {};
  var site = Object.assign(
    {
      name: "Qee",
      domain: "qee.loc.cc",
      shortDomain: "qee.loc.cc",
      eyebrow: "PERSONAL HUB",
      avatar: "Q",
      tagline: "",
      accent: "#8b5cf6",
      timezone: "Asia/Shanghai",
      footer: "",
    },
    raw.site || {}
  );
  var groups = Array.isArray(raw.groups) ? raw.groups : [];

  // ---------- 短链表（由卡片上的 short 字段 + extraShortLinks 自动生成） ----------
  var shortMap = {};
  var shortcutList = [];
  var seenShort = {};

  function addShort(key, url, label) {
    if (!key || !url) return;
    key = String(key).replace(/^\/+|\/+$/g, "");
    if (!key || seenShort[key]) return;
    seenShort[key] = true;
    shortMap[key] = url;
    shortcutList.push({ key: key, label: label || key });
  }

  groups.forEach(function (group) {
    (group.items || []).forEach(function (item) {
      if (item.short && item.url) addShort(item.short, item.url, item.title);
    });
  });
  Object.keys(raw.extraShortLinks || {}).forEach(function (key) {
    addShort(key, raw.extraShortLinks[key], key);
  });

  // ---------- 短链跳转（Cloudflare Pages 的 SPA 回退会把未知路径交给 index.html） ----------
  var currentPath = "";
  if (/^https?:$/.test(window.location.protocol)) {
    try {
      currentPath = decodeURIComponent(window.location.pathname)
        .replace(/^\/+|\/+$/g, "");
    } catch (e) {
      currentPath = "";
    }
  }

  var lookup = currentPath.replace(/^go\//, "");
  if (lookup && shortMap[lookup]) {
    window.location.replace(shortMap[lookup]);
    return;
  }

  var routeNotFound =
    currentPath && currentPath !== "index.html" && !shortMap[lookup]
      ? currentPath
      : "";

  // ---------- 图标（线性风格，内联 SVG，无外部依赖） ----------
  var ICONS = {
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    list: '<line x1="8" x2="21" y1="6" y2="6"/><line x1="8" x2="21" y1="12" y2="12"/><line x1="8" x2="21" y1="18" y2="18"/><line x1="3" x2="3.01" y1="6" y2="6"/><line x1="3" x2="3.01" y1="12" y2="12"/><line x1="3" x2="3.01" y1="18" y2="18"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
    moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
    "arrow-up-right": '<path d="M7 17 17 7"/><path d="M7 7h10v10"/>',
    terminal: '<polyline points="4 17 10 11 4 5"/><line x1="12" x2="20" y1="19" y2="19"/>',
    git: '<line x1="6" x2="6" y1="3" y2="15"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M18 9a9 9 0 0 1-9 9"/>',
    workflow: '<rect width="8" height="8" x="3" y="3" rx="2"/><path d="M7 11v4a2 2 0 0 0 2 2h4"/><rect width="8" height="8" x="13" y="13" rx="2"/>',
    code: '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>',
    "book-open": '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    book: '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>',
    home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
    layout: '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
    server: '<rect width="20" height="8" x="2" y="2" rx="2"/><rect width="20" height="8" x="2" y="14" rx="2"/><line x1="6" x2="6.01" y1="6" y2="6"/><line x1="6" x2="6.01" y1="18" y2="18"/>',
    sparkles: '<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/><path d="M5 3v4"/><path d="M7 5H3"/>',
    monitor: '<rect width="20" height="14" x="2" y="3" rx="2"/><line x1="8" x2="16" y1="21" y2="21"/><line x1="12" x2="12" y1="17" y2="21"/>',
    feather: '<path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z"/><line x1="16" x2="2" y1="8" y2="22"/><line x1="17.5" x2="9" y1="15" y2="15"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    cloud: '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
    film: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M7 3v18"/><path d="M3 7.5h4"/><path d="M3 12h18"/><path d="M3 16.5h4"/><path d="M17 3v18"/><path d="M17 7.5h4"/><path d="M17 16.5h4"/>',
    folder: '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',
    rss: '<path d="M4 11a9 9 0 0 1 9 9"/><path d="M4 4a16 16 0 0 1 16 16"/><circle cx="5" cy="19" r="1"/>',
    mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
    database: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5V19A9 3 0 0 0 21 19V5"/><path d="M3 12A9 3 0 0 0 21 12"/>',
    zap: '<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>',
  };

  function wrapIcon(paths) {
    return (
      '<svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" ' +
      'stroke="currentColor" stroke-width="1.75" stroke-linecap="round" ' +
      'stroke-linejoin="round" aria-hidden="true">' +
      paths +
      "</svg>"
    );
  }

  function icon(name) {
    var key = String(name == null ? "" : name).trim();
    if (ICONS[key]) return wrapIcon(ICONS[key]);
    // 允许直接用 emoji 当图标
    if (key && key.length <= 4) {
      return '<span class="emoji-glyph">' + key.replace(/[<>&"]/g, "") + "</span>";
    }
    return wrapIcon(ICONS.link);
  }

  // ---------- 外部图标（Dashboard Icons） ----------
  // 支持：
  //   icon: "di:gitea" / "dashboard:gitea"          → Dashboard Icons 简写
  //   icon: "https://dashboardicons.com/icons/gitea" → 页面地址自动转 CDN
  //   icon / iconUrl: "https://.../gitea.svg"        → 任意图片 URL（或 /icons/xxx.svg）
  function dashboardIconUrl(name) {
    var raw = String(name == null ? "" : name).trim().replace(/^\/+|\/+$/g, "");
    var format = "svg";
    var m = raw.match(/^(.+)\.(svg|png|webp)$/i);
    if (m) {
      raw = m[1];
      format = m[2].toLowerCase();
    }
    if (!raw) return "";
    return (
      "https://cdn.jsdelivr.net/gh/homarr-labs/dashboard-icons/" +
      format +
      "/" +
      encodeURIComponent(raw) +
      "." +
      format
    );
  }

  function resolveIconSource(value) {
    if (value == null) return "";
    var v = String(value).trim();
    if (!v) return "";
    var lower = v.toLowerCase();
    if (lower.indexOf("di:") === 0) return dashboardIconUrl(v.slice(3));
    if (lower.indexOf("dashboard:") === 0) return dashboardIconUrl(v.slice(10));
    var page = v.match(
      /^https?:\/\/(?:www\.)?dashboardicons\.com\/icons\/([^/?#]+)\/?/i
    );
    if (page) return dashboardIconUrl(decodeURIComponent(page[1]));
    if (
      /^(https?:)?\/\//i.test(v) ||
      /^[/.]/.test(v) ||
      /^data:image\//i.test(v) ||
      /\.(svg|png|webp|ico)(?:[?#].*)?$/i.test(v)
    ) {
      return v;
    }
    return "";
  }

  function hostOf(url) {
    try {
      var u = new URL(url);
      var host = u.hostname.replace(/^www\./, "");
      var path = u.pathname && u.pathname !== "/" ? u.pathname.replace(/\/$/, "") : "";
      return host + path;
    } catch (e) {
      return url;
    }
  }

  // ---------- 主题 ----------
  function readTheme() {
    var t = document.documentElement.dataset.theme;
    return t === "light" ? "light" : "dark";
  }
  function applyTheme(t) {
    document.documentElement.dataset.theme = t;
    try {
      localStorage.setItem("qee-nav-theme", t);
    } catch (e) {}
  }

  // ---------- 卡片视图 ----------
  function readViewMode() {
    return document.documentElement.dataset.view === "compact" ? "compact" : "full";
  }

  function applyViewMode(mode) {
    document.documentElement.dataset.view = mode;
    try {
      localStorage.setItem("qee-nav-view", mode);
    } catch (e) {}
  }

  // ---------- 时间 / 问候语 ----------
  var tz = site.timezone || "Asia/Shanghai";
  var timeFmt = new Intl.DateTimeFormat("zh-CN", {
    timeZone: tz,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  var dateFmt = new Intl.DateTimeFormat("zh-CN", {
    timeZone: tz,
    month: "long",
    day: "numeric",
    weekday: "short",
  });
  var hourFmt = new Intl.DateTimeFormat("en-US", {
    timeZone: tz,
    hour: "numeric",
    hourCycle: "h23",
  });

  function greetingFor(hour) {
    if (hour < 5) return "夜深了";
    if (hour < 9) return "早上好";
    if (hour < 12) return "上午好";
    if (hour < 14) return "中午好";
    if (hour < 18) return "下午好";
    if (hour < 23) return "晚上好";
    return "夜深了";
  }

  function shortUrl(key) {
    var host = String(site.shortDomain || site.domain || location.hostname).replace(/^https?:\/\//, "").replace(/\/+$/, "");
    return "https://" + host + "/" + String(key).replace(/^\/+/, "");
  }

  // ---------- Vue 应用 ----------
  var VueLib = window.Vue || {};
  if (!VueLib.createApp) {
    var appEl = document.getElementById("app");
    if (appEl) appEl.removeAttribute("v-cloak");
    return;
  }

  var createApp = VueLib.createApp;
  var ref = VueLib.ref;
  var computed = VueLib.computed;
  var onMounted = VueLib.onMounted;
  var onBeforeUnmount = VueLib.onBeforeUnmount;

  var app = createApp({
    setup: function () {
      var theme = ref(readTheme());
      var viewMode = ref(readViewMode());
      var query = ref("");
      var searchFocused = ref(false);
      var searchInput = ref(null);
      var shortcutMenu = ref(null);
      var shortcutsOpen = ref(false);
      var toast = ref("");
      var failedIcons = ref({});
      var toastTimer = null;
      var clockTimer = null;

      var time = ref("");
      var dateLabel = ref("");
      var greeting = ref(greetingFor(new Date().getHours()));

      function tick() {
        var now = new Date();
        time.value = timeFmt.format(now);
        dateLabel.value = dateFmt.format(now);
        greeting.value = greetingFor(parseInt(hourFmt.format(now), 10));
      }
      tick();

      var totalSites = computed(function () {
        return groups.reduce(function (n, g) {
          return n + ((g.items && g.items.length) || 0);
        }, 0);
      });
      var groupCount = computed(function () {
        return groups.length;
      });
      var shortCount = computed(function () {
        return shortcutList.length;
      });

      var filteredGroups = computed(function () {
        var q = query.value.trim().toLowerCase();
        return groups
          .map(function (group) {
            var groupText = [group.title, group.description]
              .filter(Boolean)
              .join(" ")
              .toLowerCase();
            var groupHit = q && groupText.indexOf(q) !== -1;
            var items = (group.items || []).filter(function (item) {
              if (!q || groupHit) return true;
              var haystack = [
                item.title,
                item.desc,
                item.url,
                item.short,
                item.badge,
                item.tag,
                item.icon,
              ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();
              return haystack.indexOf(q) !== -1;
            });
            return Object.assign({}, group, { items: items });
          })
          .filter(function (g) {
            return g.items.length > 0;
          });
      });

      function toggleTheme() {
        theme.value = theme.value === "dark" ? "light" : "dark";
        applyTheme(theme.value);
      }

      function setViewMode(mode) {
        viewMode.value = mode === "compact" ? "compact" : "full";
        applyViewMode(viewMode.value);
      }

      function clearSearch() {
        query.value = "";
        if (searchInput.value) searchInput.value.focus();
      }

      function toggleShortcuts() {
        shortcutsOpen.value = !shortcutsOpen.value;
      }

      function onPointerDown(e) {
        if (!shortcutsOpen.value) return;
        var root = shortcutMenu.value;
        if (root && !root.contains(e.target)) {
          shortcutsOpen.value = false;
        }
      }

      function showToast(message) {
        toast.value = message;
        window.clearTimeout(toastTimer);
        toastTimer = window.setTimeout(function () {
          toast.value = "";
        }, 1900);
      }

      function writeClipboard(text) {
        if (navigator.clipboard && window.isSecureContext) {
          return navigator.clipboard.writeText(text).then(
            function () {
              return true;
            },
            function () {
              return legacyCopy(text);
            }
          );
        }
        return Promise.resolve(legacyCopy(text));
      }

      function legacyCopy(text) {
        try {
          var ta = document.createElement("textarea");
          ta.value = text;
          ta.setAttribute("readonly", "");
          ta.style.position = "fixed";
          ta.style.opacity = "0";
          document.body.appendChild(ta);
          ta.select();
          var ok = document.execCommand("copy");
          document.body.removeChild(ta);
          return ok;
        } catch (e) {
          return false;
        }
      }

      function copyShort(key) {
        var url = shortUrl(key);
        writeClipboard(url).then(function (ok) {
          showToast(ok ? "已复制短链 " + url : "复制失败，请手动复制 " + url);
        });
      }

      function iconInfo(target) {
        target = target || {};
        var src = resolveIconSource(target.iconUrl || target.icon);
        if (src && !failedIcons.value[src]) {
          return { isImage: true, src: src, html: "" };
        }
        return { isImage: false, src: "", html: icon(target.icon) };
      }

      function onIconError(src) {
        if (!src) return;
        failedIcons.value = Object.assign({}, failedIcons.value, { [src]: true });
      }

      function onKeydown(e) {
        var target = e.target || {};
        var tag = (target.tagName || "").toLowerCase();
        var typing = tag === "input" || tag === "textarea" || target.isContentEditable;
        var isSlash = e.key === "/" && !typing;
        var isCmdK = (e.metaKey || e.ctrlKey) && String(e.key).toLowerCase() === "k";
        if (isSlash || isCmdK) {
          e.preventDefault();
          if (searchInput.value) searchInput.value.focus();
          return;
        }
        if (e.key === "Escape" && shortcutsOpen.value) {
          shortcutsOpen.value = false;
          return;
        }
        if (e.key === "Escape") {
          if (document.activeElement === searchInput.value) {
            if (query.value) {
              query.value = "";
            } else {
              searchInput.value.blur();
            }
          }
        }
      }

      onMounted(function () {
        window.addEventListener("keydown", onKeydown);
        document.addEventListener("pointerdown", onPointerDown);
        clockTimer = window.setInterval(tick, 30000);
      });

      onBeforeUnmount(function () {
        window.removeEventListener("keydown", onKeydown);
        document.removeEventListener("pointerdown", onPointerDown);
        window.clearInterval(clockTimer);
        window.clearTimeout(toastTimer);
      });

      return {
        site: site,
        groups: groups,
        theme: theme,
        viewMode: viewMode,
        setViewMode: setViewMode,
        query: query,
        searchFocused: searchFocused,
        searchInput: searchInput,
        shortcutMenu: shortcutMenu,
        shortcutsOpen: shortcutsOpen,
        toast: toast,
        time: time,
        dateLabel: dateLabel,
        greeting: greeting,
        totalSites: totalSites,
        groupCount: groupCount,
        shortCount: shortCount,
        shortcutList: shortcutList,
        filteredGroups: filteredGroups,
        routeNotFound: routeNotFound,
        icon: icon,
        iconInfo: iconInfo,
        onIconError: onIconError,
        hostOf: hostOf,
        shortUrl: shortUrl,
        toggleTheme: toggleTheme,
        toggleShortcuts: toggleShortcuts,
        clearSearch: clearSearch,
        copyShort: copyShort,
      };
    },
  });

  document.documentElement.style.setProperty("--accent", site.accent || "#8b5cf6");
  document.title = site.name + " · 个人导航";
  var metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc && site.tagline) metaDesc.setAttribute("content", site.tagline);

  app.mount("#app");
})();

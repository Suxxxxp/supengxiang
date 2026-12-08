/* ==========================================================
   懂球帝移动端网站 —— 公共脚本
   功能：公共壳层渲染、数据访问、接口请求、登录状态、提示框
   ========================================================== */
(function (global) {
  "use strict";

  var DATA = global.spx_DATA || {};

  /* ---------- 基础工具 ---------- */
  function qs(name) {
    var reg = new RegExp("(^|&)" + name + "=([^&]*)(&|$)");
    var m = global.location.search.substr(1).match(reg);
    return m ? decodeURIComponent(m[2]) : "";
  }

  function team(id) {
    id = Number(id);
    for (var i = 0; i < DATA.teams.length; i++) {
      if (DATA.teams[i].id === id) return DATA.teams[i];
    }
    return { id: id, name: "未知球队", logo: "", league: "" };
  }

  function match(id) {
    id = Number(id);
    for (var i = 0; i < DATA.matches.length; i++) {
      if (DATA.matches[i].id === id) return DATA.matches[i];
    }
    return null;
  }

  function news(id) {
    id = Number(id);
    for (var i = 0; i < DATA.news.length; i++) {
      if (DATA.news[i].id === id) return DATA.news[i];
    }
    return null;
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatViews(n) {
    n = Number(n) || 0;
    return n >= 10000 ? (n / 10000).toFixed(1) + "万" : String(n);
  }

  /* ---------- 球队标识（有队标用图片，无队标用文字徽章） ---------- */
  function logoHtml(t, className) {
    className = className || "spx-team-badge";
    if (t && t.logo) {
      return (
        '<img class="' + className + '" src="' + t.logo +
        '" alt="' + escapeHtml(t.name || "") + '">'
      );
    }
    var name = (t && t.name) || "?";
    return '<span class="spx-team-badge">' + escapeHtml(name.charAt(0)) + "</span>";
  }

  /* ---------- 登录状态 ---------- */
  var USER_KEY = "spx_user";

  function getUser() {
    try {
      var raw = global.localStorage.getItem(USER_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return DATA.user || null;
  }

  function setUser(user) {
    try {
      global.localStorage.setItem(USER_KEY, JSON.stringify(user));
    } catch (e) {}
  }

  function logout() {
    /* 同步通知服务端销毁 Session，接口不可用时静默失败 */
    apiPost("auth.php", { action: "logout" }).catch(function () {});
    try {
      global.localStorage.removeItem(USER_KEY);
    } catch (e) {}
  }

  function isLogged() {
    try {
      return !!global.localStorage.getItem(USER_KEY);
    } catch (e) {
      return false;
    }
  }

  /**
   * 鉴权拦截：未登录时跳转登录页，并记录回跳地址
   */
  function requireLogin(redirect) {
    if (isLogged()) return true;
    var target = redirect || (global.location.pathname.split("/").pop() || "index.html") +
      global.location.search;
    global.location.href = "login.html?redirect=" + encodeURIComponent(target);
    return false;
  }

  /* ---------- 公共壳层 ---------- */
  function spx_icon(name, className) {
    var paths = {
      home: '<path d="M7 9h18M7 16h18M7 23h18"/><path d="M4 9v14"/>',
      match: '<circle cx="16" cy="16" r="10"/><circle cx="16" cy="16" r="3"/><path d="M16 2v5M16 25v5M2 16h5M25 16h5M6 6l4 4M22 22l4 4"/>',
      predict: '<circle cx="16" cy="16" r="11"/><circle cx="16" cy="16" r="5"/><path d="M16 2v6M28 16h-6M16 30v-6M4 16h6"/><path d="m19 13 7-7M22 6h4v4"/>',
      data: '<path d="M6 27V16M13 27V10M20 27V14M27 27V5M3 27h27"/>',
      search: '<circle cx="14" cy="14" r="9"/><path d="m21 21 7 7"/>',
      mail: '<rect x="3" y="5" width="26" height="22" rx="3"/><path d="m4 7 12 10L28 7"/>',
      more: '<circle cx="6" cy="16" r="1.5" fill="currentColor" stroke="none"/><circle cx="16" cy="16" r="1.5" fill="currentColor" stroke="none"/><circle cx="26" cy="16" r="1.5" fill="currentColor" stroke="none"/>',
      eye: '<path d="M2 16s5-9 14-9 14 9 14 9-5 9-14 9S2 16 2 16Z"/><circle cx="16" cy="16" r="4"/>',
      diamond: '<path d="m4 11 5-7h14l5 7-12 17L4 11Z"/><path d="m4 11h24M9 4l7 24 7-24"/>',
      crown: '<path d="m4 9 7 6 5-10 5 10 7-6-3 16H7L4 9Z"/><path d="M8 25h16"/>',
      card: '<g transform="rotate(-12 16 16)"><rect x="4" y="8" width="24" height="16" rx="1"/><path d="M8 12h16M10 16h4M17 16h5M10 20h3"/></g>',
      video: '<rect x="4" y="5" width="24" height="20" rx="3"/><path d="m14 11 7 4-7 4ZM10 29h12"/>',
      plane: '<path d="M16 3v9l-4 4M29 16h-9l-4-4M16 29v-9l4-4M3 16h9l4 4"/>',
      stock: '<path d="M6 5v22M12 5v22M20 12v15"/><circle cx="6" cy="14" r="2"/><circle cx="12" cy="19" r="2"/><circle cx="20" cy="17" r="2"/><circle cx="23" cy="8" r="4"/><path d="M23 2v2M23 12v2M17 8h2M27 8h2M19 4l1 1M26 11l1 1M19 12l1-1M26 5l1-1"/>',
      shirt: '<path d="m10 4-8 5 4 7 4-2v14h12V14l4 2 4-7-8-5-3 4h-6l-3-4Z"/>',
      whistle: '<circle cx="12" cy="18" r="7"/><circle cx="12" cy="18" r="3"/><path d="M18 14h5l4-4M22 14v4"/>',
      game: '<path d="M9 9h14l5 15-5 2-4-6h-6l-4 6-5-2L9 9Z"/><path d="M10 13v6M7 16h6M21 14h.01M24 17h.01"/>',
      comment: '<path d="M4 5h24v17H13l-7 5v-5H4V5Z"/><path d="M9 11h14M9 16h9"/>',
      like: '<path d="M9 27H4V12h5v15ZM9 15l6-11c4 0 4 4 2 8h7c3 0 3 3 2 6l-2 7c-.5 2-2 2-4 2H9"/>',
      heart: '<path d="M16 28S3 20 3 11a7 7 0 0 1 13-4 7 7 0 0 1 13 4c0 9-13 17-13 17Z"/>',
      flame: '<path d="M17 2c2 8-5 9-5 14 0 2 1 3 3 3 4 0 5-5 4-8 5 4 8 8 7 12-1 5-5 7-10 7S6 27 6 21c0-7 7-10 11-19Z"/>',
      close: '<path d="m7 7 18 18M25 7 7 25"/>'
    };
    return '<svg class="' + (className || "spx-svg-icon") + '" viewBox="0 0 32 32" aria-hidden="true" focusable="false">' +
      (paths[name] || paths.home) + "</svg>";
  }

  function spx_avatarButton() {
    var user = getUser();
    var avatar = (user && user.avatar) || "images/头像.jpg";
    return '<button class="spx-avatar-button" type="button" data-spx-profile-open aria-label="打开我的" aria-expanded="false">' +
      '<img class="spx-top-bar-avatar" src="' + avatar + '" alt="用户头像"></button>';
  }

  var spx_HOME_CHANNELS = [
    { key: "sports", text: "体坛" },
    { key: "rating", text: "评分" },
    { key: "headline", text: "头条" },
    { key: "circles", text: "圈子" }
  ];

  var spx_NAV_ITEMS = [
    { key: "index", href: "index.html", text: "首页", icon: "home" },
    { key: "match", href: "match.html", text: "比赛", icon: "match" },
    { key: "team", href: "team.html", text: "", icon: "images/国旗.png", type: "center" },
    { key: "predict", href: "predict.html", text: "预测", icon: "predict" },
    { key: "data", href: "data.html", text: "数据", icon: "data" }
  ];

  function spx_setHomeChannel(key) {
    var tabs = document.querySelectorAll("[data-spx-channel]");
    for (var i = 0; i < tabs.length; i++) {
      var active = tabs[i].getAttribute("data-spx-channel") === key;
      tabs[i].classList.toggle("spx-active", active);
      tabs[i].setAttribute("aria-current", active ? "page" : "false");
    }
  }

  function spx_renderTopBar(options) {
    var box = document.getElementById("spx-top-bar");
    if (!box || (options && options.simple)) return;
    options = options || {};
    var html = "";
    if (options.type === "team") {
      html = '<header class="spx-top-bar spx-team-top-bar">' + spx_avatarButton() +
        '<h1 class="spx-team-top-title">主队</h1>' +
        '<button class="spx-top-icon-button" type="button" data-spx-team-more aria-label="更多">' + spx_icon("more") + "</button></header>";
    } else if (options.type === "data") {
      var sports = ["热门", "热榜", "足球", "篮球", "网球"];
      html = '<header class="spx-top-bar spx-data-top-bar">' + spx_avatarButton() +
        '<nav class="spx-data-sports" aria-label="数据频道">';
      sports.forEach(function (item, index) {
        html += '<button class="spx-data-sport' + (index === 0 ? " spx-active" : "") + '" type="button" data-spx-data-sport>' + item + "</button>";
      });
      html += "</nav></header>";
    } else {
      var current = options.channel || qs("channel") || "headline";
      html = '<header class="spx-top-bar spx-home-top-bar">' + spx_avatarButton() +
        '<nav class="spx-top-tabs" aria-label="首页频道">';
      spx_HOME_CHANNELS.forEach(function (item) {
        html += '<a class="spx-top-tab' + (current === item.key ? " spx-active" : "") +
          '" href="index.html?channel=' + item.key + '" data-spx-channel="' + item.key + '">' + item.text + "</a>";
      });
      html += '</nav><div class="spx-top-actions">' +
        '<a class="spx-top-icon-button" href="news.html" aria-label="搜索">' + spx_icon("search") + "</a>" +
        '<button class="spx-top-icon-button" type="button" data-spx-message aria-label="消息">' + spx_icon("mail") + "</button>" +
        "</div></header>";
    }
    box.innerHTML = html;

    box.addEventListener("click", function (event) {
      var avatar = event.target.closest("[data-spx-profile-open]");
      var channel = event.target.closest("[data-spx-channel]");
      var message = event.target.closest("[data-spx-message]");
      var more = event.target.closest("[data-spx-team-more]");
      var sport = event.target.closest("[data-spx-data-sport]");
      if (avatar) spx_openProfile();
      if (channel && options.home) {
        event.preventDefault();
        var key = channel.getAttribute("data-spx-channel");
        spx_setHomeChannel(key);
        document.dispatchEvent(new CustomEvent("spx:channel", { detail: key }));
      }
      if (message) toast("暂无新消息");
      if (more) toast("主队设置");
      if (sport) {
        var items = box.querySelectorAll("[data-spx-data-sport]");
        for (var i = 0; i < items.length; i++) items[i].classList.remove("spx-active");
        sport.classList.add("spx-active");
      }
    });
  }

  function spx_renderNav(active) {
    var box = document.getElementById("spx-bottom-nav");
    if (!box) return;
    var html = '<nav class="spx-bottom-nav" aria-label="主导航">';
    spx_NAV_ITEMS.forEach(function (item) {
      var cls = "spx-nav-item";
      if (item.key === active) cls += " spx-nav-item-active";
      if (item.type === "center") cls += " spx-nav-item-center";
      html += '<a class="' + cls + '" href="' + item.href + '" aria-label="' + (item.text || "我的主队") + '">';
      if (item.type === "center") {
        html += '<img class="spx-nav-center-img" src="' + item.icon + '" alt="我的主队">';
      } else {
        html += '<span class="spx-nav-icon-wrap">' + spx_icon(item.icon, "spx-nav-svg") + "</span>";
      }
      if (item.text) html += '<span class="spx-nav-text">' + item.text + "</span>";
      html += "</a>";
    });
    box.innerHTML = html + "</nav>";
  }

  function spx_renderProfileDrawer() {
    if (document.getElementById("spx-profile-layer")) return;
    var user = getUser() || {};
    var groups = [
      [{ text: "我的消息", icon: "mail" }, { text: "浏览历史", icon: "eye" }],
      [{ text: "红钻充值", icon: "diamond" }, { text: "开通会员", icon: "crown" }],
      [
        { text: "万能卡", icon: "card" }, { text: "免费推荐", icon: "video" },
        { text: "懂彩帝", icon: "plane" }, { text: "足坛股市", icon: "stock" },
        { text: "球衣编辑器", icon: "shirt" }, { text: "我是教练", icon: "whistle" },
        { text: "趣味互动驿站", icon: "game" }
      ]
    ];
    var menuHtml = groups.map(function (group) {
      return '<div class="spx-drawer-menu-group">' + group.map(function (item) {
        return '<button class="spx-drawer-menu-item" type="button" data-spx-drawer-action="' + item.text + '">' +
          spx_icon(item.icon, "spx-drawer-menu-svg") + '<span>' + item.text + '</span><span class="spx-drawer-arrow">›</span></button>';
      }).join("") + "</div>";
    }).join("");
    var layer = document.createElement("div");
    layer.id = "spx-profile-layer";
    layer.className = "spx-profile-layer";
    layer.setAttribute("aria-hidden", "true");
    layer.innerHTML = '<button class="spx-drawer-mask" type="button" data-spx-profile-close aria-label="关闭我的"></button>' +
      '<aside class="spx-profile-drawer" role="dialog" aria-modal="true" aria-label="我的">' +
      '<section class="spx-drawer-profile">' +
      '<a class="spx-drawer-profile-link" href="profile.html">' +
      '<img class="spx-drawer-avatar" src="' + (user.avatar || "images/头像.jpg") + '" alt="用户头像">' +
      '<span class="spx-drawer-user"><strong>' + escapeHtml(user.nickname || "辽宁尼斯小田") + '</strong>' +
      '<span>已成为懂球帝753天 (2年) 获得0个赞</span></span></a>' +
      '<div class="spx-drawer-stats"><span><strong>0</strong>发布</span><span><strong>2</strong>评论</span>' +
      '<span><strong>0</strong>关注</span><span><strong>0</strong>粉丝</span></div></section>' +
      '<main class="spx-drawer-menu">' + menuHtml + "</main></aside>";
    document.body.appendChild(layer);
    layer.addEventListener("click", function (event) {
      if (event.target.closest("[data-spx-profile-close]")) spx_closeProfile();
      var action = event.target.closest("[data-spx-drawer-action]");
      if (action) toast(action.getAttribute("data-spx-drawer-action") + "功能演示");
    });
  }

  function spx_openProfile() {
    spx_renderProfileDrawer();
    var layer = document.getElementById("spx-profile-layer");
    layer.classList.add("spx-is-open");
    layer.setAttribute("aria-hidden", "false");
    document.body.classList.add("spx-drawer-open");
    var buttons = document.querySelectorAll("[data-spx-profile-open]");
    for (var i = 0; i < buttons.length; i++) buttons[i].setAttribute("aria-expanded", "true");
  }

  function spx_closeProfile() {
    var layer = document.getElementById("spx-profile-layer");
    if (!layer) return;
    layer.classList.remove("spx-is-open");
    layer.setAttribute("aria-hidden", "true");
    document.body.classList.remove("spx-drawer-open");
    var buttons = document.querySelectorAll("[data-spx-profile-open]");
    for (var i = 0; i < buttons.length; i++) buttons[i].setAttribute("aria-expanded", "false");
  }

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") spx_closeProfile();
  });

  function renderShell(active, options) {
    options = options || {};
    spx_renderTopBar(options);
    if (!options.simple) spx_renderProfileDrawer();
    if (!options.hideNav) spx_renderNav(active);
  }

  /* ---------- 轻提示 ---------- */
  var toastTimer = null;
  function toast(msg) {
    var el = document.getElementById("spx-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "spx-toast";
      el.className = "spx-toast";
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.className = "spx-toast spx-show";
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.className = "spx-toast";
    }, 1800);
  }

  /* ---------- 接口请求（失败时由页面回退到本地数据） ---------- */
  function apiGet(path, params) {
    var query = "";
    if (params) {
      var arr = [];
      for (var k in params) {
        if (Object.prototype.hasOwnProperty.call(params, k)) {
          arr.push(encodeURIComponent(k) + "=" + encodeURIComponent(params[k]));
        }
      }
      if (arr.length) query = "?" + arr.join("&");
    }
    return new Promise(function (resolve, reject) {
      if (!global.fetch) {
        reject(new Error("当前浏览器不支持 fetch"));
        return;
      }
      var timer = setTimeout(function () {
        reject(new Error("接口请求超时"));
      }, 2500);
      fetch("api/" + path + query)
        .then(function (res) {
          clearTimeout(timer);
          if (!res.ok) throw new Error("HTTP " + res.status);
          return res.json();
        })
        .then(function (json) {
          if (json && json.code === 0) resolve(json.data);
          else reject(new Error((json && json.msg) || "接口返回异常"));
        })
        .catch(function (err) {
          clearTimeout(timer);
          reject(err);
        });
    });
  }

  /* ---------- 提交接口（表单数据） ---------- */
  function apiPost(path, body) {
    return new Promise(function (resolve, reject) {
      if (!global.fetch) {
        reject(new Error("当前浏览器不支持 fetch"));
        return;
      }
      var timer = setTimeout(function () {
        reject(new Error("接口请求超时"));
      }, 3000);
      fetch("api/" + path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body || {})
      })
        .then(function (res) {
          clearTimeout(timer);
          if (!res.ok) throw new Error("HTTP " + res.status);
          return res.json();
        })
        .then(function (json) {
          if (json && json.code === 0) resolve(json.data);
          else reject(new Error((json && json.msg) || "接口返回异常"));
        })
        .catch(function (err) {
          clearTimeout(timer);
          reject(err);
        });
    });
  }

  /* ---------- 资讯：接口优先，本地兜底 ---------- */
  function loadNews(params) {
    return apiGet("news_list.php", params)
      .then(function (data) {
        if (data && data.length) return data;
        throw new Error("空数据");
      })
      .catch(function () {
        return DATA.news;
      });
  }

  /* ---------- 比赛：接口优先，本地兜底 ---------- */
  function loadMatches(status) {
    var params = status && status !== "all" ? { status: status } : null;
    return apiGet("matches.php", params)
      .then(function (data) {
        if (data && data.length) return data;
        throw new Error("空数据");
      })
      .catch(function () {
        if (!status || status === "all") return DATA.matches;
        return DATA.matches.filter(function (m) { return m.status === status; });
      });
  }

  /* ---------- 积分榜 / 射手榜：接口优先，本地兜底 ---------- */
  function loadStandings(league) {
    league = league || "中超";
    return apiGet("standings.php", { league: league })
      .then(function (data) {
        if (data && data.standings && data.standings.length) return data;
        throw new Error("空数据");
      })
      .catch(function () {
        return {
          league: league,
          standings: DATA.standings[league] || [],
          scorers: DATA.scorers[league] || []
        };
      });
  }

  /* ---------- 我的预测：本地存储 ---------- */
  var PREDICT_KEY = "spx_predictions";

  function getPredictions() {
    try {
      var raw = global.localStorage.getItem(PREDICT_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return DATA.predictions.slice();
  }

  function addPrediction(item) {
    var list = getPredictions();
    item.id = Date.now();
    item.time = new Date().toLocaleString("zh-CN", { hour12: false });
    item.result = "待开奖";
    list.unshift(item);
    try {
      global.localStorage.setItem(PREDICT_KEY, JSON.stringify(list));
    } catch (e) {}
    return list;
  }

  /* ---------- 页面初始化 ---------- */
  function init(active, options) {
    renderShell(active, options);
    document.documentElement.lang = "zh-CN";
  }

  global.spx_APP = {
    data: DATA,
    qs: qs,
    team: team,
    match: match,
    news: news,
    escapeHtml: escapeHtml,
    formatViews: formatViews,
    logoHtml: logoHtml,
    getUser: getUser,
    setUser: setUser,
    logout: logout,
    isLogged: isLogged,
    requireLogin: requireLogin,
    init: init,
    openProfile: spx_openProfile,
    closeProfile: spx_closeProfile,
    toast: toast,
    apiGet: apiGet,
    apiPost: apiPost,
    loadNews: loadNews,
    loadMatches: loadMatches,
    loadStandings: loadStandings,
    getPredictions: getPredictions,
    addPrediction: addPrediction
  };
})(window);

/* ==========================================================
   懂球帝移动端网站 —— 公共脚本
   功能：公共壳层渲染、数据访问、接口请求、登录状态、提示框
   ========================================================== */
(function (global) {
  "use strict";

  var DATA = global.DQD_DATA || {};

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
    className = className || "team-badge";
    if (t && t.logo) {
      return (
        '<img class="' + className + '" src="' + t.logo +
        '" alt="' + escapeHtml(t.name || "") + '">'
      );
    }
    var name = (t && t.name) || "?";
    return '<span class="team-badge">' + escapeHtml(name.charAt(0)) + "</span>";
  }

  /* ---------- 登录状态 ---------- */
  var USER_KEY = "dqd_user";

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
  var NAV_ITEMS = [
    { key: "index", href: "index.html", text: "首页", icon: "图片素材/主页.png", type: "img" },
    { key: "match", href: "match.html", text: "比赛", icon: "&#9917;", type: "glyph" },
    { key: "predict", href: "predict.html", text: "预测", icon: "&#128200;", type: "glyph" },
    { key: "profile", href: "profile.html", text: "我的", icon: "&#128100;", type: "glyph" }
  ];

  /**
   * 顶部标签选中项：资讯、数据与头条并列
   */
  function topTabActive() {
    var page = global.location.pathname.split("/").pop() || "index.html";
    if (page === "news.html" || page === "news-detail.html") return "news";
    if (page === "data.html" || page === "team.html") return "data";
    return "index";
  }

  function renderTopBar(options) {
    var box = document.getElementById("top-bar");
    if (!box) return;
    if (options && options.simple) return;
    var user = getUser();
    var avatar = (user && user.avatar) || "图片素材/头像.jpg";
    var current = topTabActive();
    box.innerHTML =
      '<header class="top-bar">' +
      '  <a class="top-bar-avatar-link" href="profile.html">' +
      '    <img class="top-bar-avatar" src="' + avatar + '" alt="用户头像">' +
      "  </a>" +
      '  <a class="top-bar-score" href="data.html">评分</a>' +
      '  <nav class="top-tabs">' +
      '    <a class="top-tab' + (current === "index" ? " active" : "") + '" href="index.html">头条</a>' +
      '    <a class="top-tab' + (current === "news" ? " active" : "") + '" href="news.html">资讯</a>' +
      '    <a class="top-tab' + (current === "data" ? " active" : "") + '" href="data.html">数据</a>' +
      "  </nav>" +
      '  <a class="top-bar-mail" href="profile.html" aria-label="消息">&#9993;</a>' +
      "</header>";
  }

  function renderNav(active) {
    var box = document.getElementById("bottom-nav");
    if (!box) return;
    var html = '<nav class="bottom-nav">';
    NAV_ITEMS.forEach(function (item) {
      var cls = "nav-item";
      if (item.key === active) cls += " nav-item-active";
      if (item.type === "center") cls += " nav-item-center";
      html += '<a class="' + cls + '" href="' + item.href + '">';
      if (item.type === "img") {
        html += '<img class="nav-icon" src="' + item.icon + '" alt="">';
      } else if (item.type === "center") {
        html += '<img class="nav-center-img" src="' + item.icon + '" alt="数据">';
      } else {
        html += '<span class="nav-glyph">' + item.icon + "</span>";
      }
      if (item.text) html += "<span>" + item.text + "</span>";
      html += "</a>";
    });
    html += "</nav>";
    box.innerHTML = html;
  }

  function renderShell(active, options) {
    options = options || {};
    renderTopBar(options);
    if (!options.hideNav) renderNav(active);
  }

  /* ---------- 轻提示 ---------- */
  var toastTimer = null;
  function toast(msg) {
    var el = document.getElementById("dqd-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "dqd-toast";
      el.className = "toast";
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.className = "toast show";
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.className = "toast";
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
  var PREDICT_KEY = "dqd_predictions";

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

  global.DQD = {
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

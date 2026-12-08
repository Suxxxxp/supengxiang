/* ==========================================================
   懂球帝 AI 评论分析 —— 页面脚本
   学号：24002120405  姓名：spx  时间：2026-12
   说明：调用后端 /api/ai/chat，展示结构化结果；所有请求与响应输出到控制台
   ========================================================== */
(function () {
  "use strict";

  spx_APP.init("ai", { simple: true });

  var spx_aiInput = document.getElementById("spx-ai-input");
  var spx_aiCount = document.getElementById("spx-ai-count");
  var spx_aiSubmit = document.getElementById("spx-ai-submit");
  var spx_aiStop = document.getElementById("spx-ai-stop");
  var spx_aiStatus = document.getElementById("spx-ai-status");
  var spx_aiStatusText = document.getElementById("spx-ai-status-text");
  var spx_aiError = document.getElementById("spx-ai-error");
  var spx_aiResult = document.getElementById("spx-ai-result");
  var spx_aiController = null;

  var spx_aiSamples = {
    negative: "这场球战术太保守了，下半场换人也不及时，看得人着急。",
    positive: "武磊这脚推射太冷静了，海港这场赢得漂亮！",
    irony: "裁判这个判罚嘛，真是“公平”，呵呵。"
  };

  var spx_aiTypeLabel = {
    team: "球队",
    player: "球员",
    coach: "教练",
    league: "联赛",
    brand: "品牌",
    other: "其他"
  };

  var spx_aiSentimentLabel = {
    positive: "正面",
    neutral: "中性",
    negative: "负面"
  };

  /**
   * 后端地址：由 express.static 托管时同源访问，否则回落到 8325 端口
   */
  function spx_aiBase() {
    if (location.port === "8325") return "";
    return "http://127.0.0.1:8325";
  }

  function spx_aiRequest(path, options) {
    options = options || {};
    var url = spx_aiBase() + path;
    if (options.body) console.log("[AI 请求] " + url, options.body);
    return fetch(url, options).then(function (resp) {
      return resp.json().then(function (json) {
        console.log("[AI 响应] " + url, json);
        return json;
      });
    }).catch(function (error) {
      console.error("[AI 请求失败] " + url, error);
      throw error;
    });
  }

  /* ---------- 状态与提示 ---------- */
  function spx_aiSetBusy(busy) {
    spx_aiSubmit.disabled = busy;
    spx_aiSubmit.textContent = busy ? "分析中…" : "开始分析";
    spx_aiStop.hidden = !busy;
    spx_aiStatus.hidden = !busy;
  }

  function spx_aiShowError(message) {
    spx_aiError.hidden = false;
    spx_aiError.textContent = message;
  }

  function spx_aiClearError() {
    spx_aiError.hidden = true;
    spx_aiError.textContent = "";
  }

  /* ---------- 渲染结果 ---------- */
  function spx_aiRenderResult(payload) {
    var result = payload.result || {};
    var sentiment = result.sentiment || "neutral";

    spx_aiResult.hidden = false;
    var badge = document.getElementById("spx-ai-sentiment-badge");
    badge.textContent = spx_aiSentimentLabel[sentiment] || "中性";
    badge.className = "spx-ai-sentiment-badge spx-ai-sentiment-" + sentiment;

    var percent = Math.round((Number(result.confidence) || 0) * 100);
    document.getElementById("spx-ai-confidence-fill").style.width = percent + "%";
    document.getElementById("spx-ai-confidence-text").textContent = "置信度 " + percent + "%";

    var aspects = document.getElementById("spx-ai-aspects");
    if (result.aspects && result.aspects.length) {
      aspects.innerHTML = result.aspects.map(function (item) {
        return '<span class="spx-ai-tag">' + spx_APP.escapeHtml(item) + "</span>";
      }).join("");
    } else {
      aspects.innerHTML = '<span class="spx-ai-muted">未识别到明显维度</span>';
    }

    var entities = document.getElementById("spx-ai-entities");
    if (result.entities && result.entities.length) {
      entities.innerHTML = result.entities.map(function (item) {
        return '<span class="spx-ai-entity">' + spx_APP.escapeHtml(item.name) +
          '<em>' + (spx_aiTypeLabel[item.type] || "其他") + "</em></span>";
      }).join("");
    } else {
      entities.innerHTML = '<span class="spx-ai-muted">未识别到实体</span>';
    }

    document.getElementById("spx-ai-summary").textContent = result.summary || "—";
    var review = document.getElementById("spx-ai-review");
    review.innerHTML = result.need_review
      ? '<span class="spx-ai-review-on">建议人工复核</span>'
      : '<span class="spx-ai-review-off">通过自动校验</span>';

    var sourceText = payload.source === "mock" ? "演示数据"
      : payload.source === "fallback" ? "规则兜底" : "大模型返回";
    document.getElementById("spx-ai-source").textContent = sourceText;

    var metaParts = [
      "尝试次数 " + (payload.attempts || 1),
      "耗时 " + (payload.elapsedMs || 0) + "ms",
      "存储 " + (payload.storage === "mysql" ? "MySQL" : "内存")
    ];
    if (result.degraded && result.degrade_reason) {
      metaParts.push("降级原因：" + result.degrade_reason);
    }
    document.getElementById("spx-ai-meta").textContent = metaParts.join(" · ");

    var raw = document.getElementById("spx-ai-raw");
    var rawText = payload.raw || "";
    try {
      rawText = JSON.stringify(JSON.parse(rawText), null, 2);
    } catch (e) {
      /* 保留原始文本 */
    }
    raw.textContent = rawText || "无原始返回";

    spx_aiResult.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  /* ---------- 提交分析 ---------- */
  function spx_aiAnalyze() {
    var text = spx_aiInput.value.trim();
    if (!text) {
      spx_APP.toast("请先输入一条评论");
      spx_aiInput.focus();
      return;
    }

    spx_aiClearError();
    spx_aiSetBusy(true);
    spx_aiStatusText.textContent = "正在请求中间层并校验模型输出…";

    spx_aiController = new AbortController();
    var timer = setTimeout(function () {
      if (spx_aiController) spx_aiController.abort();
    }, 35000);

    spx_aiRequest("/api/ai/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: text }),
      signal: spx_aiController.signal
    }).then(function (json) {
      if (json.code !== 0) {
        spx_aiShowError(json.msg || "分析失败");
        return;
      }
      spx_aiRenderResult(json.data);
      spx_APP.toast("分析完成");
      spx_aiLoadHistory();
    }).catch(function (error) {
      var message = error && error.name === "AbortError"
        ? "请求已中断或超时（35 秒）"
        : "无法连接后端服务，请先运行 backend 中的 npm start";
      spx_aiShowError(message);
    }).then(function () {
      clearTimeout(timer);
      spx_aiController = null;
      spx_aiSetBusy(false);
    });
  }

  /* ---------- 历史记录 ---------- */
  function spx_aiLoadHistory() {
    spx_aiRequest("/api/ai/records?limit=5").then(function (json) {
      var box = document.getElementById("spx-ai-history");
      if (json.code !== 0 || !json.data || !json.data.list.length) {
        box.innerHTML = '<p class="spx-ai-empty">暂无记录</p>';
        return;
      }
      box.innerHTML = json.data.list.map(function (item) {
        var time = String(item.createdAt || "").replace("T", " ").slice(0, 16);
        return '<button class="spx-ai-history-item" type="button" data-spx-ai-history="' +
          spx_APP.escapeHtml(item.inputText) + '">' +
          '<span class="spx-ai-history-dot spx-ai-sentiment-' + spx_APP.escapeHtml(item.sentiment) + '"></span>' +
          '<span class="spx-ai-history-text">' + spx_APP.escapeHtml(item.inputText) + "</span>" +
          '<span class="spx-ai-history-meta">' + Math.round(item.confidence * 100) + "%<br>" + time + "</span>" +
          "</button>";
      }).join("");
    }).catch(function () {
      document.getElementById("spx-ai-history").innerHTML =
        '<p class="spx-ai-empty">后端未启动，暂无记录</p>';
    });
  }

  /* ---------- 配置状态 ---------- */
  function spx_aiLoadStatus() {
    spx_aiRequest("/api/ai/status").then(function (json) {
      var badge = document.getElementById("spx-ai-mode");
      if (json.code !== 0) {
        badge.textContent = "未连接";
        badge.className = "spx-ai-mode spx-ai-mode-off";
        return;
      }
      if (json.data.mock) {
        badge.textContent = "演示模式";
        badge.className = "spx-ai-mode spx-ai-mode-mock";
      } else {
        badge.textContent = "已接入模型";
        badge.className = "spx-ai-mode";
      }
    }).catch(function () {
      var badge = document.getElementById("spx-ai-mode");
      badge.textContent = "未连接";
      badge.className = "spx-ai-mode spx-ai-mode-off";
    });
  }

  /* ---------- 事件绑定 ---------- */
  spx_aiSubmit.addEventListener("click", spx_aiAnalyze);

  spx_aiStop.addEventListener("click", function () {
    if (spx_aiController) spx_aiController.abort();
  });

  spx_aiInput.addEventListener("input", function () {
    spx_aiCount.textContent = spx_aiInput.value.length + " / 1000";
  });

  spx_aiInput.addEventListener("keydown", function (event) {
    if (event.isComposing) return;
    if (event.key !== "Enter") return;
    if (event.shiftKey) return; /* Shift + Enter 保留换行 */
    event.preventDefault();
    spx_aiAnalyze();
  });

  document.getElementById("spx-ai-samples").addEventListener("click", function (event) {
    var button = event.target.closest("[data-spx-ai-sample]");
    if (!button) return;
    spx_aiInput.value = spx_aiSamples[button.getAttribute("data-spx-ai-sample")] || "";
    spx_aiCount.textContent = spx_aiInput.value.length + " / 1000";
  });

  document.getElementById("spx-ai-refresh").addEventListener("click", spx_aiLoadHistory);

  document.getElementById("spx-ai-history").addEventListener("click", function (event) {
    var item = event.target.closest("[data-spx-ai-history]");
    if (!item) return;
    spx_aiInput.value = item.getAttribute("data-spx-ai-history");
    spx_aiCount.textContent = spx_aiInput.value.length + " / 1000";
    spx_aiAnalyze();
  });

  spx_aiLoadStatus();
  spx_aiLoadHistory();
})();

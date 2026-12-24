(function () {
  const DATA = window.REPORT_DATA;
  if (!DATA) return;

  const state = { region: "全部", tier: "全部", status: "全部" };
  let syncPricingCollapse = null;

  const fmtUSD = (n, digits = 2) => "$" + Number(n).toLocaleString("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits
  });
  const fmtUSD0 = (n) => "$" + Math.round(Number(n)).toLocaleString("en-US");
  const fmtCNY = (n) => "¥" + Number(n).toLocaleString("zh-CN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function tierTag(tier) {
    const cls = tier === "旗舰" ? "flagship" : tier === "均衡" ? "balanced" : "economy";
    return `<span class="tag ${cls}">${esc(tier)}</span>`;
  }

  function regionTag(region) {
    return region === "国内"
      ? '<span class="tag cn">国内</span>'
      : '<span class="tag oversea">海外</span>';
  }

  function statusTag(status) {
    const cls = status === "当前主力" ? "current" : status === "上一代" ? "previous" : "variant";
    return `<span class="tag ${cls}">${esc(status)}</span>`;
  }

  function payMode(m) {
    return m.region === "海外" ? "后付 · 绑卡月结" : "余额充值 · 按量扣减";
  }

  function nativePrice(m) {
    const symbol = m.currency === "USD" ? "$" : "¥";
    return `${symbol}${Number(m.input).toFixed(2)} / ${symbol}${Number(m.output).toFixed(2)}`;
  }

  function usdDisplay(m) {
    if (m.currency === "USD") return '<span class="price-sub">同左（美元计价）</span>';
    return `<span class="price-main">${fmtUSD(m.usd_input, 2)} / ${fmtUSD(m.usd_output, 2)}</span>`;
  }

  function cacheDisplay(m) {
    const symbol = m.currency === "USD" ? "$" : "¥";
    const hit = Number(m.cache) > 0 ? `${symbol}${Number(m.cache).toFixed(2)}` : "—";
    return `命中 ${hit}<br><span class="price-sub">写入 ${esc(m.cache_write || "—")}</span>`;
  }

  function renderPricing() {
    const body = document.getElementById("pricing-body");
    const count = document.getElementById("pricing-count");
    if (!body) return;

    const rows = DATA.pricing
      .filter((m) => state.region === "全部" || m.region === state.region)
      .filter((m) => state.tier === "全部" || m.tier === state.tier)
      .filter((m) => state.status === "全部" || m.status === state.status);

    const groupCounts = {};
    rows.forEach((m) => {
      const key = `${m.provider}|${m.family}`;
      groupCounts[key] = (groupCounts[key] || 0) + 1;
    });

    let lastGroup = "";
    const html = rows.map((m) => {
      const groupKey = `${m.provider}|${m.family}`;
      let groupHeader = "";
      if (groupKey !== lastGroup) {
        groupHeader = `<tr class="group-row"><td colspan="9">
          <span class="group-provider">${esc(m.provider)}</span>
          <span class="group-family">${esc(m.family)}</span>
          <span class="group-count">${groupCounts[groupKey]} 个版本</span>
        </td></tr>`;
        lastGroup = groupKey;
      }

      const previousClass = m.status === "上一代" ? " is-previous" : "";
      const recommended = m.recommended ? ' <span class="tag recommend">推荐</span>' : "";
      return `${groupHeader}<tr class="${previousClass}">
        <td><strong>${esc(m.name)}</strong><br><small>${esc(m.family)}</small></td>
        <td>${tierTag(m.tier)} ${regionTag(m.region)} ${statusTag(m.status)}${recommended}</td>
        <td class="num"><span class="price-main">${nativePrice(m)}</span></td>
        <td class="num">${usdDisplay(m)}</td>
        <td class="num">${cacheDisplay(m)}</td>
        <td class="num">${esc(m.long_context || "—")}</td>
        <td class="num">${esc(m.variant || "—")}</td>
        <td class="num">${esc(m.batch || "—")}</td>
        <td><div>${esc(payMode(m))}</div><small>${esc(m.billing_mode || "")}</small></td>
      </tr>`;
    }).join("");

    body.innerHTML = html;
    if (count) count.textContent = `当前显示 ${rows.length} 个版本（共 ${DATA.pricing.length} 个）`;
    if (syncPricingCollapse) syncPricingCollapse();
  }

  function initPricingCollapse() {
    const wrap = document.getElementById("pricing-collapse");
    const more = document.getElementById("pricing-more");
    const btn = document.getElementById("pricing-toggle");
    if (!wrap || !more || !btn) return;

    const text = btn.querySelector(".table-more-text");
    const total = DATA.pricing.length;
    const limit = parseFloat(getComputedStyle(wrap).maxHeight) || 400;
    const card = wrap.closest(".card");
    let userExpanded = false;

    syncPricingCollapse = () => {
      const inner = wrap.querySelector(".table-wrap");
      const contentHeight = inner ? inner.scrollHeight : 0;
      const fits = contentHeight <= limit + 8;

      if (fits) {
        wrap.classList.remove("is-collapsed");
        more.classList.add("is-hidden");
      } else {
        more.classList.remove("is-hidden");
        wrap.classList.toggle("is-collapsed", !userExpanded);
      }
      if (card) card.classList.toggle("is-expanded", fits || userExpanded);

      const expanded = !wrap.classList.contains("is-collapsed");
      btn.setAttribute("aria-expanded", expanded ? "true" : "false");
      if (text) text.textContent = expanded ? "收起，只看首屏" : `展开全部 ${total} 个版本`;
    };

    btn.addEventListener("click", () => {
      userExpanded = wrap.classList.contains("is-collapsed");
      syncPricingCollapse();
      if (userExpanded) wrap.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  function scenarioRow(scenarioName, tier) {
    return DATA.scenario_rows.find((r) => r["场景"] === scenarioName && r["档位"] === tier);
  }

  function getScenarioMap() {
    const source = window.SCENARIO_MAP || DATA.scenarios;
    return source.map((item) => {
      const cost = DATA.scenarios.find((x) => x.id === item.id);
      return cost ? { ...cost, ...item, type: "text" } : { ...item, type: "framework" };
    });
  }

  function renderScenarioPicker(activeId) {
    const el = document.getElementById("scenario-picker");
    if (!el) return;
    const map = getScenarioMap();
    const categories = ["文本与知识", "多模态与实时", "数据与 Agent"];
    el.innerHTML = categories.map((cat) => {
      const items = map.filter((s) => s.category === cat);
      return `<div class="scenario-picker-col">
        <h4>${esc(cat)}<span>${items.length}</span></h4>
        <div class="scenario-picker-items">
          ${items.map((s) => `<button class="${s.id === activeId ? "active" : ""}" data-id="${esc(s.id)}">${esc(s.name)}</button>`).join("")}
        </div>
      </div>`;
    }).join("");
  }

  function renderScenarioConclusion(s) {
    const el = document.getElementById("scenario-conclusion");
    if (!el) return;

    if (s.type === "text") {
      const best = scenarioRow(s.name, "质量");
      const value = scenarioRow(s.name, "均衡");
      const all = ["经济", "均衡", "质量"].map((tier) => ({ tier, row: scenarioRow(s.name, tier) }));
      const cheapest = all.reduce((a, b) => a.row["月度成本_USD"] <= b.row["月度成本_USD"] ? a : b);
      const saving = best["月度成本_USD"] > 0
        ? Math.round((1 - value["月度成本_USD"] / best["月度成本_USD"]) * 100)
        : 0;
      el.innerHTML = `<div class="conclusion-grid">
        <div class="conclusion-card best">
          <div class="conclusion-label">效果最好</div>
          <h4>${esc(best["模型"])}</h4>
          <p>质量档 · ${fmtUSD0(best["月度成本_USD"])}/月</p>
          <span>本报告三档配置中优先保证效果，适合高准确率、高稳定性任务。</span>
        </div>
        <div class="conclusion-card value">
          <div class="conclusion-label">最低价 · 中等效果</div>
          <h4>${esc(value["模型"])}</h4>
          <p>均衡档 · ${fmtUSD0(value["月度成本_USD"])}/月</p>
          <span>比质量档低约 ${saving}%，适合常规任务；上线前用自有评测集抽检。</span>
        </div>
      </div>
      <p class="small">三档中最低价为${cheapest.tier}档 ${esc(cheapest.row["模型"])}（${fmtUSD0(cheapest.row["月度成本_USD"])}/月）；“最低价·中等效果”按均衡档选择，经济档仅作低效果兜底。效果为档位设定推荐，不是统一评测排名。</p>`;
    } else {
      el.innerHTML = `<div class="conclusion-grid">
        <div class="conclusion-card best">
          <div class="conclusion-label">效果优先</div>
          <h4>${esc(s.best_model || "—")}</h4>
          <p>${esc(s.best_note || "")}</p>
        </div>
        <div class="conclusion-card value">
          <div class="conclusion-label">成本优先 · 中等效果</div>
          <h4>${esc(s.value_model || "—")}</h4>
          <p>${esc(s.value_note || "")}</p>
        </div>
      </div>
      <p class="small">该场景缺少统一公开评测与统一计费单位，以上为选型方向，不作为效果排名；价格需按厂商页面回填。</p>`;
    }
  }

  function renderCostCompare(s) {
    const nameEl = document.getElementById("cost-scenario-name");
    const metaEl = document.getElementById("cost-scenario-meta");
    const kpis = document.getElementById("cost-compare-kpis");
    const chart = document.getElementById("cost-compare-chart");
    const summary = document.getElementById("cost-compare-summary");
    const note = document.getElementById("cost-compare-note");
    if (!chart || !nameEl || !metaEl || !kpis || !summary || !note) return;

    nameEl.textContent = s.name;

    if (s.type === "text") {
      metaEl.textContent = `${s.traits} · 输入 ${s.input.toLocaleString()} / 输出 ${s.output.toLocaleString()} tokens`;
      kpis.innerHTML = `<span>${esc(s.volume_label)}</span><span>缓存 ${(s.cache * 100).toFixed(0)}%</span><span>重试 ${s.retry}</span>`;

      const rows = ["经济", "均衡", "质量"].map((tier) => ({ tier, ...scenarioRow(s.name, tier) }));
      const costs = rows.map((r) => Number(r["月度成本_USD"]));
      const min = Math.min(...costs);
      const max = Math.max(...costs);
      const best = rows.find((r) => r.tier === "质量");
      const value = rows.find((r) => r.tier === "均衡");

      chart.innerHTML = rows.map((r) => {
        const cost = Number(r["月度成本_USD"]);
        const delta = cost - min;
        const pct = min > 0 ? Math.round((delta / min) * 100) : 0;
        const cls = r.tier === "质量" ? "flagship" : r.tier === "均衡" ? "balanced" : "economy";
        const deltaText = delta <= 0 ? "最低价" : `+${fmtUSD0(delta)} / +${pct}%`;
        const deltaClass = delta <= 0 ? "low" : "high";
        return `<div class="cost-bar-row">
          <div class="cost-bar-label"><span class="tag ${cls}">${r.tier}</span><strong>${esc(r["模型"])}</strong></div>
          <div class="cost-bar-track"><div class="cost-bar-fill ${cost === max ? "max" : ""}" style="width:${Math.max(4, Math.round((cost / max) * 100))}%"></div></div>
          <div class="cost-bar-value">${fmtUSD0(cost)}<small>/月</small></div>
          <div class="cost-bar-delta ${deltaClass}">${deltaText}</div>
        </div>`;
      }).join("");

      const premium = max - min;
      const premiumPct = min > 0 ? Math.round((premium / min) * 100) : 0;
      summary.innerHTML = `<div class="cost-compare-summary">
        <div class="summary-delta">最贵比最低高 <strong>+${fmtUSD0(premium)}/月（+${premiumPct}%）</strong></div>
        <div class="summary-picks">效果最好：<strong>${esc(best["模型"])}</strong>（${fmtUSD0(best["月度成本_USD"])}/月） · 最低价中等效果：<strong>${esc(value["模型"])}</strong>（${fmtUSD0(value["月度成本_USD"])}/月）</div>
      </div>`;
      note.textContent = "数据依据：厂商官方目录价 + 本场景 token 假设；红色为相对最低价的溢价，未扣缓存写入/存储、长上下文溢价和商务折扣。";
    } else {
      metaEl.textContent = `${s.traits} · ${s.unit}`;
      kpis.innerHTML = `<span>${esc(s.category)}</span><span>${esc(s.unit)}</span>`;
      chart.innerHTML = `<div class="cost-compare-empty">
        <h4>该场景按 ${esc(s.unit)} 计费</h4>
        <p>${esc(s.pricing_basis)}</p>
        <p><strong>效果优先：</strong>${esc(s.best_model)}；<strong>成本优先：</strong>${esc(s.value_model)}</p>
      </div>`;
      summary.innerHTML = "";
      note.textContent = "该场景暂无统一月成本基准，不做跨模型价格差对比，避免虚构数字；预算需按厂商计费单位回填。";
    }
  }

  function renderScenarios() {
    const picker = document.getElementById("scenario-picker");
    const panel = document.getElementById("scenario-panel");
    if (!picker || !panel) return;

    const map = getScenarioMap();
    let activeId = map[0].id;

    function draw(id) {
      const s = map.find((x) => x.id === id) || map[0];
      let head = "";
      let body = "";

      if (s.type === "text") {
        const tiers = ["经济", "均衡", "质量"].map((tier) => {
          const r = scenarioRow(s.name, tier);
          const cls = tier === "质量" ? "flagship" : tier === "均衡" ? "balanced" : "economy";
          return `
            <div class="tier-card">
              <div class="tier-card-head">
                <span class="tag ${cls}">${tier}</span>
                <span class="cost">${fmtUSD0(r["月度成本_USD"])}<small>/月</small></span>
              </div>
              <div class="model-name">${esc(r["模型"])}</div>
              <div class="tier-meta">单次 ${fmtUSD(r["单次成本_USD"], 4)}</div>
              <div class="tier-meta">输入 ${s.input.toLocaleString()} / 输出 ${s.output.toLocaleString()} tokens</div>
              <div class="tier-meta">缓存命中 ${(s.cache * 100).toFixed(0)}% · 重试 ${s.retry}${s.batch < 1 ? " · Batch 5 折" : ""}</div>
            </div>`;
        }).join("");

        head = `<div class="scenario-panel-head">
          <div><h3>${esc(s.name)}</h3><p>${esc(s.traits)}</p></div>
          <div class="scenario-kpis">
            <span>${esc(s.volume_label)}</span>
            <span>缓存 ${(s.cache * 100).toFixed(0)}%</span>
            <span>重试 ${s.retry}</span>
          </div>
        </div>`;
        body = `<div class="tier-cards">${tiers}</div>`;
      } else {
        const drivers = (s.cost_drivers || []).map((d) => `<li>${esc(d)}</li>`).join("");
        head = `<div class="scenario-panel-head">
          <div><h3>${esc(s.name)}</h3><p>${esc(s.traits)}</p></div>
          <div class="scenario-kpis">
            <span>${esc(s.category)}</span>
            <span>${esc(s.unit)}</span>
          </div>
        </div>`;
        body = `<div class="framework-grid">
          <div class="info-card"><h4>计费口径</h4><p>${esc(s.pricing_basis)}</p></div>
          <div class="info-card"><h4>代表服务</h4><p>${esc(s.models)}</p></div>
          <div class="info-card"><h4>成本驱动</h4><ul>${drivers}</ul></div>
          <div class="info-card"><h4>优化重点</h4><p>${esc(s.optimization)}</p></div>
        </div>
        <p class="small">该场景不按 token 月成本测算，避免与文本场景混用口径；预算需按厂商计费单位单列。</p>`;
      }

      panel.innerHTML = head + body;
      renderScenarioConclusion(s);
      renderCostCompare(s);
    }

    function select(id) {
      activeId = id;
      renderScenarioPicker(activeId);
      draw(activeId);
    }

    picker.addEventListener("click", (event) => {
      const btn = event.target.closest("button[data-id]");
      if (!btn) return;
      select(btn.dataset.id);
    });

    select(activeId);
  }

  function renderSensitivity() {
    const tbody = document.getElementById("sensitivity-body");
    if (!tbody) return;
    const maxSave = Math.max(...DATA.sensitivity.map((x) => x["月节省_USD"]));
    tbody.innerHTML = DATA.sensitivity.map((x) => {
      const width = Math.max(3, (x["月节省_USD"] / maxSave) * 100);
      return `<tr>
        <td>${esc(x["措施"])}</td>
        <td class="num">${fmtUSD0(x["优化后月成本_USD"])}</td>
        <td class="num"><strong>${fmtUSD0(x["月节省_USD"])}</strong></td>
        <td class="num">${esc(x["降幅"])}</td>
        <td style="min-width:140px"><div class="lever-bar"><span style="width:${width}%"></span></div></td>
      </tr>`;
    }).join("");
  }

  function renderSources() {
    const list = document.getElementById("sources-list");
    if (!list) return;
    list.innerHTML = DATA.sources.map((s) => `
      <div class="source">
        <div><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.name)}</a><div class="note">${esc(s.note)}</div></div>
        <span class="tag">官网</span>
      </div>`).join("");
  }

  function bindFilters() {
    const regionButtons = document.querySelectorAll("#filter-region button");
    const tierButtons = document.querySelectorAll("#filter-tier button");
    const statusButtons = document.querySelectorAll("#filter-status button");

    regionButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        state.region = btn.dataset.value;
        regionButtons.forEach((b) => b.classList.toggle("active", b === btn));
        renderPricing();
      });
    });
    tierButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        state.tier = btn.dataset.value;
        tierButtons.forEach((b) => b.classList.toggle("active", b === btn));
        renderPricing();
      });
    });
    statusButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        state.status = btn.dataset.value;
        statusButtons.forEach((b) => b.classList.toggle("active", b === btn));
        renderPricing();
      });
    });
  }

  function initFactorTabs() {
    const tabs = Array.from(document.querySelectorAll("[data-factor-tab]"));
    if (!tabs.length) return;
    const show = (key) => {
      tabs.forEach((tab) => tab.classList.toggle("active", tab.dataset.factorTab === key));
      document.querySelectorAll("[data-factor-view]").forEach((view) => {
        view.hidden = view.dataset.factorView !== key;
      });
    };
    tabs.forEach((tab) => tab.addEventListener("click", () => show(tab.dataset.factorTab)));
  }

  initPricingCollapse();
  renderPricing();
  renderScenarios();
  renderSensitivity();
  renderSources();
  bindFilters();
  initFactorTabs();
})();

"use strict";
const $ = (id) => document.getElementById(id);

function preference(k, f) {
  try {
    return localStorage.getItem("home-journal-demo." + k) ?? f;
  } catch {
    return f;
  }
}
function remember(k, v) {
  try {
    localStorage.setItem("home-journal-demo." + k, v);
  } catch {}
}
let en = preference("lang", "en") === "en";
function trText(t) {
  if (!en || typeof t !== "string") return t;
  return dictionary[t.replaceAll("\n", "\\n")] ?? t;
}
const originals = [];
const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
while (walk.nextNode()) {
  const n = walk.currentNode,
    t = n.data.trim().replace(/\s+/g, " ");
  if (Object.hasOwn(dictionary, t)) originals.push(() => (n.data = trText(t)));
}
for (const el of document.querySelectorAll("[placeholder],[aria-label]"))
  for (const attr of ["placeholder", "aria-label"]) {
    const t = el.getAttribute(attr);
    if (t && dictionary[t])
      originals.push(() => el.setAttribute(attr, trText(t)));
  }
function labels() {
  document.documentElement.lang = en ? "en" : "zh-CN";
  originals.forEach((f) => f());
  document.title = trText("看房手记 · 房源总览");
  document.getElementById("language").value = en ? "en" : "zh";
}
labels();
const baseAxes = ["地理位置", "户型", "装修", "设施", "总体成本", "朝向与景观"];
const key = "home-journal-demo.v1";
let axes = baseAxes.map(trText);
const fields = [
  "name",
  "address",
  "price",
  "annualCost",
  "area",
  "beds",
  "baths",
  "cars",
  "rent",
  "pastPrice",
  "oc",
  "notes",
];
const numericFields = [
  "price",
  "annualCost",
  "area",
  "beds",
  "baths",
  "cars",
  "rent",
  "pastPrice",
];
const limits = { name: 100, oc: 180, address: 240, notes: 3000 };
const defaults = axes.map(() => 5);
const paths = {
  logo: '<path d="M2 20.5h20M4 20V8.5l7-4V20m2 0V2.5l7 4V20M7 10v1m0 3v1m9-7v1m0 3v1m0 3v1"/>',
  building:
    '<path d="M2 21h20M3.5 21V9.5l7-4v15.5M12 21V2l8.5 4.5V21M6.5 11.5v1m0 3v1m9-9v1m0 3v1m0 3v1"/>',
  archive: '<path d="M3 4h18v4H3zM5 8v12h14V8m-9 4h4"/>',
  chevron: '<path d="m7 10 5 5 5-5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  back: '<path d="m11 5-7 7 7 7M4 12h16"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  trash: '<path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15m-8 4v7m4-7v7"/>',
  pin: '<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.3"/>',
  edit: '<path d="m4 16 11-11 4 4L8 20l-5 1zM13 7l4 4"/>',
  upload: '<path d="M12 16V3m-5 5 5-5 5 5M4 15v5h16v-5"/>',
  download: '<path d="M12 3v13m-5-5 5 5 5-5M4 17v4h16v-4"/>',
  device:
    '<rect x="2.5" y="4" width="19" height="13" rx="2"/><path d="M8 21h8m-4-4v4"/>',
};
function icon(name) {
  const box = document.createElement("span");
  box.innerHTML =
    '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">' +
    paths[name] +
    "</svg>";
  return box.firstChild;
}
document
  .querySelectorAll("[data-icon]")
  .forEach((el) => el.replaceChildren(icon(el.dataset.icon)));
function elem(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}
function svg(tag, attrs, text) {
  const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  if (text !== undefined) el.textContent = text;
  return el;
}
function radar(scores, name) {
  const chart = svg("svg", {
    viewBox: "0 0 420 286",
    class: "radar",
    role: "img",
    "aria-label":
      name +
      "。" +
      axes.map((a, i) => a + " " + scores[i] + trText(" 分")).join("，"),
  });
  const cx = 210,
    cy = 144,
    radius = 88;
  const point = (i, s) => {
    const angle = (i * Math.PI) / 3 - Math.PI / 2;
    return [
      cx + (Math.cos(angle) * radius * s) / 10,
      cy + (Math.sin(angle) * radius * s) / 10,
    ];
  };
  const polygon = (values) =>
    values.map((v, i) => point(i, v).join(",")).join(" ");
  for (const level of [10, 8, 6, 4, 2]) {
    chart.append(
      svg("polygon", {
        points: polygon(axes.map(() => level)),
        fill: level === 10 ? "#f8faf5" : "none",
        stroke: "#c7d5c7",
        "stroke-width": 1,
      }),
    );
  }
  axes.forEach((_, i) => {
    const [x, y] = point(i, 10);
    chart.append(
      svg("line", { x1: cx, y1: cy, x2: x, y2: y, stroke: "#c7d5c7" }),
    );
  });
  chart.append(
    svg("polygon", {
      points: polygon(scores),
      fill: "#59997e",
      "fill-opacity": 0.3,
      stroke: "#276c57",
      "stroke-width": 2.3,
      "stroke-linejoin": "round",
    }),
  );
  for (const level of [2, 4, 6, 8, 10]) {
    chart.append(
      svg(
        "text",
        {
          x: cx + 5,
          y: point(0, level)[1] + 3,
          "font-size": 8.5,
          fill: "#526a58",
        },
        level,
      ),
    );
  }
  axes.forEach((a, i) => {
    const [x, y] = point(i, scores[i]);
    chart.append(
      svg("circle", {
        cx: x,
        cy: y,
        r: 3.5,
        fill: "#276c57",
        stroke: "#fff",
        "stroke-width": 1.3,
      }),
    );
    const [lx, ly, anchor] = [
      [210, 20, "middle"],
      [303, 88, "start"],
      [303, 187, "start"],
      [210, 253, "middle"],
      [117, 187, "end"],
      [117, 88, "end"],
    ][i];
    chart.append(
      svg(
        "text",
        {
          x: lx,
          y: ly,
          "text-anchor": anchor,
          fill: "#324c3d",
          "font-size": 14,
          "font-weight": 550,
        },
        a,
      ),
    );
    chart.append(
      svg(
        "text",
        {
          x: lx,
          y: ly + 17,
          "text-anchor": anchor,
          fill: "#326b55",
          "font-size": 13,
          "font-weight": 650,
        },
        scores[i],
      ),
    );
  });
  return chart;
}
const formatNumber = new Intl.NumberFormat("en-AU", {
  maximumFractionDigits: 2,
});
const dollars = new Intl.NumberFormat("en-AU", {
  style: "currency",
  currency: "AUD",
  maximumFractionDigits: 0,
});
const costDollars = new Intl.NumberFormat("en-AU", {
  style: "currency",
  currency: "AUD",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});
function notice(msg) {
  $("notice").textContent = msg;
  $("notice").hidden = !msg;
}
let toastTimer;
function toast(msg) {
  clearTimeout(toastTimer);
  $("toast").textContent = msg;
  $("toast").hidden = false;
  toastTimer = setTimeout(() => ($("toast").hidden = true), 3300);
}
function confirmAction(title, body, yes, no = trText("取消"), danger = false) {
  const dlg = $("confirm");
  $("confirm-title").textContent = title;
  $("confirm-body").textContent = body;
  $("confirm-no").textContent = no;
  $("confirm-yes").textContent = yes;
  $("confirm-yes").className = "btn " + (danger ? "danger" : "primary");
  dlg.returnValue = "";
  dlg.showModal();
  $("confirm-no").focus();
  return new Promise((resolve) =>
    dlg.addEventListener("close", () => resolve(dlg.returnValue === "yes"), {
      once: true,
    }),
  );
}
$("confirm-no").onclick = () => $("confirm").close("no");
$("confirm-yes").onclick = () => $("confirm").close("yes");
function numberValid(k, v) {
  if (v === null) return true;
  const el = $(k);
  if (!Number.isFinite(v) || v < Number(el.min) || v > Number(el.max))
    return false;
  if (el.step === "1") return Number.isInteger(v);
  return Math.abs(v * 100 - Math.round(v * 100)) < 0.01;
}
function validate(records) {
  if (!Array.isArray(records)) throw Error(trText("房源列表格式有误。"));
  const ids = new Set();
  return records.map((r) => {
    if (r && r.annualCost === undefined) r = { ...r, annualCost: null };
    const ok =
      r &&
      typeof r.id === "string" &&
      /^[A-Za-z0-9_-]{1,80}$/.test(r.id) &&
      !ids.has(r.id) &&
      Object.keys(limits).every(
        (k) => typeof r[k] === "string" && r[k].length <= limits[k],
      ) &&
      r.name.trim() &&
      numericFields.every((k) => numberValid(k, r[k])) &&
      Array.isArray(r.scores) &&
      r.scores.length === 6 &&
      r.scores.every((n) => Number.isInteger(n) && n >= 0 && n <= 10) &&
      Number.isSafeInteger(r.updated) &&
      r.updated > 0 &&
      r.updated <= 8640000000000000;
    if (!ok) throw Error(trText("有房源记录不完整，或数值超出范围。"));
    ids.add(r.id);
    const row = Object.fromEntries(
      ["id", ...fields, "scores", "updated"].map((k) => [k, r[k]]),
    );
    row.sold = r.sold === true;
    if (
      typeof r.picture === "string" &&
      /^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(r.picture)
    )
      row.picture = r.picture;
    return row;
  });
}

function readRecords() {
  let raw;
  try {
    raw = localStorage.getItem(key);
  } catch {
    throw Error("浏览器限制了本地存储。请使用普通浏览窗口打开文件。");
  }
  if (raw === null) return [];
  try {
    return validate(JSON.parse(raw));
  } catch {
    throw Error("已保存的数据无法读取。请先导出原始备份，保留现有记录。");
  }
}
async function changeRecords(mutate) {
  const save = async () => {
    const current = readRecords();
    const next = mutate(current);
    if (!next) return false;
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      throw Error(
        en
          ? "Save failed. Check browser storage and permissions."
          : "保存失败。请检查浏览器存储空间与权限，当前输入仍保留。",
      );
    }

    return true;
  };
  return navigator.locks ? navigator.locks.request(key, save) : save();
}
function card(record) {
  const el = elem("article", "card"),
    head = elem("div", "card-head"),
    top = elem("div", "card-top");
  const score = elem("div", "score");
  score.append(
    elem("strong", "", mean(record.scores)),
    elem("small", "", trText("六项均分")),
  );
  top.append(elem("h2", "card-title", record.name), score);
  head.append(top);
  if (record.address) {
    const ad = elem("p", "addr");
    ad.append(icon("pin"), elem("span", "", record.address));
    head.append(ad);
  }
  const facts = [];
  for (const [k, label] of [
    ["beds", trText("室")],
    ["baths", trText("卫")],
    ["cars", trText("车位")],
  ]) {
    if (record[k] !== null) facts.push(record[k] + " " + label);
  }
  if (record.area !== null)
    facts.push(formatNumber.format(record.area) + " m²");
  if (facts.length) head.append(elem("p", "fact-line", facts.join(" · ")));
  const chart = elem("div", "card-chart");
  chart.append(radar(record.scores, record.name));
  if (record.sold) {
    el.classList.add("sold");
    const stamp = elem("span", "stamp", en ? "SOLD" : "已售 ");
    if (!en) stamp.append(elem("small", "", "SOLD"));
    chart.append(stamp);
  }
  el.append(head, chart);
  const note = typeof record.notes === "string" ? record.notes.trim() : "";
  if (note) {
    const section = elem("section", "viewing-note");
    section.append(
      elem("h3", "", en ? "Inspection notes" : "看房备注"),
      elem("p", "", note),
    );
    el.append(section);
  }
  if (record.price !== null) {
    const row = elem("div", "money"),
      total = elem("div", "", trText("房价（AUD）"));
    total.append(elem("strong", "", dollars.format(record.price)));
    row.append(total);
    const cost = totalCost(record);
    const part = elem("div", "", trText("20 年总体成本（AUD）"));
    part.append(
      elem(
        "strong",
        "",
        cost === null ? trText("待补年度成本") : costDollars.format(cost),
      ),
    );
    row.append(part);
    el.append(row);
  }
  const foot = elem("div", "card-foot"),
    edit = elem("button", "link", trText("编辑房源"));
  edit.type = "button";
  edit.prepend(icon("edit"));
  edit.setAttribute("aria-label", trText("编辑 ") + record.name);
  edit.onclick = () => {
    try {
      const fresh = readRecords().find((r) => r.id === record.id);
      if (!fresh) {
        renderBoard();
        toast(trText("这套房源已被移除。"));
        return;
      }
      openEditor(fresh);
    } catch (e) {
      notice(e.message);
    }
  };
  foot.append(
    elem(
      "span",
      "",
      trText("更新于 ") +
        new Date(record.updated).toLocaleDateString(en ? "en-AU" : "zh-CN"),
    ),
    edit,
  );
  el.append(foot);
  return el;
}
function renderBoard() {
  try {
    const all = readRecords(),
      records = all.filter((r) => $("showSold").checked || !r.sold);
    $("soldEmpty").hidden = !all.length || !!records.length;
    const sort = $("sort").value;
    records.sort((a, b) => {
      if (sort === "score") {
        return (
          score(b) - score(a) ||
          (totalCost(a) ?? Infinity) - (totalCost(b) ?? Infinity) ||
          a.name.localeCompare(b.name)
        );
      }
      if (sort === "cost") {
        const delta = (totalCost(a) ?? Infinity) - (totalCost(b) ?? Infinity);
        if (delta) return delta;
      }
      return b.updated - a.updated || a.id.localeCompare(b.id);
    });
    $("board").replaceChildren(...records.map(card));
    $("count").textContent =
      records.length + (en && records.length === 1 ? " home" : trText(" 套"));
    $("empty").hidden = !!all.length;
    $("sort").hidden = records.length < 2;
    renderRank(records);
    notice("");
  } catch (e) {
    notice(e.message);
    $("count").textContent = trText("读取失败");
    $("empty").hidden = true;
  }
}
$("sample").append(radar([8, 7, 6, 8, 5, 9], trText("示例评分")));
let editing = false,
  original = null,
  baseline = "",
  busy = false;
axes.forEach((a, i) => {
  const wrap = elem("div"),
    label = elem("label", "slider-label", a),
    out = elem("output", "", "5"),
    range = elem("input");
  range.type = "range";
  range.id = "s" + i;
  range.min = "0";
  range.max = "10";
  range.step = "1";
  range.value = 5;
  label.htmlFor = range.id;
  out.id = "v" + i;
  out.setAttribute("for", range.id);
  out.setAttribute("aria-hidden", "true");
  label.append(out);
  wrap.append(label, range);
  if (i === 4) {
    const estimate = elem("output", "value-estimate");
    estimate.id = "value-estimate";
    estimate.setAttribute("for", "price annualCost");
    estimate.hidden = true;
    range.setAttribute("aria-describedby", estimate.id);
    wrap.append(estimate);
  }
  $("sliders").append(wrap);
});
function draft() {
  const data = { sold: $("sold").checked };
  for (const k of fields) {
    const el = $(k);
    data[k] = numericFields.includes(k)
      ? el.value === ""
        ? null
        : el.valueAsNumber
      : el.value;
  }
  data.scores = axes.map((_, i) => Number($("s" + i).value));
  return data;
}
function updateChart() {
  const scores = axes.map((_, i) => Number($("s" + i).value));
  scores.forEach((v, i) => {
    $("v" + i).value = v;
    $("s" + i).style.setProperty("--pos", 10 * v + "%");
  });
  $("average").textContent = mean(scores);
  $("preview").replaceChildren(radar(scores, trText("实时评分")));
}
function updatePricing() {
  const data = draft();
  const cost = totalCost(data);
  const amount =
    cost === null
      ? trText("待填写房价和年度持有成本")
      : costDollars.format(cost);
  $("totalCost").value = amount;
  const estimate = $("value-estimate");
  estimate.hidden = cost === null;
  estimate.value = cost === null ? "" : trText("20 年总体成本 ") + amount;
}
function openEditor(record = null) {
  editing = true;
  original = record;
  $("form").reset();
  $("name").setCustomValidity("");
  fields.forEach((k) => {
    $(k).value = record?.[k] ?? "";
  });
  axes.forEach((_, i) => {
    $("s" + i).value = (record?.scores ?? defaults)[i];
  });
  $("sold").checked = record?.sold === true;
  baseline = JSON.stringify(draft());
  $("overview").hidden = true;
  $("editor").hidden = false;
  $("add").hidden = true;
  $("remove").hidden = !record;
  $("backup").open = false;
  $("editor-title").textContent = record
    ? trText("编辑房源")
    : trText("添加房源");
  document.title = $("editor-title").textContent + trText(" · 看房手记");
  updateChart();
  updatePricing();
  window.scrollTo(0, 0);
  $("name").focus({ preventScroll: true });
}
function showBoard() {
  editing = false;
  original = null;
  $("overview").hidden = false;
  $("editor").hidden = true;
  $("add").hidden = false;
  document.title = trText("看房手记 · 房源总览");
  renderBoard();
  window.scrollTo(0, 0);
}
function dirty() {
  return editing && JSON.stringify(draft()) !== baseline;
}
async function leave() {
  if (busy || $("confirm").open) return;
  if (
    dirty() &&
    !(await confirmAction(
      trText("放弃未保存的修改？"),
      trText("本次修改还没有保存。"),
      trText("放弃修改"),
      trText("继续编辑"),
      true,
    ))
  )
    return;
  showBoard();
}
$("form").addEventListener("input", (e) => {
  if (e.target.type === "range") updateChart();
  if (["price", "annualCost"].includes(e.target.id)) updatePricing();
  if (e.target.id === "name") $("name").setCustomValidity("");
});
function nextTime(prev = 0) {
  return Math.max(Date.now(), prev + 1);
}
function newId() {
  return Array.from(crypto.getRandomValues(new Uint32Array(4)), (n) =>
    n.toString(16).padStart(8, "0"),
  ).join("");
}
function assertFresh(current) {
  const r = current.find((r) => r.id === original.id);
  if (!r || JSON.stringify(r) !== JSON.stringify(original))
    throw Error(
      trText(
        "这套房源已在另一个窗口更改。请保留需要的输入，再返回总览重新打开。",
      ),
    );
}
$("form").onsubmit = async (e) => {
  e.preventDefault();
  if (busy) return;
  const data = draft();
  data.name = data.name.trim();
  data.address = data.address.trim();
  data.notes = data.notes.trim();
  if (!data.name) {
    $("name").setCustomValidity(trText("请填写房源名称。"));
    $("name").reportValidity();
    return;
  }
  busy = true;
  $("save").disabled = true;
  try {
    await changeRecords((current) => {
      if (original) assertFresh(current);
      const entry = {
        ...(original?.picture ? { picture: original.picture } : {}),
        id: original?.id ?? newId(),
        ...data,
        updated: nextTime(original?.updated),
      };
      return [...current.filter((r) => r.id !== entry.id), entry];
    });
    showBoard();
    toast(trText("房源已保存"));
  } catch (e) {
    notice(e.message);
    $("notice").scrollIntoView({ block: "center" });
  } finally {
    busy = false;
    $("save").disabled = false;
  }
};
$("remove").onclick = async () => {
  if (!original || busy) return;
  if (
    !(await confirmAction(
      trText("删除这套房源？"),
      "“" + original.name + trText("”的基本信息、备注和评分将一并删除。"),
      trText("删除房源"),
      trText("保留房源"),
      true,
    ))
  )
    return;
  try {
    await changeRecords((current) => {
      assertFresh(current);
      return current.filter((r) => r.id !== original.id);
    });
    showBoard();
    toast(trText("房源已删除"));
  } catch (e) {
    notice(e.message);
    $("notice").scrollIntoView({ block: "center" });
  }
};
$("first").onclick = $("add").onclick = () => openEditor();
$("home").onclick = $("back").onclick = $("cancel").onclick = leave;
$("sort").onchange = renderBoard;
window.addEventListener("storage", (e) => {
  if (!editing && (e.key === key || e.key === null)) renderBoard();
});
window.addEventListener("beforeunload", (e) => {
  if (dirty()) {
    e.preventDefault();
    e.returnValue = "";
  }
});
document.addEventListener("click", (e) => {
  if (!$("backup").contains(e.target)) $("backup").open = false;
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") $("backup").open = false;
});
$("export").onclick = () => {
  $("backup").open = false;
  try {
    const raw = localStorage.getItem(key);
    let content, fileName;
    try {
      const records = readRecords();
      content = payload(records);
      fileName =
        trText("看房手记-") + new Date().toLocaleDateString("sv-SE") + ".json";
    } catch (e) {
      if (raw === null) throw e;
      content = raw;
      fileName = trText("看房手记-原始数据.json");
    }
    const url = URL.createObjectURL(
      new Blob([content], { type: "application/json" }),
    );
    const a = elem("a");
    a.href = url;
    a.download = fileName;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  } catch {
    notice(trText("无法读取浏览器中的数据，备份未导出。"));
  }
};
$("import").onclick = () => {
  $("backup").open = false;
  $("file").click();
};
$("file").onchange = async () => {
  const file = $("file").files[0];
  $("file").value = "";
  if (!file) return;
  try {
    let data;
    try {
      data = JSON.parse(await file.text());
    } catch {
      throw Error(trText("这个文件无法解析为 JSON 备份。"));
    }
    if (data?.app !== "home-journal" || data.version !== 1)
      throw Error(trText("请选择由「看房手记」导出的房源备份。"));
    const incoming = validate(data.records);
    const existing = readRecords();
    const present = new Map(existing.map((r) => [r.id, r]));
    incoming.forEach((r, i) => {
      if (data.records[i].sold === undefined)
        r.sold = present.get(r.id)?.sold === true;
    });
    const add = incoming.filter((r) => !present.has(r.id)).length;
    const update = incoming.filter(
      (r) => present.has(r.id) && r.updated > present.get(r.id).updated,
    ).length;
    if (!add && !update) {
      toast(trText("备份中没有新增或更新的房源"));
      return;
    }
    const message =
      trText("预计新增 ") +
      add +
      trText(" 套，更新 ") +
      update +
      trText(" 套。相同房源保留较新的版本。") +
      (dirty() ? trText("\n导入后将退出编辑，当前未保存的修改会丢失。") : "");
    if (
      !(await confirmAction(
        trText("导入房源备份？"),
        message,
        trText("确认导入"),
      ))
    )
      return;
    await changeRecords((current) => {
      const merged = new Map(current.map((r) => [r.id, r]));
      for (const r of incoming) {
        const prev = merged.get(r.id);
        if (!prev || r.updated > prev.updated) merged.set(r.id, r);
      }
      return Array.from(merged.values());
    });
    showBoard();
    toast(trText("备份已导入"));
  } catch (e) {
    notice(e.message);
    $("notice").scrollIntoView({ block: "center" });
  }
};
let activeView = "cards";
const money = (n) => (n == null ? "—" : dollars.format(n));
function calc(r) {
  const { unit, grossYield, retention } = metrics(r);
  return {
    unit,
    yield: grossYield === null ? "—" : (100 * grossYield).toFixed(2) + "%",
    weekly: r.rent > 0 ? dollars.format(r.rent) + trText("/周") : "",
    retain: retention === null ? null : (100 * retention).toFixed(1) + "%",
  };
}
function makeTable(rs, live) {
  const t = elem("table", "rankTable"),
    h = t.createTHead().insertRow(),
    body = t.createTBody();
  for (const title of [
    trText("均分 ↓"),
    trText("房源 / 室·卫·车"),
    trText("手记价 / 面积"),
    trText("每平米单价"),
    trText("年度 / 20 年总价"),
    trText("十年保值率¹"),
    trText("当前租售比²"),
    trText("OC 财务状况"),
    trText("户型图"),
  ])
    h.append(elem("th", "", title));
  for (const r of ranked(rs)) {
    const tr = body.insertRow(),
      c = calc(r);
    function cell(a, b) {
      let td = tr.insertCell();
      td.dataset.title = h.children[td.cellIndex].textContent;
      td.append(typeof a === "string" ? elem("b", "", a) : a);
      if (b) td.append(elem("small", "", b));
      return td;
    }
    const s = cell(mean(r.scores));
    s.className = "num";
    s.title = axes.map((l, i) => l + " " + r.scores[i]).join(" · ");
    const nm = elem(live ? "button" : "b", "rname", r.name);
    if (live) nm.onclick = () => openEditor(r);
    const title = cell(
      nm,
      [r.beds, r.baths, r.cars].map((n) => n ?? "?").join(" · ") +
        "   " +
        r.address,
    );
    if (r.sold) title.append(elem("span", "soldTag", trText("已售")));
    cell(money(r.price), r.area ? r.area + " ㎡" : trText("面积待填"));
    cell(money(c.unit), c.unit ? "AUD / m²" : "");
    cell(money(r.annualCost), money(totalCost(r)));
    cell(c.retain || "—", r.pastPrice ? money(r.pastPrice) : "");
    cell(c.yield, c.weekly);
    cell(r.oc || "—");
    const plan = cell("");
    if (live) {
      const add = elem("button", "rname", trText("＋本地图"));
      add.onclick = () => attachPlan(r);
      plan.append(add);
    }
    if (r.picture) {
      const im = elem("img");
      im.src = r.picture;
      im.alt = r.name + trText(" 户型图");
      plan.prepend(im);
      if (live) {
        im.onclick = () => {
          $("big").src = r.picture;
          $("pic").showModal();
        };
        const del = elem("button", "rname", trText("移除"));
        del.onclick = () => updatePic(r, null);
        plan.append(del);
      }
    }
  }
  return t;
}
async function updatePic(r, picture) {
  try {
    await changeRecords((rs) => {
      if (rs.find((i) => i.id === r.id)?.updated !== r.updated)
        throw Error(trText("房源已变化，请刷新。"));
      return rs.map((i) =>
        i.id === r.id ? { ...i, picture, updated: nextTime(i.updated) } : i,
      );
    });
    renderBoard();
  } catch (e) {
    notice(e.message);
  }
}
function attachPlan(r) {
  const f = elem("input");
  f.type = "file";
  f.accept = "image/png,image/jpeg,image/webp";
  f.onchange = async () => {
    if (!f.files[0]) return;
    try {
      const im = await createImageBitmap(f.files[0]),
        q = Math.min(1, 1500 / Math.max(im.width, im.height));
      const cv = elem("canvas");
      cv.width = im.width * q;
      cv.height = im.height * q;
      const ctx = cv.getContext("2d");
      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.drawImage(im, 0, 0, cv.width, cv.height);
      im.close();
      await updatePic(r, cv.toDataURL("image/webp", 0.82));
    } catch {
      notice(trText("无法读取图片，请选择 JPG、PNG 或 WebP。"));
    }
  };
  f.click();
}
function renderRank(rs) {
  $("rank").replaceChildren(makeTable(rs, true));
  $("rank").hidden = activeView !== "rank" || !rs.length;
  $("board").hidden = activeView === "rank";
  $("sort").hidden = activeView === "rank" || rs.length < 2;
  $("notesRank").hidden = activeView !== "rank" || !rs.length;
  $("toRank").classList.toggle("primary", activeView === "rank");
  $("toCards").classList.toggle("primary", activeView !== "rank");
  localLabels();
}
$("toRank").onclick = () => {
  activeView = "rank";
  renderBoard();
};
$("toCards").onclick = () => {
  activeView = "cards";
  renderBoard();
};
function snapshot(rs) {
  const doc = document.implementation.createHTMLDocument(
    trText("房源评分总表"),
  );
  const charset = doc.createElement("meta");
  charset.charset = "utf-8";
  charset.setAttribute("charset", "utf-8");
  doc.head.prepend(charset);
  doc.head.append(
    elem(
      "style",
      "",
      Array.from(document.styleSheets[0].cssRules, (r) => r.cssText).join(" "),
    ),
  );
  const box = elem("div", "rankBox");
  box.append(makeTable(rs, false));
  doc.body.style.padding = "20px";
  doc.body.append(
    elem("h2", "", trText("看房手记 · ") + rs.length + trText(" 套房源")),
    elem("p", "", new Date().toLocaleString(en ? "en-AU" : "zh-CN")),
    box,
    $("notesRank").cloneNode(true),
  );
  doc.querySelector("#notesRank").hidden = false;
  return "<!doctype html>" + doc.documentElement.outerHTML;
}
function payload(records) {
  return JSON.stringify({ app: "home-journal", version: 1, records }, null, 2);
}
$("tableDownload").onclick = () => {
  let a = elem("a");
  a.href = URL.createObjectURL(
    new Blob(
      [snapshot(readRecords().filter((r) => $("showSold").checked || !r.sold))],
      { type: "text/html" },
    ),
  );
  a.download = trText("房源评分总表.html");
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
};

$("sort").value = "score";
$("showSold").checked = preference("sold", "yes") === "yes";
$("showSold").onchange = () => {
  remember("sold", $("showSold").checked ? "yes" : "no");
  renderBoard();
};
$("language").onchange = () => {
  en = $("language").value === "en";
  remember("lang", en ? "en" : "zh");
  labels();
  axes = baseAxes.map(trText);
  document
    .querySelectorAll(".slider-label")
    .forEach((label, i) => (label.firstChild.data = axes[i]));
  $("sample").replaceChildren(radar([8, 7, 6, 8, 5, 9], trText("示例评分")));
  $("name").setCustomValidity("");
  if (editing) {
    $("editor-title").textContent = trText(original ? "编辑房源" : "添加房源");
    document.title = $("editor-title").textContent + trText(" · 看房手记");
    updatePricing();
    updateChart();
  } else {
    renderBoard();
  }
  localLabels();
};
function localLabels() {
  $("disk").textContent = en
    ? "Fictional examples · Changes stay in this browser"
    : "模拟数据 · 修改仅保存在当前浏览器";
}
try {
  if (localStorage.getItem(key) === null)
    localStorage.setItem(key, JSON.stringify(validate(seed)));
  renderBoard();
} catch (e) {
  notice(e.message);
}

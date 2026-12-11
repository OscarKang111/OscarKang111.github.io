/* Interactive figures for the thesis page. All numbers come from the thesis tables. */
(() => {
const NS = "http://www.w3.org/2000/svg";
const L = () => (window.site && window.site.lang) || "en";
const t = (en, zh) => (L() === "zh" ? zh : en);
const el = (tag, attrs = {}, parent) => {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.append(e);
  return e;
};

/* Table 3.1: capacity fade (%) at each reference test */
const CYC = [0, 150, 250, 350, 400];
const CELLS = [
  { id: 1, T: 0, rate: "1C2D", c: "#74c0fc", f: [0, 1.90, 2.19, 2.4, 2.78] },
  { id: 2, T: 0, rate: "2C2D", c: "#339af0", f: [0, 1.53, 1.68, 2.01, 2.12] },
  { id: 3, T: 0, rate: "2C4D", c: "#1c5fbf", f: [0, 1.52, 1.95, 2.44, 2.51] },
  { id: 4, T: 25, rate: "1C2D", c: "#8ce99a", f: [0, 0.69, 1.01, 1.47, 1.83] },
  { id: 5, T: 25, rate: "2C2D", c: "#40c057", f: [0, 0.40, 1.03, 1.59, 1.88] },
  { id: 6, T: 25, rate: "2C4D", c: "#2b8a3e", f: [0, 1.28, 1.47, 1.77, 1.99] },
  { id: 7, T: 45, rate: "1C2D", c: "#ffa8a8", f: [0, 1.15, 2.34, 4.43, 13.13] },
  { id: 8, T: 45, rate: "2C2D", c: "#fa5252", f: [0, 1.01, 2.08, 7.41, 18.31] },
  { id: 9, T: 45, rate: "2C4D", c: "#c92a2a", f: [0, 1.34, 2.13, 3.22, 9.58] },
];
const fadeAt = (cell, n) => {
  for (let i = 1; i < CYC.length; i++) if (n <= CYC[i]) {
    const k = (n - CYC[i - 1]) / (CYC[i] - CYC[i - 1]);
    return cell.f[i - 1] + k * (cell.f[i] - cell.f[i - 1]);
  }
  return cell.f[CYC.length - 1];
};
const shown = new Set(CELLS.map(c => c.id));
let cycle = 400;

const grid = document.getElementById("cellgrid");
const chart = document.getElementById("fade-chart");
const slider = document.getElementById("cyc"), out = document.getElementById("cyc-out");
if (grid && chart) {
  const W = 640, H = 300, P = { l: 46, r: 64, t: 12, b: 34 }, YMAX = 20;
  const X = n => P.l + (n / 400) * (W - P.l - P.r);
  const Y = v => P.t + (1 - v / YMAX) * (H - P.t - P.b);

  function drawGrid() {
    grid.innerHTML = '<span></span>' + ["1C2D", "2C2D", "2C4D"].map(r => `<span class="h">${r}</span>`).join("");
    [0, 25, 45].forEach(T => {
      grid.insertAdjacentHTML("beforeend", `<span class="h">${T} ℃</span>`);
      CELLS.filter(c => c.T === T).forEach(c => {
        const b = document.createElement("button");
        b.type = "button"; b.className = "cellbtn"; b.dataset.id = c.id; b.style.setProperty("--c", c.c);
        b.innerHTML = `<span class="bat"><span class="lvl"></span></span><b>#${c.id}</b><small></small>`;
        b.addEventListener("click", () => { shown.has(c.id) ? shown.delete(c.id) : shown.add(c.id); render(); });
        b.addEventListener("pointerenter", () => hl(c.id)); b.addEventListener("pointerleave", () => hl(null));
        grid.append(b);
      });
    });
  }
  function hl(id) {
    chart.querySelectorAll("[data-id]").forEach(e => e.classList.toggle("dim", id != null && +e.dataset.id !== id));
  }
  function render() {
    chart.innerHTML = "";
    for (let v = 0; v <= YMAX; v += 5) {
      el("line", { class: "grid", x1: P.l, x2: W - P.r, y1: Y(v), y2: Y(v) }, chart);
      el("text", { x: P.l - 8, y: Y(v) + 4, "text-anchor": "end" }, chart).textContent = v + "%";
    }
    CYC.forEach(n => { el("text", { x: X(n), y: H - 12, "text-anchor": "middle" }, chart).textContent = n; });
    el("text", { x: W - P.r + 22, y: H - 12, "text-anchor": "start" }, chart).textContent = t("cycles", "次循环");
    el("text", { x: P.l, y: P.t - 2 }, chart).textContent = t("capacity fade", "容量衰退率");
    el("line", { class: "axis", x1: P.l, x2: W - P.r, y1: Y(0), y2: Y(0) }, chart);
    el("line", { class: "now", x1: X(cycle), x2: X(cycle), y1: P.t, y2: Y(0) }, chart);
    CELLS.filter(c => shown.has(c.id)).forEach(c => {
      const pts = CYC.filter(n => n <= cycle).map(n => [n, fadeAt(c, n)]);
      if (cycle > pts[pts.length - 1][0]) pts.push([cycle, fadeAt(c, cycle)]);
      el("path", { class: "ln", "data-id": c.id, stroke: c.c, d: pts.map((p, i) => (i ? "L" : "M") + X(p[0]) + " " + Y(p[1])).join("") }, chart);
      CYC.filter(n => n <= cycle).forEach(n => {
        const d = el("circle", { class: "dot", "data-id": c.id, cx: X(n), cy: Y(fadeAt(c, n)), r: 3.6, fill: c.c, stroke: "var(--line)", "stroke-width": 1 }, chart);
        el("title", {}, d).textContent = `#${c.id} ${c.T} ℃ ${c.rate} · ${n} ${t("cycles", "次")} · ${fadeAt(c, n).toFixed(2)}%`;
      });
      const v = fadeAt(c, cycle);
      if (v > 4 || c.T === 45) el("text", { "data-id": c.id, x: X(cycle) + 6, y: Y(v) + 4, style: "font-weight:700;fill:" + c.c }, chart).textContent = `#${c.id} ${v.toFixed(1)}%`;
    });
    grid.querySelectorAll(".cellbtn").forEach(b => {
      const c = CELLS[b.dataset.id - 1], v = fadeAt(c, cycle);
      b.setAttribute("aria-pressed", shown.has(c.id));
      b.querySelector(".lvl").style.height = (100 - v * 2.5) + "%";
      b.querySelector("small").textContent = "SOH " + (100 - v).toFixed(1) + "%";
      b.setAttribute("aria-label", `#${c.id} ${c.T} ℃ ${c.rate}, ${(100 - v).toFixed(1)}%`);
    });
    out.textContent = cycle + " " + t("cycles", "次循环");
  }
  slider.addEventListener("input", () => { cycle = +slider.value; render(); });
  let timer;
  document.getElementById("lab-play").addEventListener("click", () => {
    clearInterval(timer); cycle = 0; slider.value = 0; render();
    timer = setInterval(() => { cycle = Math.min(400, cycle + 5); slider.value = cycle; render(); if (cycle >= 400) clearInterval(timer); }, 40);
  });
  document.getElementById("lab-all").addEventListener("click", () => { CELLS.forEach(c => shown.add(c.id)); render(); });
  document.getElementById("lab-45").addEventListener("click", () => { shown.clear(); [7, 8, 9].forEach(i => shown.add(i)); render(); });
  drawGrid(); render();
  addEventListener("langchange", render);
}

/* Fig 3.1: initial capacity of the 18 candidate cells (mAh); the nine lowest were kept */
const CAP = [11986.25, 12002.5, 12014.2, 12026.63, 12035.67, 12042.2, 12059, 12061.99, 12085, 12093.09, 12105.11, 12120.39, 12132.026, 12137, 12142.46, 12215, 12331, 12362];
const bars = document.getElementById("bars");
if (bars) CAP.forEach((v, i) => {
  const b = document.createElement("div");
  b.className = "b" + (i < 9 ? " pick" : "");
  b.style.height = ((v - 11900) / (12400 - 11900)) * 100 + "%";
  b.dataset.tip = Math.round(v).toLocaleString() + " mAh";
  bars.append(b);
});

/* Flip cards */
document.querySelectorAll(".flip").forEach(f => {
  const go = () => f.classList.toggle("on");
  f.addEventListener("click", go);
  f.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
});

/* Voltage window */
const volt = document.getElementById("volt"), vread = document.getElementById("vread"), knob = document.getElementById("vknob"), vout = document.getElementById("volt-out");
function vRender() {
  const v = +volt.value, frac = (v - 2.75) / (4.2 - 2.75);
  knob.style.left = frac * 100 + "%";
  vout.textContent = v.toFixed(2) + " V";
  let html;
  if (v < 3.3) html = `<b>${t("Below E<sub>L</sub> = 3.3 V: diffusion takes over", "低于 E<sub>L</sub> = 3.3 V：扩散阻力主导")}</b>${t("Solid-state diffusion resistance rises steeply. Impedance is hard to fit with a simple model, and this is where surface temperature suddenly jumps at the end of a discharge.", "固相扩散电阻急剧上升，简化模型很难拟合；放电末段的温度跳升也发生在这里。")}`;
  else if (v < 3.7) html = `<b>${t("3.3–3.7 V: the best observation window", "3.3–3.7 V：最佳特征观测窗口")}</b>${t("Diffusion is still small, but differences between aging conditions are amplified. Cells cycled under harsher conditions show clearly higher R1 here.", "扩散影响仍很小，但不同老化工况之间的差异被放大，越“伤”电池的工况 R1 越高，曲线明显分层。")}`;
  else html = `<b>${t("Above 3.7 V: aging differences are masked", "高于 3.7 V：老化差异被掩盖")}</b>${t("R1 curves of cells aged in different ways nearly overlap. My EIS tests sat at 3.65–3.75 V, after releasing 6 Ah, to keep diffusion out of the fit.", "不同老化工况的 R1 曲线几乎重合。我的 EIS 测试点在放出 6 Ah 后的 3.65–3.75 V，用来避开扩散阻抗对拟合的干扰。")}`;
  vread.innerHTML = html;
}
if (volt) { volt.addEventListener("input", vRender); vRender(); addEventListener("langchange", vRender); }

/* Equivalent circuit */
const ECM = {
  r0: ["R0 · ohmic resistance", "R0 · 欧姆电阻", "Mostly the solid and liquid electrolyte, plus active material and current collectors. The high-frequency intercept of the EIS plot.", "主要是固液电解质的电阻，以及活性材料和集流体的电阻，对应阻抗谱的高频截距。"],
  r1: ["R1 · interface resistance", "R1 · 界面综合电阻", "Li ions crossing the SEI/CEI film plus charge transfer. Above E<sub>L</sub> both share one mid-frequency arc, so they are tracked together.", "锂离子穿过 SEI/CEI 膜的膜电阻加电荷转移电阻。电压高于 E<sub>L</sub> 时两者在中频合成一个圆弧，所以合并追踪。"],
  cpe: ["CPE1 · constant phase element", "CPE1 · 常相位元件", "Replaces an ideal capacitor because rough, porous electrodes flatten the semicircle.", "电极表面粗糙多孔，阻抗谱的半圆被“压扁”，用它代替理想电容。"],
  r2: ["R2 · solid-phase diffusion", "R2 · 固相扩散阻力", "Diffusion inside active particles. Kept small by testing above E<sub>L</sub>.", "活性颗粒内部的固相扩散阻力。测试点放在 E<sub>L</sub> 以上，让它尽量小。"],
};
const ecm = document.getElementById("ecm"), er = document.getElementById("ecm-read");
let ecmKey = "r1";
function ecmRender() {
  const d = ECM[ecmKey];
  er.innerHTML = `<b>${t(d[0], d[1])}</b>${t(d[2], d[3])}`;
  ecm.querySelectorAll(".part").forEach(p => p.classList.toggle("on", p.dataset.k === ecmKey));
}
if (ecm) {
  ecm.querySelectorAll(".part").forEach(p => p.addEventListener("click", () => { ecmKey = p.dataset.k; ecmRender(); }));
  ecmRender(); addEventListener("langchange", ecmRender);
}

/* Table 4.1: cell #8 — fade %, plateau-end voltage, ΔTpt, R* */
const T41 = [[0, 3.2579, 0.40, 2.2778], [1.01, 3.2936, 0.30, 2.0452], [2.08, 3.3237, 0.35, 2.0357], [7.41, 3.2899, 0.50, 2.3229], [18.31, 3.2914, 0.70, 2.8604]];
const vc = document.getElementById("v-chart"), vr = document.getElementById("v-read");
let vSel = null;
function vChart() {
  const W = 640, H = 260, P = { l: 52, r: 52, t: 14, b: 34 };
  const X = f => P.l + (f / 20) * (W - P.l - P.r);
  const YR = r => P.t + (1 - (r - 1.9) / (3.0 - 1.9)) * (H - P.t - P.b);
  const YT = d => P.t + (1 - (d - 0.2) / (0.8 - 0.2)) * (H - P.t - P.b);
  vc.innerHTML = "";
  [2.0, 2.2, 2.4, 2.6, 2.8, 3.0].forEach(r => { el("line", { class: "grid", x1: P.l, x2: W - P.r, y1: YR(r), y2: YR(r) }, vc); el("text", { x: P.l - 8, y: YR(r) + 4, "text-anchor": "end", style: "fill:#7048e8" }, vc).textContent = r.toFixed(1); });
  [0.2, 0.4, 0.6, 0.8].forEach(d => { el("text", { x: W - P.r + 8, y: YT(d) + 4, style: "fill:#f08c00" }, vc).textContent = d.toFixed(1); });
  [0, 5, 10, 15, 20].forEach(f => { el("text", { x: X(f), y: H - 12, "text-anchor": "middle" }, vc).textContent = f + "%"; });
  el("text", { x: (P.l + W - P.r) / 2, y: H, "text-anchor": "middle" }, vc).textContent = t("capacity fade of #8", "#8 电池容量衰退率");
  const line = (Y, k, c) => el("path", { class: "ln", stroke: c, d: T41.map((r, i) => (i ? "L" : "M") + X(r[0]) + " " + Y(r[k])).join("") }, vc);
  line(YR, 3, "#7048e8"); line(YT, 2, "#f08c00");
  T41.forEach((r, i) => {
    [[YR(r[3]), "#7048e8"], [YT(r[2]), "#f08c00"]].forEach(([y, c]) => {
      const d = el("circle", { cx: X(r[0]), cy: y, r: vSel === i ? 7 : 5, fill: c, stroke: "var(--line)", "stroke-width": 1.5, style: "cursor:pointer" }, vc);
      const pick = () => { vSel = i; vChart(); };
      d.addEventListener("pointerenter", pick); d.addEventListener("click", pick);
    });
  });
  if (vSel != null) {
    const r = T41[vSel];
    vr.innerHTML = `<b>${t("Fade", "衰退率")} ${r[0]}%</b>R* = ${r[3]} mΩ · ΔT<sub>pt</sub> = ${r[2]} ℃ · ${t("plateau ends at", "平台结束电压")} ${r[1]} V` +
      (vSel === 2 ? `<br>${t("Both curves are near their minimum here.", "两条曲线都在这附近到达最低点。")}` : "") +
      (vSel === 4 ? `<br>${t("From new to here R* rose 25.57%, yet the plateau temperature rose only 1.18%.", "从新电池到这里 R* 增加了 25.57%，平台温度只增加 1.18%。")}` : "");
  }
}
if (vc) { vChart(); addEventListener("langchange", vChart); }
})();

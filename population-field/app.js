"use strict";
const TXT = {
  pt: {
    title: "Campos de redistribuição da população",
    intro: "Uma execução de neuroevolução (SimpleGA) vista de fora: todas as gerações num único mapa 2D e, ao lado, para onde a população se desloca em cada região.",
    task: "Tarefa", seed: "Seed", level: "Mutação", color: "Cor dos pontos", shade: "Fundo do campo",
    win: "Janela de tempo", mk: "Marcadores", flow: "linhas de fluxo",
    wins: { all: "execução inteira", early: "início (transições 1 a 27)", middle: "meio (28 a 53)", late: "fim (54 a 79)" },
    mks: { hex: "hexágonos (sem sobreposição)", orig: "posições originais" },
    levels: { low: "baixa (σ = 0,003)", reference: "referência (σ = 0,1)", high: "alta (σ = 1,0)" },
    colors: { gen: "geração", fit: "fitness (30% melhores em verde)" },
    shades: { occ: "ocupação", disp: "desencontro das setas" },
    gen: g => `geração ${g}`,
    capMap: "Mapa conjunto: um único UMAP com todas as gerações; cada indivíduo tem seu hexágono (só a exibição muda, o cálculo usa as posições originais). Linhas cinza: fluxo suavizado, só ilustração.",
    capField: "Campo analítico por célula (posições originais). Seta escura: vetor estável sob reamostragem; seta clara: elegível (10 deslocamentos, 5 transições) mas não estável; sem seta: pouca evidência.",
    capCurve: "Fitness (negativo da entropia cruzada): melhor e média da população.",
    sum: { mean_displacement: "deslocamento médio por par", spread: "espalhamento (raio RMS)", occupied: "fração do mapa ocupada",
           supported_cells: "células com algum dado", eligible_cells: "células elegíveis", stable_cells: "células estáveis" },
    hRead: "Como ler",
    read: [
      "As setas mostram para onde cada região da população se moveu, em média, entre gerações. É um mapa de vento, não o caminho de cada rede.",
      "O campo não diz quem é pai de quem: o pareamento entre gerações é por transporte ótimo no mapa 2D e não recupera a linhagem.",
      "O resultado depende da projeção UMAP e do custo usados; é um resumo retrospectivo, calculado depois da execução inteira.",
      "'Desencontro das setas' vai de 0 (todas apontam para o mesmo lado) a 1 (direções opostas se cancelam).",
      "Para comparar execuções, olhe a ocupação e o desencontro, não só o comprimento das setas.",
      "As janelas de tempo mostram o campo só do início, do meio ou do fim; uma região cruzada em sentidos opostos em momentos diferentes aparece com desencontro alto na execução inteira."
    ],
    foot: "Pipeline da dissertação “Beyond Fitness Curves” (UFRGS/PPGC). SimpleGA: 50 indivíduos, 80 gerações, 25 pais, sem cruzamento; rede 2→16→1 sem bias (48 pesos); UMAP conjunto (15 vizinhos, min_dist 0,1, seed 42); grade 22 × 22. Estabilidade: reamostragem por blocos de 5 transições (500 vezes). Fluxo: kernel gaussiano ponderado pelo suporte, banda de 1,35 células. Execuções geradas por uma reimplementação em NumPy da mesma configuração (não são as execuções com evosax da dissertação; os números não coincidem). Dados pré-calculados por build_data.py."
  },
  en: {
    title: "Population redistribution fields",
    intro: "A neuroevolution run (SimpleGA) seen from outside: every generation in one 2D map and, beside it, where the population moves in each region.",
    task: "Task", seed: "Seed", level: "Mutation", color: "Point colour", shade: "Field background",
    win: "Time window", mk: "Markers", flow: "streamlines",
    wins: { all: "whole run", early: "early (transitions 1-27)", middle: "middle (28-53)", late: "late (54-79)" },
    mks: { hex: "hexagons (no overlap)", orig: "original positions" },
    levels: { low: "low (σ = 0.003)", reference: "reference (σ = 0.1)", high: "high (σ = 1.0)" },
    colors: { gen: "generation", fit: "fitness (top 30% in green)" },
    shades: { occ: "occupancy", disp: "arrow disagreement" },
    gen: g => `generation ${g}`,
    capMap: "Joint map: one UMAP fitted to all generations; each individual gets its own hexagon (display only, the computation uses the original positions). Grey lines: smoothed flow, illustration only.",
    capField: "Analytical field per cell (original positions). Dark arrow: stable under resampling; light arrow: eligible (10 displacements, 5 transitions) but not stable; no arrow: little evidence.",
    capCurve: "Fitness (negative cross-entropy): best and mean of the population.",
    sum: { mean_displacement: "mean displacement per pair", spread: "spread (RMS radius)", occupied: "fraction of map occupied",
           supported_cells: "cells with any data", eligible_cells: "eligible cells", stable_cells: "stable cells" },
    hRead: "How to read it",
    read: [
      "Arrows show where each region of the population moved, on average, between generations. It is a wind map, not the path of each network.",
      "The field does not say who descends from whom: pairing between generations is optimal transport in the 2D map and does not recover lineage.",
      "The result depends on the UMAP projection and cost used; it is a retrospective summary computed after the whole run.",
      "'Arrow disagreement' goes from 0 (all point the same way) to 1 (opposite directions cancel).",
      "To compare runs, look at occupancy and disagreement, not only arrow length.",
      "Time windows show the field of the early, middle or late part only; a region crossed in opposite directions at different times shows high disagreement over the whole run."
    ],
    foot: "Pipeline of the dissertation “Beyond Fitness Curves” (UFRGS/PPGC). SimpleGA: 50 individuals, 80 generations, 25 parents, no crossover; 2→16→1 network without biases (48 weights); joint UMAP (15 neighbours, min_dist 0.1, seed 42); 22 × 22 grid. Stability: circular block bootstrap of 5 transitions (500 resamples). Flow: support-weighted Gaussian kernel, bandwidth 1.35 cells. Runs come from a NumPy reimplementation of the same configuration (not the evosax runs of the dissertation, so numbers do not match). Data precomputed by build_data.py."
  }
};
let lang = "pt", D = null, playing = null;
const $ = id => document.getElementById(id);
const VIR = ["#440154", "#3b528b", "#21918c", "#5ec962", "#fde725"];
function viridis(t) {
  t = Math.min(1, Math.max(0, t)) * (VIR.length - 1);
  const i = Math.min(VIR.length - 2, Math.floor(t)), f = t - i;
  const a = VIR[i], b = VIR[i + 1], h = s => [1, 3, 5].map(k => parseInt(s.slice(k, k + 2), 16));
  const A = h(a), B = h(b);
  return `rgb(${A.map((x, k) => Math.round(x + (B[k] - x) * f)).join(",")})`;
}
function applyText() {
  const T = TXT[lang]; document.documentElement.lang = lang === "pt" ? "pt-BR" : "en";
  $("title").textContent = T.title; $("intro").textContent = T.intro;
  $("l-task").textContent = T.task; $("l-seed").textContent = T.seed; $("l-level").textContent = T.level;
  $("l-color").textContent = T.color; $("l-shade").textContent = T.shade;
  $("l-win").textContent = T.win; $("l-mk").textContent = T.mk; $("l-flow").textContent = T.flow;
  for (const o of $("win").options) o.textContent = T.wins[o.value];
  for (const o of $("mk").options) o.textContent = T.mks[o.value];
  for (const o of $("level").options) o.textContent = T.levels[o.value];
  for (const o of $("color").options) o.textContent = T.colors[o.value];
  for (const o of $("shade").options) o.textContent = T.shades[o.value];
  $("cap-map").textContent = T.capMap; $("cap-field").textContent = T.capField; $("cap-curve").textContent = T.capCurve;
  $("h-read").textContent = T.hRead; $("read").innerHTML = T.read.map(s => `<li>${s}</li>`).join("");
  $("foot").textContent = T.foot; $("lang").textContent = lang === "pt" ? "EN" : "PT";
  if (D) draw();
}
async function load() {
  const id = `${$("task").value}_${$("seed").value}_${$("level").value}`;
  const r = await fetch(`data/${id}.json`); D = await r.json();
  $("gen").max = D.T - 1; draw();
}
function bounds(arr) {
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (let i = 0; i < arr.length; i += 2) { x0 = Math.min(x0, arr[i]); x1 = Math.max(x1, arr[i]); y0 = Math.min(y0, arr[i + 1]); y1 = Math.max(y1, arr[i + 1]); }
  return { x0, x1, y0, y1 };
}
function mapper(cv, b) {
  const pad = 26, w = cv.width - 2 * pad, h = cv.height - 2 * pad, s = Math.min(w / (b.x1 - b.x0), h / (b.y1 - b.y0));
  const ox = pad + (w - s * (b.x1 - b.x0)) / 2, oy = pad + (h - s * (b.y1 - b.y0)) / 2;
  return { X: x => ox + (x - b.x0) * s, Y: y => cv.height - (oy + (y - b.y0) * s), s };
}
function clear(ctx, cv) { ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, cv.width, cv.height); }
function lerp(a, b, t) { return a.map((x, i) => Math.round(x + (b[i] - x) * t)); }
const hx = s => [1, 3, 5].map(k => parseInt(s.slice(k, k + 2), 16));
function fitColor(r) { // top 30% in greens, rest in reds, darker at the extremes
  if (r >= 0.7) return `rgb(${lerp(hx("#a1d99b"), hx("#00441b"), (r - 0.7) / 0.3)})`;
  return `rgb(${lerp(hx("#fcbba1"), hx("#67000d"), (0.7 - r) / 0.7)})`;
}
function drawStreamlines(ctx, m, b) {
  const F = D.flow, n = F.n, fl = F.fields[$("win").value];
  const dx = (F.gx[n - 1] - F.gx[0]) / (n - 1), dy = (F.gy[n - 1] - F.gy[0]) / (n - 1);
  const at = (arr, x, y) => { // bilinear
    const fx = (x - F.gx[0]) / dx, fy = (y - F.gy[0]) / dy;
    if (fx < 0 || fy < 0 || fx > n - 1 || fy > n - 1) return null;
    const i = Math.min(n - 2, Math.floor(fx)), j = Math.min(n - 2, Math.floor(fy)), tx = fx - i, ty = fy - j;
    const g = (a, c) => arr[c * n + a];
    return (g(i, j) * (1 - tx) + g(i + 1, j) * tx) * (1 - ty) + (g(i, j + 1) * (1 - tx) + g(i + 1, j + 1) * tx) * ty;
  };
  const dir = (x, y) => { const u = at(fl.u, x, y), v = at(fl.v, x, y), s = at(fl.s, x, y); if (u == null || s < 0.12) return null; const L = Math.hypot(u, v); return L ? [u / L, v / L, s] : null; };
  const step = 0.4 * Math.min(dx, dy), used = new Uint8Array(96 * 96), cw = (b.x1 - b.x0) / 96, ch = (b.y1 - b.y0) / 96;
  const mark = (x, y) => { const i = Math.floor((x - b.x0) / cw), j = Math.floor((y - b.y0) / ch); if (i < 0 || j < 0 || i > 95 || j > 95) return 9; return ++used[j * 96 + i]; };
  ctx.lineWidth = 1.5; ctx.lineCap = "round";
  for (let sj = 0; sj < 26; sj++) for (let si = 0; si < 26; si++) {
    const x0 = F.gx[0] + (si + 0.5) / 26 * (F.gx[n - 1] - F.gx[0]), y0 = F.gy[0] + (sj + 0.5) / 26 * (F.gy[n - 1] - F.gy[0]);
    const d0 = dir(x0, y0); if (!d0 || used[Math.floor((y0 - b.y0) / ch) * 96 + Math.floor((x0 - b.x0) / cw)] > 1) continue;
    for (const sign of [1, -1]) {
      let x = x0, y = y0, prev = [x, y];
      for (let k = 0; k < 90; k++) {
        const d = dir(x, y); if (!d) break;
        const mx = x + sign * d[0] * step * 0.5, my = y + sign * d[1] * step * 0.5, d2 = dir(mx, my); if (!d2) break;
        x += sign * d2[0] * step; y += sign * d2[1] * step;
        if (mark(x, y) > 3) break;
        ctx.strokeStyle = `rgba(95,107,118,${0.12 + 0.6 * d2[2]})`;
        ctx.beginPath(); ctx.moveTo(m.X(prev[0]), m.Y(prev[1])); ctx.lineTo(m.X(x), m.Y(y)); ctx.stroke(); prev = [x, y];
      }
    }
  }
}
function drawMap(g) {
  const cv = $("map"), ctx = cv.getContext("2d"), N = D.N, T = D.T, hex = $("mk").value === "hex";
  const P = hex ? D.hex : D.z, b = bounds(P), m = mapper(cv, b), byFit = $("color").value === "fit"; clear(ctx, cv);
  const col = (k, i) => byFit ? fitColor(D.fitness_rank[k * N + i]) : viridis(k / (T - 1));
  const r = hex ? 0.5 * 0.0105 * Math.max(b.x1 - b.x0, b.y1 - b.y0) * m.s * 0.97 / 1.0 : 3;
  const rad = hex ? Math.max(2.2, r * 1.0) : 3;
  for (let k = 0; k < T; k++) for (let i = 0; i < N; i++) {
    ctx.globalAlpha = hex ? (k === g ? 1 : 0.55) : (k === g ? 1 : 0.16); ctx.fillStyle = col(k, i);
    const x = m.X(P[(k * N + i) * 2]), y = m.Y(P[(k * N + i) * 2 + 1]);
    ctx.beginPath(); ctx.arc(x, y, k === g ? rad * 1.5 : rad, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
  if (hex && $("flow").checked) drawStreamlines(ctx, m, b);
  ctx.strokeStyle = "#264653"; ctx.lineWidth = 1.2;
  for (let i = 0; i < N; i++) { ctx.beginPath(); ctx.arc(m.X(P[(g * N + i) * 2]), m.Y(P[(g * N + i) * 2 + 1]), rad * 1.5, 0, 7); ctx.stroke(); }
}
function arrow(ctx, x0, y0, x1, y1, color, w) {
  ctx.strokeStyle = ctx.fillStyle = color; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  const a = Math.atan2(y1 - y0, x1 - x0), h = 7;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 - h * Math.cos(a - .45), y1 - h * Math.sin(a - .45));
  ctx.lineTo(x1 - h * Math.cos(a + .45), y1 - h * Math.sin(a + .45)); ctx.closePath(); ctx.fill();
}
function drawField(g) {
  const cv = $("field"), ctx = cv.getContext("2d"), b = bounds(D.z), m = mapper(cv, b), G = D.grid, W = D.windows[$("win").value]; clear(ctx, cv);
  const cw = (b.x1 - b.x0) / G, ch = (b.y1 - b.y0) / G, disp = $("shade").value === "disp";
  let maxc = 1; for (const c of W.count) maxc = Math.max(maxc, c);
  for (let iy = 0; iy < G; iy++) for (let ix = 0; ix < G; ix++) {
    const k = iy * G + ix, c = W.count[k]; if (!c) continue;
    const x = m.X(b.x0 + ix * cw), y = m.Y(b.y0 + (iy + 1) * ch);
    ctx.fillStyle = disp ? (W.disp[k] == null ? "#fff" : `rgba(244,162,97,${0.12 + 0.75 * W.disp[k]})`) : `rgba(42,157,143,${0.08 + 0.55 * Math.sqrt(c / maxc)})`;
    ctx.fillRect(x, y, cw * m.s + .6, ch * m.s + .6);
  }
  let sp = 0; for (let k = 0; k < W.u.length; k++) if (W.tier[k] >= 2) sp = Math.max(sp, Math.hypot(W.u[k], W.v[k]));
  const cellpx = cw * m.s, scale = sp ? 0.95 * cellpx / sp : 1;
  for (let iy = 0; iy < G; iy++) for (let ix = 0; ix < G; ix++) {
    const k = iy * G + ix, t = W.tier[k]; if (t < 2) continue;
    const cx = m.X(D.xc[ix]), cy = m.Y(D.yc[iy]), dx = W.u[k] * scale, dy = -W.v[k] * scale;
    arrow(ctx, cx - dx / 2, cy - dy / 2, cx + dx / 2, cy + dy / 2, t === 3 ? "#264653" : "rgba(95,107,118,.55)", t === 3 ? 2 : 1.2);
  }
  const N = D.N; ctx.strokeStyle = "rgba(38,70,83,.55)"; ctx.lineWidth = 1;
  for (let i = 0; i < N; i++) { ctx.beginPath(); ctx.arc(m.X(D.z[(g * N + i) * 2]), m.Y(D.z[(g * N + i) * 2 + 1]), 3, 0, 7); ctx.stroke(); }
}
function drawCurve(g) {
  const cv = $("curve"), ctx = cv.getContext("2d"), T = D.T; clear(ctx, cv);
  const all = D.best_fitness.concat(D.mean_fitness), lo = Math.min(...all), hi = Math.max(...all), pad = 36;
  const X = k => pad + k / (T - 1) * (cv.width - 2 * pad), Y = v => cv.height - pad - (v - lo) / (hi - lo || 1) * (cv.height - 2 * pad);
  ctx.strokeStyle = "#e3e7eb"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(pad, pad); ctx.lineTo(pad, cv.height - pad); ctx.lineTo(cv.width - pad, cv.height - pad); ctx.stroke();
  const line = (arr, c) => { ctx.strokeStyle = c; ctx.lineWidth = 2.4; ctx.beginPath(); arr.forEach((v, k) => k ? ctx.lineTo(X(k), Y(v)) : ctx.moveTo(X(k), Y(v))); ctx.stroke(); };
  line(D.mean_fitness, "#f4a261"); line(D.best_fitness, "#2a9d8f");
  ctx.strokeStyle = "#264653"; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(X(g), pad); ctx.lineTo(X(g), cv.height - pad); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = "#5f6b76"; ctx.font = "15px Inter, sans-serif"; ctx.fillText(lo.toFixed(2), 2, cv.height - pad); ctx.fillText(hi.toFixed(2), 2, pad + 6);
  ctx.fillStyle = "#2a9d8f"; ctx.fillText((lang === "pt" ? "melhor" : "best"), cv.width - 150, cv.height - 8);
  ctx.fillStyle = "#f4a261"; ctx.fillText((lang === "pt" ? "média" : "mean"), cv.width - 80, cv.height - 8);
}
function draw() {
  const g = +$("gen").value, T = TXT[lang];
  $("genout").textContent = T.gen(g);
  drawMap(g); drawField(g); drawCurve(g);
  $("summary").innerHTML = Object.entries(T.sum).map(([k, l]) => `<dt>${l}</dt><dd>${D.summary[k]}</dd>`).join("");
}
$("lang").onclick = () => { lang = lang === "pt" ? "en" : "pt"; applyText(); };
for (const id of ["task", "seed", "level"]) $(id).onchange = load;
for (const id of ["color", "shade", "gen", "win", "mk", "flow"]) $(id).oninput = () => D && draw();
$("play").onclick = () => {
  if (playing) { clearInterval(playing); playing = null; $("play").textContent = "▶"; return; }
  $("play").textContent = "❚❚";
  if (+$("gen").value >= D.T - 1) $("gen").value = 0;
  playing = setInterval(() => { const v = +$("gen").value + 1; if (v >= D.T) { $("play").click(); return; } $("gen").value = v; draw(); }, 110);
};
$("level").value = "reference"; applyText(); load();

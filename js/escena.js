// La fiesta: patio, piñata colgada, palazos, dulces y cohetes. Todo en un escenario de 720 × 1280.
// Con el mismo diseño, la misma semilla y los mismos golpes sale siempre igual; por eso el video repite el juego.
import { TAU, azar, lienzo, mezclar, limitar, suave, rebote, claro, oscuro, alfa, variar } from "./base.js";
import { coloresDe, poner } from "./pinata.js?v=6";
import { hacerPiezas } from "./figuras.js?v=6";

export const ANCHO_ESC = 720, ALTO_ESC = 1280;
const CUERDA_X = 360, CUERDA_Y = -170, LARGO = 720, PISO = 1090;
export const REVIENTA = 0.34; // el último golpe se congela este rato y luego truena
const GRITOS = ["¡ZAS!", "¡PUM!", "¡CUAS!", "¡TOMA!", "¡MOLES!", "¡PAZ!", "¡CRACK!"];
const FONDO = { x: -520, y: -280, w: 1760, h: 1880 };

// ——— Patio de noche ———
export function hacerFondo(d) {
  const c = lienzo(FONDO.w, FONDO.h), x = c.getContext("2d"), r = azar(7), cols = coloresDe(d);
  x.translate(-FONDO.x, -FONDO.y);
  const X0 = FONDO.x, X1 = FONDO.x + FONDO.w, Y0 = FONDO.y, Y1 = FONDO.y + FONDO.h;
  let g = x.createLinearGradient(0, Y0, 0, 900);
  g.addColorStop(0, "#081a35"); g.addColorStop(0.55, "#0f3a5f"); g.addColorStop(1, "#2f7f93"); x.fillStyle = g; x.fillRect(X0, Y0, FONDO.w, 1300);
  for (let i = 0; i < 170; i++) { x.fillStyle = `rgba(255,248,220,${r.entre(0.2, 0.85)})`; x.beginPath(); x.arc(r.entre(X0, X1), r.entre(Y0, 700), r.entre(0.7, 2.1), 0, TAU); x.fill(); }
  // pueblo a lo lejos
  x.fillStyle = "#0c2f49";
  for (let px = X0; px < X1;) { const w = r.entre(60, 130), h = r.entre(40, 105); x.fillRect(px, 880 - h, w + 1, 200); for (let k = 0; k < 3; k++) if (r() < 0.6) { x.fillStyle = "#ffcf6b"; x.fillRect(px + r.entre(10, w - 20), 880 - h + r.entre(14, h - 14), 8, 11); x.fillStyle = "#0c2f49"; } px += w; }
  // iglesia con sus dos campanarios
  const cruz = (px, py, q) => { x.fillStyle = "#0c2f49"; x.fillRect(px - q * 0.11, py - q, q * 0.22, q + 4); x.fillRect(px - q * 0.36, py - q * 0.74, q * 0.72, q * 0.2); };
  x.fillStyle = "#0c2f49"; x.fillRect(486, 770, 166, 130); x.beginPath(); x.moveTo(506, 772); x.quadraticCurveTo(569, 700, 632, 772); x.fill(); cruz(569, 738, 34);
  x.fillStyle = "#ffcf6b"; x.beginPath(); x.arc(569, 796, 12, 0, TAU); x.fill();
  for (const tx of [452, 640]) {
    x.fillStyle = "#0c2f49"; x.fillRect(tx, 742, 46, 160); x.fillRect(tx - 4, 738, 54, 7); x.fillRect(tx + 5, 700, 36, 40); x.fillRect(tx + 1, 696, 44, 6); x.beginPath(); x.arc(tx + 23, 697, 16, Math.PI, 0); x.fill(); cruz(tx + 23, 682, 24);
    x.fillStyle = "#ffcf6b"; for (const [wy, ww, wh] of [[756, 16, 28], [709, 12, 22]]) { x.beginPath(); x.roundRect(tx + 23 - ww / 2, wy, ww, wh, [ww / 2, ww / 2, 0, 0]); x.fill(); }
  }
  // barda pintada
  g = x.createLinearGradient(0, 850, 0, 1070); g.addColorStop(0, "#d98a2b"); g.addColorStop(1, "#b9661f"); x.fillStyle = g; x.fillRect(X0, 850, FONDO.w, 230);
  x.fillStyle = "#f0ab4a"; x.fillRect(X0, 842, FONDO.w, 14);
  x.fillStyle = "#8e2f2a"; x.fillRect(X0, 990, FONDO.w, 90); x.fillStyle = "#f7dca2"; x.fillRect(X0, 985, FONDO.w, 6);
  for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(80,25,10,${r.entre(0.04, 0.1)})`; x.beginPath(); x.ellipse(r.entre(X0, X1), r.entre(862, 980), r.entre(10, 46), r.entre(3, 9), 0, 0, TAU); x.fill(); }
  // piso de barro
  g = x.createLinearGradient(0, 1060, 0, Y1); g.addColorStop(0, "#7b3226"); g.addColorStop(0.35, "#a84a31"); g.addColorStop(1, "#6b2820"); x.fillStyle = g; x.fillRect(X0, 1060, FONDO.w, Y1 - 1060);
  x.strokeStyle = "rgba(50,14,10,.34)"; x.lineWidth = 3;
  for (let k = 0, y = 1060; y < Y1; k++, y += 16 + k * 11) { x.beginPath(); x.moveTo(X0, y); x.lineTo(X1, y); x.stroke(); }
  for (let k = -26; k <= 26; k++) { x.beginPath(); x.moveTo(360 + k * 46, 1060); x.lineTo(360 + k * 178, Y1); x.stroke(); }
  g = x.createRadialGradient(360, 1130, 20, 360, 1130, 560); g.addColorStop(0, "rgba(255,205,120,.34)"); g.addColorStop(1, "rgba(255,205,120,0)"); x.fillStyle = g; x.fillRect(X0, 1060, FONDO.w, Y1 - 1060);
  // macetas con maguey
  for (const [mx, e] of [[62, 1], [664, 0.86], [-330, 1.1], [1050, 1]]) {
    x.save(); x.translate(mx, 1086); x.scale(e, e);
    x.fillStyle = "rgba(30,8,8,.35)"; x.beginPath(); x.ellipse(4, 2, 62, 11, 0, 0, TAU); x.fill();
    for (let k = 0; k < 11; k++) { const a = -Math.PI / 2 + (k - 5) * 0.27, l = 92 - Math.abs(k - 5) * 5, w = 11; x.save(); x.translate(0, -66); x.rotate(a); x.fillStyle = k % 2 ? "#2f7a58" : "#48986a"; x.beginPath(); x.moveTo(0, -w); x.quadraticCurveTo(l * 0.5, -w * 1.1, l, 0); x.quadraticCurveTo(l * 0.5, w * 1.1, 0, w); x.fill(); x.restore(); }
    x.fillStyle = "#1f5c9c"; x.beginPath(); x.moveTo(-45, -66); x.lineTo(45, -66); x.lineTo(31, 0); x.lineTo(-31, 0); x.fill();
    x.fillStyle = "#f7f0dc"; x.beginPath(); for (let k = 0; k < 6; k++) { x.moveTo(-32 + k * 13, -46); x.lineTo(-26 + k * 13, -32); x.lineTo(-32 + k * 13, -18); x.lineTo(-38 + k * 13, -32); } x.fill();
    x.fillStyle = "#17497d"; x.fillRect(-49, -74, 98, 13); x.restore();
  }
  // papel picado y foquitos
  const curva = (xa, ya, xb, yb, baja, t) => [mezclar(xa, xb, t), mezclar(ya, yb, t) + baja * 4 * t * (1 - t)];
  const guirnalda = (ya, yb, baja, w, h, ini, a) => {
    const n = Math.round(FONDO.w / (w + 9)); x.strokeStyle = "rgba(245,230,200,.75)"; x.lineWidth = 2; x.beginPath();
    for (let k = 0; k <= 60; k++) x.lineTo(...curva(X0, ya, X1, yb, baja, k / 60)); x.stroke();
    for (let k = 0; k < n; k++) {
      const [px, py] = curva(X0, ya, X1, yb, baja, (k + 0.5) / n), h2 = lienzo(w + 4, h + 4), y = h2.getContext("2d"), col = cols[(k + ini) % cols.length];
      y.fillStyle = col; y.beginPath(); y.moveTo(0, 0); y.lineTo(w, 0); y.lineTo(w, h - 9);
      const o = 5, p = w / o; for (let q = o - 1; q >= 0; q--) y.arc((q + 0.5) * p, h - 10, p / 2, 0, Math.PI); y.closePath(); y.fill();
      y.globalCompositeOperation = "destination-out"; y.translate(w / 2, h * 0.44);
      const m = Math.min(w, h) * 0.3;
      for (let q = 0; q < 8; q++) { y.save(); y.rotate((q * TAU) / 8); y.beginPath(); if (k % 2) y.ellipse(m * 0.72, 0, m * 0.34, m * 0.14, 0, 0, TAU); else { y.moveTo(m * 0.36, 0); y.lineTo(m * 0.7, -m * 0.17); y.lineTo(m * 1.06, 0); y.lineTo(m * 0.7, m * 0.17); } y.fill(); y.restore(); }
      y.beginPath(); y.arc(0, 0, m * 0.2, 0, TAU); y.fill();
      for (const sx of [-1, 1]) for (const sy of [-0.98, 1.05]) { y.beginPath(); y.arc(sx * w * 0.37, sy * h * 0.31, w * 0.05, 0, TAU); y.fill(); }
      x.save(); x.globalAlpha = a; x.translate(px, py); x.rotate(r.entre(-0.07, 0.07)); x.drawImage(h2, -w / 2, 0); x.restore();
    }
  };
  guirnalda(150, 90, 95, 92, 82, 1, 0.8);
  guirnalda(10, 40, 90, 108, 96, 0, 1);
  guirnalda(-150, -120, 60, 108, 96, 2, 1);
  x.strokeStyle = "rgba(10,16,30,.8)"; x.lineWidth = 3; x.beginPath(); for (let k = 0; k <= 60; k++) x.lineTo(...curva(X0, 250, X1, 262, 70, k / 60)); x.stroke();
  for (let k = 0; k < 27; k++) {
    const [px, py] = curva(X0, 250, X1, 262, 70, (k + 0.5) / 27); g = x.createRadialGradient(px, py + 13, 2, px, py + 13, 44); g.addColorStop(0, "rgba(255,214,120,.62)"); g.addColorStop(1, "rgba(255,190,90,0)");
    x.fillStyle = g; x.fillRect(px - 46, py - 34, 92, 92); x.fillStyle = "#1b2233"; x.fillRect(px - 4, py - 2, 8, 9); x.fillStyle = "#ffedb5"; x.beginPath(); x.ellipse(px, py + 15, 7.5, 9.5, 0, 0, TAU); x.fill();
  }
  return c;
}

// ——— Dulces, fruta y las uvas de año nuevo ———
function hacerDulces() {
  const e = 2, uno = (w, f) => { const c = lienzo(w * 2 * e, w * 2 * e), x = c.getContext("2d"); x.scale(e, e); x.translate(w, w); x.lineCap = "round"; x.lineJoin = "round"; f(x); return { c, w }; }, l = [];
  const brillo = (x, a, b, q) => { x.fillStyle = "rgba(255,255,255,.55)"; x.beginPath(); x.ellipse(a, b, q, q * 0.6, -0.6, 0, TAU); x.fill(); };
  for (const [a, b] of [["#e6157f", "#ffd1e6"], ["#ffb81c", "#fff1c4"], ["#13a08f", "#c9fff2"], ["#d5281f", "#ffe1d6"], ["#7a3fb0", "#ecd8ff"]]) l.push(uno(26, (x) => {
    x.fillStyle = a; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(s * 8, 0); x.lineTo(s * 24, -10); x.lineTo(s * 20, 0); x.lineTo(s * 24, 10); x.fill(); }
    x.beginPath(); x.arc(0, 0, 12, 0, TAU); x.fill(); x.save(); x.clip(); x.strokeStyle = b; x.lineWidth = 4; for (let k = -2; k < 3; k++) { x.beginPath(); x.moveTo(k * 9 - 6, -13); x.lineTo(k * 9 + 6, 13); x.stroke(); } x.restore(); brillo(x, -4, -6, 3.6);
  }));
  l.push(uno(22, (x) => { x.fillStyle = "#f27a12"; x.beginPath(); x.ellipse(0, 1, 18, 16, 0, 0, TAU); x.fill(); x.fillStyle = "#ffa23f"; x.beginPath(); x.ellipse(-4, -3, 10, 8, 0, 0, TAU); x.fill(); x.fillStyle = "#2f7a3a"; x.beginPath(); x.ellipse(5, -15, 8, 3.6, -0.4, 0, TAU); x.fill(); }));
  l.push(uno(22, (x) => { x.fillStyle = "#c98f4d"; x.beginPath(); x.arc(-8, 0, 9, 0, TAU); x.arc(8, 0, 8, 0, TAU); x.fill(); x.fillRect(-8, -6.5, 16, 13); x.strokeStyle = "#9a6630"; x.lineWidth = 1.3; for (let k = -13; k < 15; k += 5) { x.beginPath(); x.moveTo(k, -5); x.lineTo(k + 1, 5); x.stroke(); } }));
  l.push(uno(26, (x) => { x.strokeStyle = "#f4ead2"; x.lineWidth = 4; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, 24); x.stroke(); x.fillStyle = "#e6157f"; x.beginPath(); x.arc(0, -8, 14, 0, TAU); x.fill(); x.strokeStyle = "#fff"; x.lineWidth = 3; x.beginPath(); for (let k = 0; k < 40; k++) { const a = k * 0.3, q = k * 0.31; x.lineTo(Math.cos(a) * q, -8 + Math.sin(a) * q); } x.stroke(); }));
  l.push(uno(26, (x) => { x.fillStyle = "#6ea13a"; x.beginPath(); x.ellipse(5, -19, 8, 4, 0.4, 0, TAU); x.fill(); for (const [a, b] of [[-10, -9], [0, -11], [10, -9], [-6, 0], [5, 0], [0, 10]]) { x.fillStyle = "#9fc456"; x.beginPath(); x.arc(a, b, 7.4, 0, TAU); x.fill(); x.strokeStyle = "#6f9433"; x.lineWidth = 1; x.stroke(); brillo(x, a - 2, b - 3, 2.4); } }));
  l.push(uno(20, (x) => { x.fillStyle = "#e9a51e"; x.beginPath(); x.arc(0, 0, 13, 0, TAU); x.fill(); x.fillStyle = "#7a4a12"; x.beginPath(); x.arc(4, 6, 2.6, 0, TAU); x.fill(); brillo(x, -5, -6, 3.6); }));
  // 10: uva sola, 11: moneda, 12: avioncito de papel
  l.push(uno(18, (x) => { const g = x.createRadialGradient(-4, -5, 1, 0, 0, 13); g.addColorStop(0, "#efffc4"); g.addColorStop(0.5, "#9fc456"); g.addColorStop(1, "#5f8a2c"); x.fillStyle = g; x.beginPath(); x.ellipse(0, 0, 12, 13.5, 0, 0, TAU); x.fill(); x.strokeStyle = "#7a4b24"; x.lineWidth = 2.5; x.beginPath(); x.moveTo(0, -13); x.lineTo(2, -17); x.stroke(); }));
  l.push(uno(20, (x) => { x.fillStyle = "#b57a12"; x.beginPath(); x.arc(0, 1.5, 15, 0, TAU); x.fill(); x.fillStyle = "#ffcf3f"; x.beginPath(); x.arc(0, 0, 15, 0, TAU); x.fill(); x.strokeStyle = "#d8991c"; x.lineWidth = 2; x.beginPath(); x.arc(0, 0, 11, 0, TAU); x.stroke(); x.fillStyle = "#a86c0c"; x.font = "700 17px Rubik, sans-serif"; x.textAlign = "center"; x.fillText("$", 0, 6); brillo(x, -6, -8, 3); }));
  l.push(uno(24, (x) => { x.fillStyle = "#fffaf0"; x.beginPath(); x.moveTo(22, -4); x.lineTo(-20, -15); x.lineTo(-8, 1); x.fill(); x.fillStyle = "#d9e6ee"; x.beginPath(); x.moveTo(22, -4); x.lineTo(-8, 1); x.lineTo(-10, 14); x.fill(); x.fillStyle = "#b4c9d6"; x.beginPath(); x.moveTo(22, -4); x.lineTo(-3, 4); x.lineTo(-10, 14); x.fill(); }));
  return l;
}
let dulces = null;

function poligono(r, n, q, var1) { return Array.from({ length: n }, (_, k) => { const a = (k * TAU) / n + r.entre(-0.18, 0.18), l = q * r.entre(1 - var1, 1 + var1); return [Math.cos(a) * l, Math.sin(a) * l]; }); }
const ruta = (x, p) => { x.beginPath(); p.forEach((q) => x.lineTo(q[0], q[1])); x.closePath(); };

export class Escena {
  constructor(diseno, { semilla = 1, piezas, fondo, esc } = {}) {
    dulces ||= hacerDulces();
    this.usar(diseno, piezas, fondo, esc);
    this.semilla = semilla; this.t = 0; this.sobra = 0;
    this.reiniciar();
  }
  usar(diseno, piezas, fondo, esc) {
    this.d = diseno; const antes = this.p; this.p = piezas || hacerPiezas(diseno, esc); this.fondo = fondo || hacerFondo(diseno); this.colores = coloresDe(diseno);
    if (antes && (antes.figura !== this.p.figura || antes.partes.length !== this.p.partes.length)) this.reiniciar(); else this.cuerpos?.forEach((q, i) => q.hoyos.length && this.danar(i));
  }
  reiniciar() {
    this.r = azar(this.semilla); this.th = 0; this.om = 0; this.gi = 0; this.gv = 0;
    this.partes = this.p.partes.map(() => ({ puesto: true, flojo: 0, vence: 0, flojoA: 0, cuelga: 0, cv: 0 }));
    this.cuerpos = this.p.cuerpos.map(() => ({ puesto: true, hoyos: [], danada: null, g: 0, v: 0, m: 0 }));
    this.nums = [0, 1, 2, 3].map(() => ({ g: 0, v: 0, m: 0, y: 0 }));
    this.sueltos = []; this.papel = []; this.cohetes = []; this.palo = null; this.rota = 0; this.golpes = 0; this.destello = 0; this.temblor = 0;
    this.proxCohete = 0; this.finT = -1;
    this.pausa = 0; this.imp = 9; this.ultimo = null; this.fotoEn = -1; this.tocaFoto = false; this.grito = "";
  }
  centro() { const a = this.th + 0.024 * Math.sin(this.t * 1.9); return { x: CUERDA_X + Math.sin(a) * LARGO, y: CUERDA_Y + Math.cos(a) * LARGO, a: -a * 0.9 + this.gi }; }
  aLocal(x, y) { const c = this.centro(), dx = x - c.x, dy = y - c.y, k = Math.cos(-c.a), s = Math.sin(-c.a); return [dx * k - dy * s, dx * s + dy * k]; }
  toca(x, y) { const [a, b] = this.aLocal(x, y); return !this.rota && Math.hypot(a, b) < this.p.alcance; }

  // Levanta el palo; el golpe llega 0.1 s después.
  alzarPalo(x, y, lado) { this.palo = { x, y, lado, t: 0 }; }

  // Decide qué se rompe con este golpe (se guarda para poder repetirlo en el video).
  planearGolpe(x, y, ultimo) {
    const [lx, ly] = this.aLocal(x, y), r = azar((this.semilla * 31 + this.golpes * 977 + 5) >>> 0), P = this.p, lejos = (a, b) => Math.hypot(a - lx, b - ly);
    const g = { x, y, lado: lx < 0 ? 1 : -1, ultimo: !!ultimo, semilla: r.entero(1, 1e9), caen: [], aflojan: [], cuerpo: 0, cuerpoCae: -1 };
    const puestas = P.partes.map((q, i) => ({ i, d: lejos(q.x + Math.cos(q.a) * q.cm, q.y + Math.sin(q.a) * q.cm) })).filter((q) => this.partes[q.i].puesto).sort((a, b) => a.d - b.d);
    let libres = puestas.length - P.minimo;
    for (const q of puestas.slice(0, P.porGolpe || 1)) { if (libres <= 0) break; if (this.partes[q.i].flojo || r() < 0.62) { g.caen.push(q.i); libres--; } else g.aflojan.push(q.i); }
    const vivos = P.cuerpos.map((q, i) => ({ q, i, d: lejos(q.x, q.y) })).filter((c) => this.cuerpos[c.i].puesto).sort((a, b) => a.d - b.d), c = vivos[0], ya = this.cuerpos[c.i].hoyos; g.cuerpo = c.i;
    if (c.q.cae && ya.length >= 1 && vivos.length > P.minCuerpos && r() < 0.75) g.cuerpoCae = c.i;
    const sitio = c.q.puntos.map(([a, b]) => ({ a, b, d: lejos(c.q.x + a, c.q.y + b) * r.entre(0.75, 1.25) + ya.reduce((t, h) => t + Math.max(0, 90 - Math.hypot(h.x - a, h.y - b)) * 4, 0) })).sort((a, b) => a.d - b.d)[0];
    g.hoyo = { x: sitio.a + r.entre(-8, 8), y: sitio.b + r.entre(-8, 8), r: r.entre(24, 36), s: r.entero(1, 1e9) };
    return g;
  }

  golpear(g) {
    const r = azar(g.semilla), c = this.centro(), k = Math.cos(c.a), s = Math.sin(c.a), mundo = (x, y) => [c.x + x * k - y * s, c.y + x * s + y * k];
    this.golpes++; this.om += g.lado * r.entre(0.66, 0.84); this.gv += g.lado * r.entre(3.2, 4.6); this.temblor = 1; this.destello = 1; this.golpeEn = { x: g.x, y: g.y, a: r() * TAU };
    for (const p of this.partes) p.cv += -g.lado * r.entre(5, 10);
    const qc = this.p.cuerpos[g.cuerpo], ec = this.cuerpos[g.cuerpo];
    this.imp = 0; this.golpeLado = g.lado; this.pausa = g.ultimo ? REVIENTA : 0.085; this.fotoEn = g.ultimo ? REVIENTA + 0.13 : 0.1; this.lineas = r.entero(1, 1e6);
    this.grito = g.ultimo ? "" : GRITOS[(this.semilla + this.golpes * 3) % GRITOS.length];
    if (g.ultimo) { ec.hoyos.push({ ...g.hoyo }); this.danar(g.cuerpo); this.ultimo = { r, c, mundo }; return; }
    ec.hoyos.forEach((h) => (h.r *= 1.13)); ec.hoyos.push({ ...g.hoyo }); this.danar(g.cuerpo);
    if (qc.cae) { ec.m = limitar(ec.m + g.lado * r.entre(0.1, 0.22), -0.4, 0.4); this.cuerpos.forEach((q) => (q.v += g.lado * r.entre(0.6, 2.4))); }
    const [hx, hy] = mundo(qc.x + g.hoyo.x, qc.y + g.hoyo.y);
    this.tirarPapel(r, 30, hx, hy, 420); this.tirarPapel(r, 16, g.x, g.y, 340);
    this.tirarDulces(r, r.entero(2, 4), hx, hy, 260);
    for (const i of g.caen) this.soltarParte(r, i, mundo, c, 1);
    for (const i of g.aflojan) { const p = this.partes[i]; p.flojo = 1; p.vence = (Math.cos(this.p.partes[i].a) >= 0 ? 1 : -1) * r.entre(0.3, 0.5); }
    if (g.cuerpoCae >= 0) { ec.puesto = false; const [x, y] = mundo(qc.x, qc.y); this.sueltos.push({ tipo: "cuerpo", i: g.cuerpo, x, y, vx: Math.sign(qc.x) * r.entre(60, 200), vy: -r.entre(160, 280), a: c.a + ec.g, va: r.entre(-3, 3), piso: r.entre(PISO + 10, PISO + 60), b: 0.22 }); this.tirarPapel(r, 26, x, y, 340); }
    if (this.p.burbujas) this.tirarBurbujas(r, 9, hx, hy);
    const n = this.nums[r.entero(0, 3)]; n.m = limitar(n.m + (r() < 0.5 ? -1 : 1) * r.entre(0.16, 0.34), -0.6, 0.6); n.y += r.entre(3, 9);
    for (const q of this.nums) q.v += g.lado * r.entre(1, 4);
  }

  soltarParte(r, i, mundo, c, f) {
    const q = this.p.partes[i], p = this.partes[i]; p.puesto = false; const [x, y] = mundo(q.x + Math.cos(q.a) * q.cm, q.y + Math.sin(q.a) * q.cm), haciaFuera = Math.atan2(q.y + Math.sin(q.a) * q.cm, q.x + Math.cos(q.a) * q.cm) + c.a, a = (q.quieta ? 0 : q.a) + c.a;
    this.sueltos.push({ tipo: "parte", i, x, y, vx: Math.cos(haciaFuera) * 260 * f + r.entre(-60, 60), vy: Math.sin(haciaFuera) * 240 * f - r.entre(180, 320), a, va: r.entre(-5, 5), piso: r.entre(PISO + 10, PISO + 90), b: 0.25, reposo: q.boca ? (r() < 0.5 ? 0.12 : Math.PI - 0.12) : undefined });
    this.tirarPapel(r, 12, x, y, 260);
  }
  tirarBurbujas(r, n, x, y) { for (let k = 0; k < n; k++) this.papel.push({ burbuja: true, x: x + r.entre(-90, 90), y: y + r.entre(-60, 60), vx: r.entre(-60, 60), vy: -r.entre(60, 220), a: 0, va: 0, w: r.entre(7, 24), h: 0, f: r() * TAU, vida: r.entre(1.6, 4), piso: 9999 }); }
  tirarPapel(r, n, x, y, f) {
    for (let k = 0; k < n; k++) { const a = r() * TAU, v = f * r.entre(0.25, 1.15); this.papel.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - f * 0.45, a: r() * TAU, va: r.entre(-9, 9), w: r.entre(6, 11), h: r.entre(14, 28), c: variar(r.uno(this.colores), r, 0.12), f: r() * TAU, vida: r.entre(1.8, 3.6), piso: r.entre(PISO - 10, PISO + 170) }); }
    if (this.papel.length > 420) this.papel.splice(0, this.papel.length - 420);
  }
  tirarDulces(r, n, x, y, f) {
    for (let k = 0; k < n; k++) { const a = r() * TAU, v = f * r.entre(0.3, 1.2); this.sueltos.push({ tipo: "dulce", i: this.p.relleno ? r.uno(this.p.relleno) : r.entero(0, 9), x: x + r.entre(-20, 20), y: y + r.entre(-20, 20), vx: Math.cos(a) * v, vy: Math.sin(a) * v - f * 0.5, a: r() * TAU, va: r.entre(-9, 9), piso: r.entre(PISO, PISO + 150), b: r.entre(0.28, 0.5), e: r.entre(0.95, 1.3) }); }
  }

  romper({ r, c, mundo }) {
    this.ultimo = null; this.rota = 1; this.finT = 0; this.imp = 0; this.temblor = 1.6; this.destello = 1; this.grito = "¡PÁCATELAS!"; this.golpeEn = { x: c.x, y: c.y, a: 0.3 };
    this.partes.forEach((p, i) => p.puesto && this.soltarParte(r, i, mundo, c, 1.9));
    const vivos = this.cuerpos.map((q, i) => i).filter((i) => this.cuerpos[i].puesto), n = Math.max(3, Math.round(8 / vivos.length));
    for (const i of vivos) this.partir(r, i, n, mundo, c);
    this.p.numeros.forEach((q, k) => { const [x, y] = mundo(q.x, q.y); this.sueltos.push({ tipo: "numero", i: k, x, y, vx: (k - 1.5) * 150 + r.entre(-40, 40), vy: -r.entre(330, 560), a: c.a, va: r.entre(-7, 7), piso: r.entre(PISO + 30, PISO + 140), b: 0.3 }); });
    this.tirarDulces(r, 70, c.x, c.y, 620); this.tirarPapel(r, 190, c.x, c.y, 800); if (this.p.burbujas) this.tirarBurbujas(r, 60, c.x, c.y);
  }
  // Hace gajos un cuerpo, con la orilla rota.
  partir(r, i, n, mundo, c) {
    const Q = this.p.cuerpos[i], cen = [r.entre(-16, 16), r.entre(-16, 16)], bor = Array.from({ length: n }, (_, k) => ((k + r.entre(-0.25, 0.25)) * TAU) / n), q = Q.r * 1.25, fuera = Math.atan2(Q.y, Q.x);
    bor.forEach((a, k) => {
      const b = bor[(k + 1) % n] + (k === n - 1 ? TAU : 0), pts = [cen], m = (a + b) / 2;
      const zig = (an) => [0.28, 0.54].map((t, j) => { const l = q * t, o = (azar(Math.round((an * 1000 + 9000) % 6283) + j)() - 0.5) * 26; return [Math.cos(an) * l - Math.sin(an) * o, Math.sin(an) * l + Math.cos(an) * o]; });
      pts.push(...zig(a % TAU)); for (let t = 0; t <= 5; t++) { const an = mezclar(a, b, t / 5); pts.push([Math.cos(an) * q, Math.sin(an) * q]); } pts.push(...zig(b % TAU).reverse());
      const cx = Math.cos(m) * Q.r * 0.6, cy = Math.sin(m) * Q.r * 0.6, [x, y] = mundo(Q.x + cx, Q.y + cy), am = m + c.a, solo = this.p.cuerpos.length === 1 ? 0 : 1;
      this.sueltos.push({ tipo: "gajo", c: i, pts, cx, cy, x, y, vx: Math.cos(am) * r.entre(240, 470) + solo * Math.cos(fuera) * 160, vy: Math.sin(am) * r.entre(200, 380) - r.entre(180, 330) + solo * Math.sin(fuera) * 120, a: c.a, va: r.entre(-6, 6), piso: r.entre(PISO + 10, PISO + 130), b: 0.2 });
    });
  }

  danar(i) { // vuelve a dibujar el cuerpo con sus hoyos y grietas
    const Q = this.p.cuerpos[i], E = this.cuerpos[i], e = this.p.esc, c = E.danada?.width === Q.c.width && E.danada?.height === Q.c.height ? E.danada : lienzo(Q.c.width, Q.c.height), x = c.getContext("2d");
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = "source-over"; x.clearRect(0, 0, c.width, c.height); x.drawImage(Q.c, 0, 0);
    x.scale(e, e); x.translate(Q.ox, Q.oy); x.globalCompositeOperation = "source-atop"; x.lineJoin = "round"; x.lineCap = "round";
    for (const h of E.hoyos) {
      const r = azar(h.s); x.save(); x.translate(h.x, h.y);
      for (let k = 0; k < 5; k++) { let a = r() * TAU, l = h.r * 0.9, p = [[Math.cos(a) * l, Math.sin(a) * l]]; for (let q = 0; q < 3; q++) { a += r.entre(-0.4, 0.4); l += h.r * r.entre(0.35, 0.75); p.push([Math.cos(a) * l, Math.sin(a) * l]); } for (const [w, col] of [[6, "#e9cfa0"], [3, "#2b1016"]]) { x.strokeStyle = col; x.lineWidth = w; x.beginPath(); p.forEach((v) => x.lineTo(...v)); x.stroke(); } }
      const f = poligono(r, 13, h.r * 1.28, 0.2); x.fillStyle = "rgba(30,4,16,.35)"; x.save(); x.translate(3, 5); ruta(x, f); x.fill(); x.restore();
      x.fillStyle = "#ecd5a8"; ruta(x, f); x.fill(); x.strokeStyle = "#b98d55"; x.lineWidth = 1.5; x.stroke();
      const d = poligono(r, 12, h.r * 0.95, 0.17); x.fillStyle = "#2b1016"; ruta(x, d); x.fill(); x.save(); x.clip();
      for (let k = 0; k < 4; k++) { const z = dulces[this.p.relleno ? r.uno(this.p.relleno) : r.entero(0, 9)], w = z.w * 0.8; x.save(); x.translate(r.entre(-0.6, 0.6) * h.r, r.entre(0.05, 0.8) * h.r); x.rotate(r() * TAU); x.drawImage(z.c, -w, -w, w * 2, w * 2); x.restore(); }
      x.restore(); x.restore();
    }
    E.danada = c;
  }

  avanzar(dt) { this.sobra = Math.min(this.sobra + dt, 0.12); while (this.sobra >= 1 / 120 - 1e-9) { this.paso(1 / 120); this.sobra -= 1 / 120; } }

  paso(h) {
    this.imp += h;
    if (this.fotoEn > 0 && (this.fotoEn -= h) <= 0) this.tocaFoto = true;
    if (this.palo) { this.palo.t += h; if (this.palo.t > 0.42) this.palo = null; }
    if (this.pausa > 0) { this.pausa -= h; if (this.pausa <= 0 && this.ultimo) this.romper(this.ultimo); return; } // cuadro congelado, como en el anime
    this.t += h; this.om += (-11 * this.th - 0.95 * this.om) * h; this.th += this.om * h;
    this.gv += (-70 * this.gi - 4.2 * this.gv) * h; this.gi += this.gv * h;
    this.destello = Math.max(0, this.destello - h * 7); this.temblor = Math.max(0, this.temblor - h * 4);
    for (const p of this.partes) { p.cv += (-46 * p.cuelga - 3.2 * p.cv - this.om * 9) * h; p.cuelga = limitar(p.cuelga + p.cv * h, -1.3, 1.3); p.flojoA += ((p.flojo ? p.vence : 0) - p.flojoA) * Math.min(1, h * 9); }
    for (const n of this.cuerpos) { n.v += (-60 * (n.g - n.m) - 4 * n.v) * h; n.g += n.v * h; }
    for (const n of this.nums) { n.v += (-120 * (n.g - n.m) - 7 * n.v) * h; n.g += n.v * h; }
    for (const s of this.sueltos) {
      if (s.quieto) continue; s.vy += 1500 * h; s.vx *= 1 - 0.35 * h; s.x += s.vx * h; s.y += s.vy * h; s.a += s.va * h;
      if (s.x < 24 && s.vx < 0) s.vx *= -0.4; if (s.x > 696 && s.vx > 0) s.vx *= -0.4;
      if (s.y > s.piso && s.vy > 0) {
        s.y = s.piso; s.vx *= 0.55; s.va *= 0.45; if (s.vy < 130) { s.quieto = true; s.vy = 0; } else s.vy *= -s.b;
        if (s.reposo !== undefined) s.va += (Math.atan2(Math.sin(s.reposo - s.a), Math.cos(s.reposo - s.a))) * 3;
      }
    }
    for (let i = this.papel.length - 1; i >= 0; i--) {
      const p = this.papel[i]; p.vida -= h; if (p.vida <= 0) { this.papel.splice(i, 1); continue; } if (p.y >= p.piso) continue;
      if (p.burbuja) { p.f += h * 5; p.vy += (-150 - p.vy) * 1.2 * h; p.x += (p.vx + Math.sin(p.f) * 40) * h; p.vx *= 1 - h; p.y += p.vy * h; continue; }
      p.f += h * 7; p.vy += 620 * h; const k = 1 - Math.min(0.9, 3.1 * h); p.vx *= k; p.vy *= k; p.x += (p.vx + Math.sin(p.f) * 46) * h; p.y += p.vy * h; p.a += p.va * h;
    }
    if (this.finT >= 0) {
      this.finT += h;
      if (this.finT > 0.9 && this.t > this.proxCohete) { const r = this.r; this.proxCohete = this.t + r.entre(0.3, 0.62); this.cohete(r); }
      if (this.finT > 1.2 && this.papel.length < 90 && this.r() < 0.22) { const r = this.r; this.papel.push({ x: r.entre(-20, 740), y: -30, vx: 0, vy: 60, a: r() * TAU, va: r.entre(-6, 6), w: r.entre(6, 11), h: r.entre(12, 24), c: r.uno(this.colores), f: r() * TAU, vida: 9, piso: r.entre(PISO, PISO + 170) }); }
    }
    for (let i = this.cohetes.length - 1; i >= 0; i--) { const c = this.cohetes[i]; c.t += h; if (c.t > 1.5) this.cohetes.splice(i, 1); }
  }
  cohete(r) {
    const col = claro(r.uno(["#ffc21a", "#ff5fa2", "#38d6c4", "#ff7a1a", "#fff3d6", "#7fd1ff", ...this.colores]), 0.25), n = r.entero(22, 34), f = r.entre(130, 230);
    this.cohetes.push({ x: r.entre(60, 660), y: r.entre(150, 640), t: -0.62, x0: r.entre(200, 520), col, ps: Array.from({ length: n }, (_, k) => [(k * TAU) / n + r.entre(-0.05, 0.05), f * r.entre(0.82, 1.08), k % 3 === 0 ? 0.55 : 1]) });
  }

  // region: qué parte del escenario se ve; el que llama ya puso la escala.
  dibujar(c, { conTexto = true } = {}) {
    c.save();
    if (this.temblor > 0 && !this.sinTemblor) c.translate(Math.sin(this.t * 95) * 7 * this.temblor, Math.cos(this.t * 83) * 5 * this.temblor);
    const im = this.imp, g0 = this.golpeEn, zoom = g0 && !this.sinTemblor ? 1 + (this.ultimo ? 0.16 * suave(im / REVIENTA) : (this.rota ? 0.16 : 0.1) * Math.exp(-im * 7)) : 1;
    if (zoom > 1.001) { c.translate(g0.x, g0.y); c.scale(zoom, zoom); c.translate(-g0.x, -g0.y); }
    c.drawImage(this.fondo, FONDO.x, FONDO.y);
    this.dibujarCohetes(c);
    this.dibujarRafaga(c);
    const ce = this.centro();
    // sombra en el piso
    if (!this.rota) { c.fillStyle = "rgba(30,6,8,.3)"; c.beginPath(); c.ellipse(ce.x, PISO + 46, 168, 24, 0, 0, TAU); c.fill(); }
    for (const s of this.sueltos) if (s.quieto) this.dibujarSuelto(c, s);
    // mecate
    const sinPeso = this.rota ? Math.sin(this.t * 9) * 26 * Math.exp(-this.finT * 1.2) : 0, tope = this.rota ? 330 : ce.y - Math.cos(ce.a) * this.p.cuerda, tx = this.rota ? ce.x * 0.6 + 144 + sinPeso : ce.x + Math.sin(ce.a) * this.p.cuerda;
    for (const [w, col] of [[9, "#7d5a2b"], [6, "#e3c07c"]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(CUERDA_X, -400); c.quadraticCurveTo(CUERDA_X + sinPeso * 0.7, tope * 0.55, tx, tope); c.stroke(); }
    if (this.rota) { c.fillStyle = "#e3c07c"; c.beginPath(); c.arc(tx, tope, 9, 0, TAU); c.fill(); } else this.dibujarPinata(c, ce);
    if (this.ultimo) this.dibujarRayos(c, ce);
    if (this.palo) this.dibujarPalo(c);
    for (const s of this.sueltos) if (!s.quieto) this.dibujarSuelto(c, s);
    if (this.destello > 0) this.dibujarDestello(c);
    if (this.finT >= 0) this.dibujarNuevo(c, conTexto);
    for (const p of this.papel) { if (p.burbuja) { this.dibujarBurbuja(c, p); continue; } c.save(); c.globalAlpha = limitar(p.vida * 2, 0, 1); c.translate(p.x, p.y); c.rotate(p.a); c.scale(1, p.y >= p.piso ? 0.5 : 0.35 + 0.65 * Math.abs(Math.cos(p.f))); c.fillStyle = p.c; c.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); c.restore(); }
    this.dibujarGrito(c);
    c.restore();
    // cuadro de impacto: un instante en negativo
    if (im < (this.rota ? 0.05 : 0.034) && !this.sinTemblor) { c.save(); c.globalCompositeOperation = "difference"; c.fillStyle = "#fff"; c.fillRect(FONDO.x, FONDO.y, FONDO.w, FONDO.h); c.restore(); }
  }
  dibujarPinata(c, ce) {
    const P = this.p, e = P.esc; c.save(); c.translate(ce.x, ce.y);
    const im = this.imp, ap = this.ultimo ? 0.1 + 0.05 * Math.sin(im * 90) : im < 1.4 ? 0.24 * Math.exp(-im * 5) * Math.cos(im * 21) : 0, res = 0.012 * Math.sin(this.t * 3.8); // se aplasta y se estira
    c.scale(1 - ap - res, 1 + ap * 0.72 + res); c.rotate(ce.a);
    if (P.fijo) poner(c, P.fijo, e, P.fijo.ox, P.fijo.oy);
    P.partes.forEach((q, i) => (q.detras || q.boca) && this.dibujarParte(c, i, ce));
    P.partes.forEach((q, i) => q.boca && this.dibujarColgante(c, i, ce));
    P.cuerpos.forEach((q, i) => { const s = this.cuerpos[i]; if (!s.puesto) return; const eje = q.eje || 0; c.save(); c.translate(q.x, q.y + eje); c.rotate(s.g); c.translate(0, -eje); poner(c, s.danada ? { c: s.danada } : q, e, q.ox, q.oy); c.restore(); });
    P.partes.forEach((q, i) => !q.detras && !q.boca && this.dibujarParte(c, i, ce));
    P.numeros.forEach((z, k) => { const n = this.nums[k]; c.save(); c.translate(z.x, z.y + n.y - z.alto * 0.4); c.rotate(z.a + n.g); c.translate(0, z.alto * 0.4); poner(c, z, e, z.cx, z.cy); c.restore(); });
    c.restore();
  }
  dibujarParte(c, i, ce) {
    const p = this.partes[i], q = this.p.partes[i]; if (!p.puesto) return; c.save(); c.translate(q.x, q.y); c.rotate((q.quieta ? 0 : q.a) + p.flojoA + (q.cuelga ? p.cuelga * 0.6 - ce.a : 0)); poner(c, q, this.p.esc, q.ox, q.oy); c.restore(); if (!q.boca) this.dibujarColgante(c, i, ce);
  }
  dibujarColgante(c, i, ce) {
    const p = this.partes[i], q = this.p.partes[i], t = q.punta; if (!p.puesto || !t) return; const f = q.a + p.flojoA;
    c.save(); c.translate(q.x + Math.cos(f) * q.largo, q.y + Math.sin(f) * q.largo); c.rotate(-ce.a + p.cuelga); poner(c, t, this.p.esc, t.ox, t.oy); c.restore();
  }
  dibujarBurbuja(c, p) {
    c.save(); c.globalAlpha = limitar(p.vida * 2, 0, 1) * 0.9; c.translate(p.x, p.y); const g = c.createRadialGradient(-p.w * 0.3, -p.w * 0.35, p.w * 0.1, 0, 0, p.w); g.addColorStop(0, "rgba(255,255,255,.85)"); g.addColorStop(0.45, "rgba(255,244,200,.12)"); g.addColorStop(1, "rgba(255,225,140,.6)"); c.fillStyle = g; c.beginPath(); c.arc(0, 0, p.w, 0, TAU); c.fill(); c.strokeStyle = "rgba(255,250,225,.8)"; c.lineWidth = 1.5; c.stroke(); c.restore();
  }
  dibujarSuelto(c, s) {
    c.save(); c.translate(s.x, s.y); c.rotate(s.a);
    if (s.tipo === "dulce") { const z = dulces[s.i], w = z.w * s.e; c.drawImage(z.c, -w, -w, w * 2, w * 2); }
    else if (s.tipo === "parte") {
      const q = this.p.partes[s.i], e = this.p.esc; if (q.quieta) c.translate(-Math.cos(q.a) * q.cm, -Math.sin(q.a) * q.cm); else c.translate(-q.cm, 0); poner(c, q, e, q.ox, q.oy);
      if (q.boca) { c.fillStyle = "#e9cfa0"; c.beginPath(); c.ellipse(-24, 0, 9, q.boca * 0.9, 0, 0, TAU); c.fill(); c.fillStyle = "#5a3520"; c.beginPath(); c.ellipse(-25, 0, 6, q.boca * 0.74, 0, 0, TAU); c.fill(); }
      if (q.punta) { c.translate(q.largo, 0); c.rotate(-Math.PI / 2); poner(c, q.punta, e, q.punta.ox, q.punta.oy); }
    } else if (s.tipo === "numero") { const z = this.p.numeros[s.i]; poner(c, z, this.p.esc, z.cx, z.cy); }
    else {
      const Q = this.p.cuerpos[s.tipo === "cuerpo" ? s.i : s.c], E = this.cuerpos[s.tipo === "cuerpo" ? s.i : s.c], b = E.danada ? { c: E.danada } : Q;
      if (s.tipo === "cuerpo") poner(c, b, this.p.esc, Q.ox, Q.oy);
      else { c.translate(-s.cx, -s.cy); c.save(); ruta(c, s.pts); c.clip(); poner(c, b, this.p.esc, Q.ox, Q.oy); c.restore(); if (this.p.cuerpos.length === 1) { c.strokeStyle = "#e9cfa0"; c.lineWidth = 5; c.lineJoin = "round"; c.beginPath(); [...s.pts.slice(-2), s.pts[0], ...s.pts.slice(1, 3)].forEach((p) => c.lineTo(...p)); c.stroke(); } }
    }
    c.restore();
  }
  dibujarPalo(c) {
    const { x, y, lado, t } = this.palo, px = lado > 0 ? -130 : 850, py = y + 330, a = Math.atan2(y - py, x - px), l = Math.hypot(x - px, y - py) + 34;
    const k = t < 0.1 ? (1 - (t / 0.1) ** 2) * 0.95 : suave((t - 0.12) / 0.28) * 0.8; c.save(); c.translate(px, py);
    if (t > 0.02 && t < 0.24) { const f = t < 0.1 ? 1 : 1 - (t - 0.1) / 0.14, de = a + lado * 0.95, ha = a + lado * (t < 0.1 ? k : 0); c.globalAlpha = 0.85 * f; c.fillStyle = "#fffdf0"; c.beginPath(); c.arc(0, 0, l, ha, mezclar(ha, de, 0.86), lado < 0); c.arc(0, 0, l * 0.62, mezclar(ha, de, 0.3), ha, lado > 0); c.fill(); c.globalAlpha = 1; } // estela
    c.rotate(a + lado * k); if (t > 0.3) c.globalAlpha = 1 - (t - 0.3) / 0.12;
    c.fillStyle = "#7c4a22"; c.beginPath(); c.roundRect(0, -14, l, 28, 14); c.fill(); c.fillStyle = "#c48a4a"; c.beginPath(); c.roundRect(0, -12, l, 17, 8); c.fill();
    c.save(); c.beginPath(); c.roundRect(0, -14, l, 28, 14); c.clip(); for (let q = l - 20, i = 0; q > l * 0.35; q -= 46, i++) { c.fillStyle = this.colores[i % this.colores.length]; c.beginPath(); c.moveTo(q, -15); c.lineTo(q + 20, -15); c.lineTo(q + 6, 15); c.lineTo(q - 14, 15); c.fill(); } c.restore(); c.restore();
  }
  // Fondo de velocidad detrás de la piñata en el golpe.
  dibujarRafaga(c) {
    const im = this.imp, dura = this.ultimo ? 9 : this.rota ? 0.42 : 0.26; if (!this.golpeEn || im > dura) return;
    const a = this.ultimo ? 1 : limitar((dura - im) / (dura * 0.55), 0, 1), g = this.golpeEn, r = azar(this.lineas + Math.floor(im * 22)), L = 1700, [k1, k2] = [this.colores[0], this.colores[1] || "#ffc21a"];
    c.save(); c.globalAlpha = a; c.translate(g.x, g.y); c.fillStyle = this.ultimo ? "#1a0a14" : oscuro(k1, 0.25); c.fillRect(-L, -L, L * 2, L * 2);
    const n = 26, gi = r() * TAU; for (let i = 0; i < n; i++) { const b = gi + (i * TAU) / n, w = (TAU / n) * r.entre(0.22, 0.5); c.fillStyle = this.ultimo ? (i % 2 ? "#fff6df" : oscuro(k1, 0.1)) : i % 3 ? claro(k2, 0.25) : "#fffdf5"; c.beginPath(); c.moveTo(Math.cos(b) * 60, Math.sin(b) * 60); c.lineTo(Math.cos(b - w) * L, Math.sin(b - w) * L); c.lineTo(Math.cos(b + w) * L, Math.sin(b + w) * L); c.fill(); }
    c.restore();
  }
  // Luz que se escapa por las grietas justo antes de tronar.
  dibujarRayos(c, ce) {
    const k = suave(this.imp / REVIENTA), r = azar(this.lineas); c.save(); c.translate(ce.x, ce.y); c.globalCompositeOperation = "lighter";
    for (let i = 0; i < 15; i++) { const a = r() * TAU + this.imp * r.entre(-0.7, 0.7), w = r.entre(0.03, 0.11) * k, L = 1500 * k * r.entre(0.5, 1), g = c.createRadialGradient(0, 0, 20, 0, 0, L + 30); g.addColorStop(0, "rgba(255,250,215,.95)"); g.addColorStop(1, "rgba(255,190,70,0)"); c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a - w) * L, Math.sin(a - w) * L); c.lineTo(Math.cos(a + w) * L, Math.sin(a + w) * L); c.fill(); }
    const q = 60 + 170 * k, g = c.createRadialGradient(0, 0, 0, 0, 0, q); g.addColorStop(0, `rgba(255,253,235,${0.95 * k})`); g.addColorStop(1, "rgba(255,220,120,0)"); c.fillStyle = g; c.beginPath(); c.arc(0, 0, q, 0, TAU); c.fill(); c.restore();
  }
  dibujarGrito(c) {
    const im = this.imp, dura = this.rota ? 1.05 : 0.6; if (!this.grito || im > dura || im < 0.02) return;
    const g = this.golpeEn, e = im < 0.16 ? 1.7 - 0.7 * suave(im / 0.12) : 1, sale = suave((im - dura + 0.14) / 0.14), tam = this.rota ? 150 : 138;
    const x = this.rota ? 360 : g.x < 360 ? 262 : 458, y = this.rota ? 930 : g.y > 520 ? 330 : 860;
    c.save(); c.translate(x + Math.sin(im * 120) * 5 * (1 - im / dura), y); c.rotate(this.rota ? -0.06 : g.x < 360 ? -0.16 : 0.13); c.transform(1, 0, -0.16, 1, 0, 0); c.scale(e * (1 - sale), e * (1 - sale) * 1.12);
    c.font = `${tam}px Chicle`; c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "miter"; c.miterLimit = 3; const an = c.measureText(this.grito).width, k = Math.min(1, 640 / an); c.scale(k, k);
    c.strokeStyle = "#1a0a14"; c.lineWidth = 40; c.strokeText(this.grito, 6, 8); c.strokeStyle = "#fffdf5"; c.lineWidth = 24; c.strokeText(this.grito, 0, 0); c.strokeStyle = "#d5281f"; c.lineWidth = 9; c.strokeText(this.grito, 0, 0); c.fillStyle = "#ffd21f"; c.fillText(this.grito, 0, 0); c.restore();
  }
  dibujarDestello(c) {
    const g = this.golpeEn, f = this.rota ? 3.2 : 1, k = this.destello, q = (74 + (1 - k) * 60) * f; c.save(); c.translate(g.x, g.y); c.rotate(g.a); c.globalAlpha = Math.min(1, k * 1.6);
    for (const [m, col] of [[1, "#fff6df"], [0.68, "#ffc21a"]]) { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 22; i++) { const a = (i * TAU) / 22, l = q * m * (i % 2 ? 0.52 : 0.86 + 0.2 * Math.sin(i * 5)); c.lineTo(Math.cos(a) * l, Math.sin(a) * l); } c.fill(); } c.restore();
  }
  dibujarCohetes(c) {
    c.save(); c.globalCompositeOperation = "lighter"; c.lineCap = "round";
    for (const f of this.cohetes) {
      if (f.t < 0) { // va subiendo y serpenteando
        const k = 1 + f.t / 0.62; for (let i = 0; i < 9; i++) { const q = k - i * 0.035; if (q < 0) break; const e = 1 - (1 - q) ** 2, x = mezclar(f.x0, f.x, e) + Math.sin(q * 34) * 9 * (1 - q * 0.6), y = mezclar(1060, f.y, e); c.globalAlpha = 0.95 - i * 0.1; c.fillStyle = i ? f.col : "#fffbe6"; c.beginPath(); c.arc(x, y, i ? 5.5 - i * 0.5 : 6.5, 0, TAU); c.fill(); }
        continue;
      }
      const k = 1 - Math.exp(-f.t * 3.4), a = limitar(1.5 - f.t, 0, 1), cae = f.t * f.t * 46; c.strokeStyle = f.col; c.globalAlpha = a; c.lineWidth = 4.5; c.beginPath();
      for (const [an, v, m] of f.ps) { const l = v * k * m, l0 = v * Math.max(0, 1 - Math.exp(-(f.t - 0.13) * 3.4)) * m; c.moveTo(f.x + Math.cos(an) * l0, f.y + Math.sin(an) * l0 + cae * 0.8); c.lineTo(f.x + Math.cos(an) * l, f.y + Math.sin(an) * l + cae); } c.stroke();
      if (f.t < 0.2) { c.globalAlpha = 1 - f.t * 5; c.fillStyle = "#fff"; c.beginPath(); c.arc(f.x, f.y, 30, 0, TAU); c.fill(); }
    }
    c.restore();
  }
  dibujarNuevo(c, conTexto) {
    const t = this.finT;
    this.p.nuevos.forEach((z, i) => { const k = (t - 0.85 - i * 0.13) / 0.5; if (k <= 0) return; const e = rebote(k), q = i - 1.5, y = 640 + Math.sin(t * 2.6 + i * 0.8) * 7; c.save(); c.translate(354 + q * 149, y + q * q * 7); c.rotate(q * 0.05 + (1 - e) * 0.5); c.scale(e, e); poner(c, z, 1.2, z.cx, z.cy); c.restore(); });
    if (conTexto && t > 1.5) { letrero(c, "¡Feliz", 360, 330, 150, rebote((t - 1.5) / 0.45)); letrero(c, "año nuevo!", 360, 460, 150, rebote((t - 1.68) / 0.45)); }
  }
}

// Letras grandes con orilla, para el escenario y el video.
export function letrero(c, texto, x, y, tam, e = 1, color = "#fff3d6") {
  if (e <= 0.02) return; c.save(); c.translate(x, y); c.scale(e, e); c.textAlign = "center"; c.textBaseline = "alphabetic"; c.lineJoin = "round"; do c.font = `${tam}px Chicle`; while (c.measureText(texto).width > 640 && --tam > 20);
  c.strokeStyle = "#3a1026"; c.lineWidth = tam * 0.2; c.strokeText(texto, 0, tam * 0.05); c.lineWidth = tam * 0.13; c.strokeStyle = "#e6157f"; c.strokeText(texto, 0, 0); c.fillStyle = color; c.fillText(texto, 0, 0); c.restore();
}

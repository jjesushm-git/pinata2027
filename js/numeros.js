// Los números del 0 al 9 dibujados a mano (sin letras externas) y sus estilos.
import { TAU, claro, oscuro, luz, variar, azar, lienzo } from "./base.js";

export const ESTILOS_NUMERO = [
  { id: "carton", nombre: "Cartón" },
  { id: "globo", nombre: "Globo" },
  { id: "focos", nombre: "Focos" },
  { id: "neon", nombre: "Neón" },
  { id: "flecos", nombre: "Flecos" },
  { id: "picado", nombre: "Picado" },
  { id: "baston", nombre: "Bastón" },
  { id: "dorado", nombre: "Metal" },
  { id: "talavera", nombre: "Talavera" },
];

// Cada número es una línea que se recorre; caja de 0.64 de ancho por 1 de alto.
const TRAZOS = {
  2: [["M", 0.07, 0.29], ["C", 0.07, -0.02, 0.57, -0.04, 0.57, 0.28], ["C", 0.57, 0.52, 0.22, 0.66, 0.08, 0.93], ["L", 0.59, 0.93]],
  0: [["M", 0.32, 0.07], ["C", 0.68, 0.07, 0.68, 0.93, 0.32, 0.93], ["C", -0.04, 0.93, -0.04, 0.07, 0.32, 0.07]],
  1: [["M", 0.12, 0.27], ["L", 0.36, 0.07], ["L", 0.36, 0.93]],
  3: [["M", 0.09, 0.16], ["C", 0.24, 0.0, 0.55, 0.04, 0.55, 0.26], ["C", 0.55, 0.4, 0.42, 0.47, 0.27, 0.47], ["C", 0.44, 0.47, 0.58, 0.55, 0.58, 0.7], ["C", 0.58, 0.98, 0.2, 1.0, 0.06, 0.82]],
  4: [["M", 0.46, 0.93], ["L", 0.46, 0.07], ["L", 0.05, 0.68], ["L", 0.6, 0.68]],
  5: [["M", 0.54, 0.07], ["L", 0.16, 0.07], ["L", 0.11, 0.46], ["C", 0.28, 0.33, 0.58, 0.4, 0.58, 0.66], ["C", 0.58, 0.97, 0.2, 1.0, 0.06, 0.84]],
  8: [["M", 0.32, 0.46], ["C", 0.02, 0.4, 0.04, 0.07, 0.32, 0.07], ["C", 0.6, 0.07, 0.62, 0.4, 0.32, 0.46], ["C", -0.04, 0.52, -0.02, 0.93, 0.32, 0.93], ["C", 0.66, 0.93, 0.68, 0.52, 0.32, 0.46]],
  9: [["M", 0.58, 0.34], ["C", 0.55, 0.47, 0.44, 0.56, 0.31, 0.56], ["C", 0.17, 0.56, 0.06, 0.47, 0.06, 0.32], ["C", 0.06, 0.17, 0.17, 0.07, 0.32, 0.07], ["C", 0.47, 0.07, 0.58, 0.16, 0.58, 0.34], ["C", 0.58, 0.6, 0.4, 0.84, 0.14, 0.92]],
  6: [["M", 0.5, 0.08], ["C", 0.24, 0.16, 0.06, 0.4, 0.06, 0.66], ["C", 0.06, 0.84, 0.17, 0.93, 0.32, 0.93], ["C", 0.47, 0.93, 0.58, 0.83, 0.58, 0.68], ["C", 0.58, 0.53, 0.47, 0.44, 0.33, 0.44], ["C", 0.2, 0.44, 0.09, 0.53, 0.06, 0.66]],
  7: [["M", 0.06, 0.08], ["L", 0.58, 0.08], ["C", 0.44, 0.34, 0.3, 0.6, 0.25, 0.93]],
};

const cachePuntos = {};
function puntos(d) {
  if (cachePuntos[d]) return cachePuntos[d];
  const crudos = []; let x = 0, y = 0;
  for (const [op, ...v] of TRAZOS[d]) {
    if (op === "M") { [x, y] = v; crudos.push([x, y]); continue; }
    for (let i = 1; i <= 40; i++) {
      const t = i / 40, u = 1 - t;
      if (op === "L") crudos.push([x + (v[0] - x) * t, y + (v[1] - y) * t]);
      else crudos.push([u * u * u * x + 3 * u * u * t * v[0] + 3 * u * t * t * v[2] + t * t * t * v[4], u * u * u * y + 3 * u * u * t * v[1] + 3 * u * t * t * v[3] + t * t * t * v[5]]);
    }
    [x, y] = v.slice(-2);
  }
  return (cachePuntos[d] = crudos);
}

// Puntos a distancias parejas, con la dirección de la línea en cada uno.
function parejos(d, H, paso) {
  const p = puntos(d), largo = [0];
  for (let i = 1; i < p.length; i++) largo.push(largo[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]) * H);
  const total = largo[largo.length - 1], n = Math.max(2, Math.round(total / paso)), out = [];
  const cerrado = +d === 0 || +d === 8;
  for (let k = 0, i = 1; k <= n - (cerrado ? 1 : 0); k++) {
    const s = (total * k) / n;
    while (i < p.length - 1 && largo[i] < s) i++;
    const f = (s - largo[i - 1]) / (largo[i] - largo[i - 1] || 1), a = p[i - 1], b = p[i];
    out.push({ x: (a[0] + (b[0] - a[0]) * f) * H, y: (a[1] + (b[1] - a[1]) * f) * H, ang: Math.atan2(b[1] - a[1], b[0] - a[0]) });
  }
  return out;
}

function trazar(c, d, H, dx = 0, dy = 0) {
  c.beginPath();
  for (const [op, ...v] of TRAZOS[d]) {
    const w = v.map((n, i) => n * H + (i % 2 ? dy : dx));
    if (op === "M") c.moveTo(w[0], w[1]); else if (op === "L") c.lineTo(w[0], w[1]); else c.bezierCurveTo(...w);
  }
  if (+d === 0 || +d === 8) c.closePath();
}

export const ANCHO = 0.64;

// Dibuja el número con su esquina en (0,0) y alto H.
// orilla: color del contorno (si no hay, se escoge solo). grueso: qué tan ancho va el trazo.
export const orillaDe = (color) => (luz(color) > 0.55 ? "#3a1426" : "#fff6df");
export function trazoNumero(c, d, H, ancho) { c.save(); c.lineCap = "round"; c.lineJoin = "round"; c.lineWidth = ancho; trazar(c, d, H); c.stroke(); c.restore(); }
export function dibujarNumero(c, d, H, estilo, color, semilla = 1, orilla = null, grueso = 1) {
  const r = azar(semilla * 97 + d * 13), g = H * 0.225 * grueso;
  const borde = orilla || orillaDe(color);
  const raya = (w, col, dx, dy) => { trazar(c, d, H, dx, dy); c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
  c.save();
  c.lineCap = "round"; c.lineJoin = "round";
  // sombra sobre la piñata
  raya(g * 1.5, "rgba(20,6,16,.28)", H * 0.03, H * 0.07);

  if (estilo === "carton") {
    c.lineCap = "square"; c.lineJoin = "miter"; c.miterLimit = 3;
    const fondo = oscuro(color, 0.5);
    for (let k = 7; k > 0; k--) raya(g * 1.42, fondo, k * H * 0.008, k * H * 0.012);
    raya(g * 1.42, borde); raya(g, color);
    c.lineCap = "butt"; raya(g * 0.16, claro(color, 0.45), -g * 0.26, -g * 0.26);
  } else if (estilo === "globo") {
    raya(g * (orilla ? 1.52 : 1.42), orilla || oscuro(color, 0.55)); raya(g * 1.3, oscuro(color, 0.16)); raya(g * 1.02, color, -g * 0.07, -g * 0.09);
    raya(g * 0.6, claro(color, 0.28), -g * 0.16, -g * 0.2);
    c.setLineDash([H * 0.2, H * 0.13, H * 0.05, H * 0.17]);
    raya(g * 0.17, "rgba(255,255,255,.92)", -g * 0.3, -g * 0.34); c.setLineDash([]);
    for (const p of parejos(d, H, H * 0.11)) { // arruguitas de la orilla
      c.strokeStyle = oscuro(color, 0.42); c.lineWidth = H * 0.008;
      for (const s of [-1, 1]) { const nx = -Math.sin(p.ang) * s, ny = Math.cos(p.ang) * s; c.beginPath(); c.moveTo(p.x + nx * g * 0.63, p.y + ny * g * 0.63); c.lineTo(p.x + nx * g * 0.44, p.y + ny * g * 0.44); c.stroke(); }
    }
  } else if (estilo === "focos") {
    raya(g * 1.6, oscuro(orilla || color, 0.6)); raya(g * 1.42, orilla || (borde === "#fff6df" ? "#ffd98a" : claro(color, 0.5))); raya(g * 1.14, color); raya(g * 0.82, oscuro(color, 0.22));
    for (const p of parejos(d, H, H * 0.142)) {
      const b = g * 0.27, l = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, b * 2.5);
      l.addColorStop(0, "rgba(255,240,180,.85)"); l.addColorStop(1, "rgba(255,200,90,0)");
      c.fillStyle = l; c.beginPath(); c.arc(p.x, p.y, b * 2.5, 0, TAU); c.fill();
      c.fillStyle = "#ffe9a8"; c.beginPath(); c.arc(p.x, p.y, b, 0, TAU); c.fill();
      c.fillStyle = "#fffdf3"; c.beginPath(); c.arc(p.x - b * 0.2, p.y - b * 0.25, b * 0.55, 0, TAU); c.fill();
    }
  } else if (estilo === "neon") {
    raya(g * 1.55, orilla || "#150b18"); raya(g * 1.36, "#2a1730");
    c.save(); c.shadowColor = color; c.shadowBlur = H * 0.16; raya(g * 0.5, color); raya(g * 0.5, color); c.restore();
    raya(g * 0.42, claro(color, 0.3)); raya(g * 0.17, "#ffffff");
  } else if (estilo === "flecos") {
    raya(g * 1.5, borde); raya(g * 1.2, oscuro(color, 0.18));
    for (const p of parejos(d, H, H * 0.034)) {
      c.save(); c.translate(p.x, p.y); c.rotate(p.ang + r.entre(-0.16, 0.16));
      c.fillStyle = variar(color, r, 0.24); const l = g * r.entre(1.2, 1.5);
      c.fillRect(-H * 0.021, -l / 2, H * 0.04, l); c.restore();
    }
    c.setLineDash([H * 0.03, H * 0.03]); raya(g * 0.13, oscuro(color, 0.3)); c.setLineDash([]);
  } else if (estilo === "baston") { // rayas inclinadas de dulce
    raya(g * 1.42, borde); raya(g * 1.12, "#fffaf0"); const L = lienzo(H * 1.3, H * 1.5), y = L.getContext("2d"); y.translate(H * 0.3, H * 0.25); y.lineCap = "round"; y.lineJoin = "round"; trazar(y, d, H); y.lineWidth = g * 1.12; y.strokeStyle = "#000"; y.stroke(); y.globalCompositeOperation = "source-in";
    const paso = H * 0.115; y.beginPath(); for (let k = -6; k < 26; k++) { const px = -H + k * paso * 2; y.moveTo(px, -H * 0.25); y.lineTo(px + paso, -H * 0.25); y.lineTo(px + paso + H * 0.8, H * 1.25); y.lineTo(px + H * 0.8, H * 1.25); y.closePath(); } y.fillStyle = color; y.fill(); c.drawImage(L, -H * 0.3, -H * 0.25);
    raya(g * 0.16, "rgba(255,255,255,.75)", -g * 0.3, -g * 0.32);
  } else if (estilo === "dorado") { // metal pulido
    raya(g * 1.5, borde); const m = c.createLinearGradient(0, 0, H * 0.35, H), o = oscuro(color, 0.45), l = claro(color, 0.72); [[0, l], [0.16, color], [0.32, o], [0.42, l], [0.5, color], [0.68, o], [0.8, l], [1, color]].forEach((q) => m.addColorStop(...q));
    raya(g * 1.22, oscuro(color, 0.5)); raya(g * 1.04, m); raya(g * 0.5, claro(color, 0.12)); raya(g * 0.13, "rgba(255,255,255,.85)", -g * 0.16, -g * 0.16);
  } else if (estilo === "talavera") { // florecitas pintadas a mano
    raya(g * 1.5, borde === "#fff6df" ? oscuro(color, 0.5) : borde); raya(g * 1.22, "#fffaf0"); raya(g * 1.22, "rgba(0,0,0,0)");
    for (const [i, p] of parejos(d, H, H * 0.17).entries()) {
      c.save(); c.translate(p.x, p.y); c.rotate(p.ang + (i % 2) * 0.4); const k = g * 0.36; c.fillStyle = color; for (let q = 0; q < 6; q++) { c.rotate(TAU / 6); c.beginPath(); c.ellipse(k * 0.72, 0, k * 0.52, k * 0.3, 0, 0, TAU); c.fill(); }
      c.fillStyle = "#ffb81c"; c.beginPath(); c.arc(0, 0, k * 0.33, 0, TAU); c.fill(); c.restore();
      c.fillStyle = claro(color, 0.35); for (const q of [-1, 1]) { c.beginPath(); c.arc(p.x + Math.cos(p.ang) * H * 0.085 - Math.sin(p.ang) * q * g * 0.36, p.y + Math.sin(p.ang) * H * 0.085 + Math.cos(p.ang) * q * g * 0.36, g * 0.085, 0, TAU); c.fill(); }
    }
  } else {
    const filo = parejos(d, H, H * 0.075);
    const ondas = (rad, col) => { c.fillStyle = col; for (const p of filo) for (const s of [-1, 1]) { c.beginPath(); c.arc(p.x - Math.sin(p.ang) * s * g * 0.58, p.y + Math.cos(p.ang) * s * g * 0.58, rad, 0, TAU); c.fill(); } };
    raya(g * 1.36, borde); ondas(H * 0.056, borde); raya(g * 1.16, color); ondas(H * 0.036, color);
    const hueco = orilla || (borde === "#fff6df" ? oscuro(color, 0.62) : borde);
    c.fillStyle = hueco;
    parejos(d, H, H * 0.092).forEach((p, i) => {
      c.save(); c.translate(p.x, p.y); c.rotate(p.ang);
      if (i % 2) { const k = H * 0.045; c.beginPath(); c.moveTo(-k * 0.75, 0); c.lineTo(0, -k * 1.25); c.lineTo(k * 0.75, 0); c.lineTo(0, k * 1.25); c.fill(); }
      else for (const s of [-1, 1]) { c.beginPath(); c.arc(0, s * g * 0.27, H * 0.022, 0, TAU); c.fill(); }
      c.restore();
    });
  }
  c.restore();
}

// Catálogo de estilos y dibujo de las piezas de la piñata de picos (bola, picos, puntas) y de los números.
import { TAU, azar, lienzo, claro, oscuro, variar, alfa, limitar } from "./base.js";
import { dibujarNumero, ESTILOS_NUMERO, ANCHO } from "./numeros.js?v=6";
import { VIEJO, NUEVO, cifras } from "./anio.js";

export const R = 150; // radio de la bola, en las unidades del escenario (720 × 1280)
export const ALTO_NUM = 108, PASO_NUM = 73;

export const ESTILOS_PICO = [
  { id: "clasico", nombre: "Clásico", largo: 142, base: 57, curva: 1 },
  { id: "espiral", nombre: "Espiral", largo: 150, base: 50, curva: 0.94 },
  { id: "brillante", nombre: "Brillante", largo: 166, base: 52, curva: 1.08 },
  { id: "lunares", nombre: "Lunares", largo: 124, base: 63, curva: 0.62 },
  { id: "petalos", nombre: "Pétalos", largo: 138, base: 58, curva: 0.86 },
  { id: "listones", nombre: "Listones", largo: 146, base: 55, curva: 0.95 },
  { id: "olas", nombre: "Olas", largo: 140, base: 56, curva: 0.8 },
  { id: "estrellas", nombre: "Estrellas", largo: 148, base: 58, curva: 0.9 },
  { id: "rombos", nombre: "Rombos", largo: 156, base: 54, curva: 1 },
];

export const PALETAS = [
  { nombre: "Feria", bola: ["#e6157f", "#ffc21a", "#00a5b5"], picos: ["#ffc21a", "#e6157f"], puntas: "#00a5b5", numeros: "#fff3d6" },
  { nombre: "Gala", bola: ["#23212b", "#d9a32e", "#23212b"], picos: ["#d9a32e", "#f6e7bd"], puntas: "#d9a32e", numeros: "#f6e7bd" },
  { nombre: "Talavera", bola: ["#1d4fa8", "#f7f4ea", "#2f7fd0"], picos: ["#f7f4ea", "#1d4fa8"], puntas: "#ffb81c", numeros: "#ffb81c" },
  { nombre: "Bugambilia", bola: ["#c4126b", "#f2578f", "#ff9a5c"], picos: ["#f2578f", "#7d1a63"], puntas: "#ff9a5c", numeros: "#fff0e0" },
  { nombre: "Nopal", bola: ["#2c8a4b", "#9ccb3b", "#176352"], picos: ["#9ccb3b", "#2c8a4b"], puntas: "#e6157f", numeros: "#ff5fa2" },
  { nombre: "Chamoy", bola: ["#d5281f", "#ff7a1a", "#7a1f1a"], picos: ["#ff7a1a", "#ffd23f"], puntas: "#a9d534", numeros: "#ffd23f" },
  { nombre: "Tricolor", bola: ["#0c8a4a", "#fbf7ec", "#d8232f"], picos: ["#d8232f", "#fbf7ec"], puntas: "#0c8a4a", numeros: "#0c8a4a" },
  { nombre: "Algodón", bola: ["#ff9ecb", "#fff2b8", "#8fd9f0"], picos: ["#8fd9f0", "#ffffff"], puntas: "#ff9ecb", numeros: "#ff5c9a" },
  { nombre: "Cempasúchil", bola: ["#ff7a00", "#ffb300", "#c2185b"], picos: ["#ffb300", "#ff7a00"], puntas: "#7a1a63", numeros: "#fff6df" },
  { nombre: "Champaña", bola: ["#f3e2bd", "#d8b26a", "#e9a9a0"], picos: ["#d8b26a", "#fff8e8"], puntas: "#e9a9a0", numeros: "#a8742a" },
  { nombre: "Mar", bola: ["#0b6e8f", "#38c6c9", "#f4efdc"], picos: ["#38c6c9", "#0b4f7a"], puntas: "#ff8f5a", numeros: "#fff6df" },
  { nombre: "Uva", bola: ["#5b2a86", "#9b5bc4", "#7fb53b"], picos: ["#9b5bc4", "#e2c6f2"], puntas: "#7fb53b", numeros: "#f4e6a2" },
];
// Las figuras que se pueden escoger; se dibujan en figuras.js.
export const FIGURAS = [
  { id: "picos", nombre: "Con picos" }, { id: "anio", nombre: "Solo el año" }, { id: "pino", nombre: "Pino" }, { id: "reloj", nombre: "Reloj" },
  { id: "uvas", nombre: "Uvas" }, { id: "copa", nombre: "Copa" }, { id: "maleta", nombre: "Maleta" }, { id: "borrego", nombre: "Borreguito" },
];

export const COLORES = ["#e6157f", "#ff5fa2", "#d5281f", "#ff7a1a", "#ffc21a", "#fff3d6", "#9ccb3b", "#2c8a4b", "#00a5b5", "#8fd9f0", "#1d4fa8", "#7a3fb0", "#7a1f1a", "#d9a32e", "#c9ccd6", "#23212b"];

export const DISENO_INICIAL = {
  bola: [...PALETAS[0].bola], picos: [...PALETAS[0].picos], puntas: PALETAS[0].puntas, numeros: Array(4).fill(PALETAS[0].numeros), orilla: null, figura: "picos",
  estiloPico: "clasico", cantidad: 7, estiloNumero: "carton",
};

// Lo que venga guardado se revisa: si algo no sirve, se usa lo inicial.
export function revisarDiseno(d) {
  const b = structuredClone(DISENO_INICIAL), hex = (c) => typeof c === "string" && /^#[0-9a-f]{6}$/i.test(c);
  if (!d || typeof d !== "object") return b;
  for (const k of ["bola", "picos"]) if (Array.isArray(d[k])) b[k] = b[k].map((c, i) => (hex(d[k][i]) ? d[k][i] : c));
  if (hex(d.puntas)) b.puntas = d.puntas;
  if (hex(d.numeros)) b.numeros = Array(4).fill(d.numeros); // así se guardaba antes
  else if (Array.isArray(d.numeros)) b.numeros = b.numeros.map((c, i) => (hex(d.numeros[i]) ? d.numeros[i] : c));
  if (hex(d.orilla)) b.orilla = d.orilla;
  if (FIGURAS.some((f) => f.id === d.figura)) b.figura = d.figura;
  if (ESTILOS_PICO.some((e) => e.id === d.estiloPico)) b.estiloPico = d.estiloPico;
  if (ESTILOS_NUMERO.some((e) => e.id === d.estiloNumero)) b.estiloNumero = d.estiloNumero;
  if ([5, 7, 9].includes(d.cantidad)) b.cantidad = d.cantidad;
  return b;
}

export const coloresDe = (d) => [...new Set([...d.bola, ...d.picos, d.puntas])];
export const angulosDe = (n) => Array.from({ length: n }, (_, i) => -Math.PI / 2 + (TAU * (i + 0.5)) / n);

// ——— Bola de papel crepé ———
export function hacerBola(d, esc) {
  const m = R + 16, c = lienzo(m * 2 * esc, m * 2 * esc), x = c.getContext("2d"), r = azar(41);
  x.scale(esc, esc); x.translate(m, m);
  x.fillStyle = oscuro(d.bola[0], 0.35); x.beginPath(); x.arc(0, 0, R - 2, 0, TAU); x.fill();
  const paso = 11.5, filas = Math.floor((R * 2) / paso);
  for (let f = filas; f >= 0; f--) { // de abajo hacia arriba: cada tira tapa a la de abajo
    const y = -R + f * paso, ancho = Math.sqrt(Math.max(0, R * R - (y + 8) ** 2)) + 2, base = d.bola[Math.floor(f / 2) % 3];
    if (ancho < 26) continue;
    x.fillStyle = oscuro(base, 0.3); x.fillRect(-ancho + 5, y, ancho * 2 - 10, paso + 3);
    for (let px = -ancho; px < ancho; px += 8) {
      x.save(); x.translate(px + 4, y - 2); x.rotate(r.entre(-0.09, 0.09) - (px / R) * 0.16);
      x.fillStyle = variar(base, r, 0.13);
      x.beginPath(); x.roundRect(-4.6, 0, 9.2, paso + r.entre(6, 11), [0, 0, 3, 3]); x.fill(); x.restore();
    }
    x.fillStyle = alfa(claro(base, 0.35), 0.35); x.fillRect(-ancho + 4, y - 2, ancho * 2 - 8, 2);
  }
  x.globalCompositeOperation = "source-atop";
  let g = x.createRadialGradient(-48, -58, 10, -10, -10, R * 1.18);
  g.addColorStop(0, "rgba(255,250,225,.42)"); g.addColorStop(0.42, "rgba(255,250,225,0)"); g.addColorStop(0.7, "rgba(40,5,30,.08)"); g.addColorStop(1, "rgba(30,2,24,.62)");
  x.fillStyle = g; x.fillRect(-m, -m, m * 2, m * 2);
  return { c, m };
}

// ——— Un pico: nace en (0,0) y apunta a +x ———
export function hacerPico(d, est, ang, i, esc) {
  const { largo: L, base: B, curva } = est, mx = 34, my = B + 16;
  const c = lienzo((L + mx + 14) * esc, my * 2 * esc), x = c.getContext("2d"), r = azar(500 + i);
  const [c1, c2] = d.picos, h = (px) => B * Math.pow(limitar(1 - px / L, 0, 1), curva);
  x.scale(esc, esc); x.translate(mx, my);
  const forma = (extra = 0) => {
    x.beginPath(); x.moveTo(-26, -B * 0.93 - extra);
    for (let k = 0; k <= 24; k++) x.lineTo((L * k) / 24, -h((L * k) / 24) - extra * (1 - k / 24));
    for (let k = 24; k >= 0; k--) x.lineTo((L * k) / 24, h((L * k) / 24) + extra * (1 - k / 24));
    x.lineTo(-26, B * 0.93 + extra); x.closePath();
  };
  x.fillStyle = c1; forma(); x.fill();
  const recorte = est.id !== "clasico" && est.id !== "petalos";
  if (recorte) { x.save(); forma(); x.clip(); }

  if (est.id === "clasico") {
    const n = 10;
    for (let k = 0; k <= n; k++) { // flecos de la base a la punta
      const px = -10 + ((L + 4) * k) / n, a = h(Math.max(0, px)) + 2, col = Math.floor(k / 2) % 2 ? c2 : c1;
      for (let py = -a; py < a; py += 8) {
        x.save(); x.translate(px, py + 4); x.rotate(r.entre(-0.1, 0.1) + (py / B) * 0.3);
        x.fillStyle = variar(col, r, 0.14); x.beginPath(); x.roundRect(-r.entre(17, 23), -4.5, 24, 9, 3); x.fill(); x.restore();
      }
    }
  } else if (est.id === "espiral") {
    for (let k = -2; k < 9; k++) {
      const px = k * 25; x.fillStyle = k % 2 ? c1 : c2;
      x.beginPath(); x.moveTo(px, -B - 8); x.quadraticCurveTo(px + 38, 0, px + 24, B + 8); x.lineTo(px + 50, B + 8); x.quadraticCurveTo(px + 63, 0, px + 25, -B - 8); x.fill();
      x.strokeStyle = alfa(oscuro(c2, 0.6), 0.25); x.lineWidth = 1.5; x.stroke();
    }
  } else if (est.id === "brillante") {
    const caras = [[-1, -0.38, claro(c1, 0.3)], [-0.38, 0.2, c2], [0.2, 0.62, oscuro(c1, 0.12)], [0.62, 1, oscuro(c2, 0.34)]];
    for (const [a, b, col] of caras) {
      const g = x.createLinearGradient(-26, 0, L, 0); g.addColorStop(0, oscuro(col, 0.18)); g.addColorStop(0.3, col); g.addColorStop(0.48, claro(col, 0.62)); g.addColorStop(0.6, col); g.addColorStop(1, claro(col, 0.22));
      x.fillStyle = g; x.beginPath(); x.moveTo(-26, a * B * 1.15); x.lineTo(L + 4, 0); x.lineTo(-26, b * B * 1.15); x.fill();
      x.strokeStyle = "rgba(255,255,255,.5)"; x.lineWidth = 1.2; x.beginPath(); x.moveTo(-26, b * B * 1.15); x.lineTo(L + 4, 0); x.stroke();
    }
  } else if (est.id === "lunares") {
    x.fillStyle = c2;
    for (let k = 0; k < 7; k++) for (let j = -3; j <= 3; j++) {
      const px = -8 + k * 23, py = j * 27 + (k % 2 ? 13.5 : 0); x.beginPath(); x.ellipse(px, py, 7.6, 8.4, 0, 0, TAU); x.fill();
    }
  } else if (est.id === "petalos") {
    const n = 8;
    for (let k = n; k >= 0; k--) {
      const px = -14 + ((L - 6) * k) / n, a = h(Math.max(0, px)) + 1, cuantos = Math.max(1, Math.round((a * 2) / 21)), col = k % 2 ? c2 : c1;
      for (let j = 0; j < cuantos; j++) {
        const py = -a + ((j + 0.5) * a * 2) / cuantos;
        x.fillStyle = variar(col, r, 0.1); x.beginPath(); x.ellipse(px + 9, py, 17, Math.max(7, a / cuantos + 3), 0, 0, TAU); x.fill();
        x.strokeStyle = alfa(oscuro(col, 0.7), 0.3); x.lineWidth = 1.4; x.stroke();
      }
    }
  } else if (est.id === "olas") {
    for (let k = 9; k >= 0; k--) { const px = -18 + k * 18; x.fillStyle = k % 3 === 0 ? c2 : k % 3 === 1 ? c1 : claro(c1, 0.4); x.beginPath(); x.moveTo(px - 60, -B - 10); for (let q = 0; q <= 40; q++) { const py = -B - 10 + ((B * 2 + 20) * q) / 40; x.lineTo(px + 9 * Math.sin(q * 0.62), py); } x.lineTo(px - 60, B + 10); x.fill(); x.strokeStyle = alfa(oscuro(c1, 0.6), 0.2); x.lineWidth = 1.5; x.stroke(); }
  } else if (est.id === "estrellas") {
    for (let k = 0; k < 6; k++) for (let j = -2; j <= 2; j++) { const px = -4 + k * 28, py = j * 31 + (k % 2 ? 15.5 : 0); x.fillStyle = c2; x.save(); x.translate(px, py); x.rotate(r.entre(-0.3, 0.3)); x.beginPath(); for (let q = 0; q < 10; q++) { const a = (q * Math.PI) / 5, l = q % 2 ? 4.6 : 11; x.lineTo(Math.cos(a) * l, Math.sin(a) * l); } x.fill(); x.restore(); }
  } else if (est.id === "rombos") {
    for (let k = -1; k < 9; k++) for (let j = -4; j <= 4; j++) { if ((k + j) % 2) continue; const px = k * 21, py = j * 15; x.fillStyle = c2; x.beginPath(); x.moveTo(px - 21, py); x.lineTo(px, py - 15); x.lineTo(px + 21, py); x.lineTo(px, py + 15); x.fill(); x.fillStyle = alfa(c1, 0.75); x.beginPath(); x.arc(px, py, 3.4, 0, TAU); x.fill(); }
  } else {
    const n = 8;
    for (let k = 0; k < n; k++) {
      const a = -1 + (2 * k) / n, b = -1 + (2 * (k + 1)) / n; x.fillStyle = k % 2 ? c2 : c1;
      x.beginPath(); x.moveTo(-26, a * B * 1.1);
      for (let q = 0; q <= 12; q++) x.lineTo((L * q) / 12, a * h((L * q) / 12) * 1.04);
      for (let q = 12; q >= 0; q--) x.lineTo((L * q) / 12, b * h((L * q) / 12) * 1.04);
      x.lineTo(-26, b * B * 1.1); x.fill(); x.strokeStyle = "rgba(255,255,255,.32)"; x.lineWidth = 1; x.stroke();
    }
    for (const px of [18, 52]) { x.fillStyle = d.puntas; x.beginPath(); x.ellipse(px, 0, 5.5, h(px) + 3, 0, 0, TAU); x.fill(); }
  }
  if (recorte) x.restore();

  // Luz: siempre viene de arriba a la izquierda, sin importar hacia dónde apunte el pico.
  x.globalCompositeOperation = "source-atop";
  const l = (nx, ny) => limitar(-0.55 * nx - 0.84 * ny, -1, 1), a1 = l(Math.sin(ang), -Math.cos(ang)), a2 = -a1;
  const g = x.createLinearGradient(0, -B, 0, B), tono = (v) => (v > 0 ? `rgba(255,250,225,${v * 0.34})` : `rgba(30,2,24,${-v * 0.56})`);
  g.addColorStop(0, tono(a1)); g.addColorStop(0.5, "rgba(30,2,24,0)"); g.addColorStop(1, tono(a2)); x.fillStyle = g; x.fillRect(-mx, -my, L + mx + 14, my * 2);
  const s = x.createLinearGradient(-20, 0, 42, 0); s.addColorStop(0, "rgba(30,2,24,.6)"); s.addColorStop(1, "rgba(30,2,24,0)"); x.fillStyle = s; x.fillRect(-mx, -my, 80, my * 2);
  return { c, mx, my };
}

// ——— Adorno de la punta: cuelga hacia abajo desde (0,0) ———
export function hacerPunta(d, est, i, esc) {
  const w = 40, arr = 24, aba = 86, c = lienzo(w * 2 * esc, (arr + aba) * esc), x = c.getContext("2d"), r = azar(900 + i), col = d.puntas;
  x.scale(esc, esc); x.translate(w, arr); x.lineCap = "round";
  const tiras = (n, l, ancho, colores) => {
    for (let k = 0; k < n; k++) {
      const a = ((k + 0.5) / n - 0.5) * 0.9, q = l * r.entre(0.82, 1.08); x.save(); x.rotate(-a);
      x.fillStyle = variar(colores[k % colores.length], r, 0.17); x.beginPath(); x.roundRect(-ancho / 2, 0, ancho, q, [1, 1, 3, 3]); x.fill(); x.restore();
    }
  };
  if (["clasico", "petalos", "olas"].includes(est.id)) {
    tiras(9, 52, 6.5, [col]); tiras(6, 44, 6.5, [claro(col, 0.12)]);
    x.fillStyle = oscuro(col, 0.18); x.beginPath(); x.roundRect(-8, -7, 16, 15, 5); x.fill();
  } else if (est.id === "espiral") {
    for (const [k, cc] of [[-1, col], [1, d.picos[1]], [0, claro(col, 0.22)]]) {
      x.strokeStyle = cc; x.lineWidth = 6; x.beginPath(); x.moveTo(0, 0);
      for (let q = 0; q <= 30; q++) x.lineTo(k * q * 0.42 + Math.sin(q * 0.62 + k) * 6.5, q * (k ? 2.1 : 2.6)); x.stroke();
    }
    x.fillStyle = oscuro(col, 0.12); x.beginPath(); x.arc(0, 0, 8, 0, TAU); x.fill();
  } else if (est.id === "brillante" || est.id === "estrellas") {
    x.fillStyle = col; x.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 5, q = k % 2 ? 9 : 21; x.lineTo(Math.cos(a) * q, Math.sin(a) * q); } x.closePath();
    x.lineJoin = "round"; x.strokeStyle = oscuro(col, 0.3); x.lineWidth = 3; x.stroke(); x.fill();
    x.fillStyle = "rgba(255,255,255,.7)"; x.beginPath(); x.arc(-4, -5, 3.4, 0, TAU); x.fill();
  } else if (est.id === "lunares") {
    for (let k = 0; k < 90; k++) { const a = r() * TAU, q = 19 * Math.sqrt(r()); x.strokeStyle = variar(k < 45 ? oscuro(col, 0.18) : col, r, 0.2); x.lineWidth = 4.4; x.beginPath(); x.moveTo(Math.cos(a) * q * 0.4, Math.sin(a) * q * 0.4); x.lineTo(Math.cos(a) * q, Math.sin(a) * q); x.stroke(); }
  } else {
    tiras(7, 76, 8, [col, d.picos[0], d.picos[1]]); x.fillStyle = oscuro(col, 0.15); x.beginPath(); x.arc(0, 0, 8.5, 0, TAU); x.fill();
  }
  return { c, w, arr };
}

export function hacerNumero(d, n, H, esc, k) {
  const m = H * 0.3, c = lienzo((H * ANCHO + m * 2) * esc, (H + m * 2) * esc), x = c.getContext("2d");
  x.scale(esc, esc); x.translate(m, m); dibujarNumero(x, n, H, d.estiloNumero, d.numeros[k], k + 1, d.orilla);
  return { c, cx: m + (H * ANCHO) / 2, cy: m + H / 2, ancho: H * ANCHO, alto: H };
}
export const numerosViejos = (d, H, esc) => cifras(VIEJO).map((n, i) => hacerNumero(d, n, H, esc, i));
export const numerosNuevos = (d) => cifras(NUEVO).map((n, i) => hacerNumero(d, n, 208, 1.2, i));
export function estiloDePico(d) {
  const est = ESTILOS_PICO.find((e) => e.id === d.estiloPico) || ESTILOS_PICO[0], flaco = d.cantidad === 9 ? 0.82 : d.cantidad === 5 ? 1.14 : 1;
  return { ...est, base: est.base * flaco };
}

export const poner = (c, p, esc, ox, oy) => c.drawImage(p.c, -ox, -oy, p.c.width / esc, p.c.height / esc);

// Muestras chicas para los botones del panel.
export function muestraPico(ctx, w, h, d, id) {
  const est = ESTILOS_PICO.find((e) => e.id === id), esc = 2, p = hacerPico(d, est, -Math.PI / 2, 0, esc), t = hacerPunta(d, est, 0, esc);
  const k = Math.min(h / (est.largo + 52), w / 150);
  ctx.save(); ctx.translate(w / 2, h - 6 * k); ctx.scale(k, k);
  ctx.save(); ctx.rotate(-Math.PI / 2); poner(ctx, p, esc, p.mx, p.my); ctx.restore();
  ctx.translate(0, -est.largo); poner(ctx, t, esc, t.w, t.arr); ctx.restore();
}
export function muestraNumero(ctx, w, h, d, id) {
  const H = h * 0.66, fin = cifras(VIEJO).slice(2);
  ctx.save(); ctx.translate(w / 2 - H * 0.72, (h - H) / 2);
  fin.forEach((n, i) => { ctx.save(); ctx.translate(i * H * 0.82, 0); dibujarNumero(ctx, n, H, id, d.numeros[i + 2], i + 1, d.orilla); ctx.restore(); });
  ctx.restore();
}

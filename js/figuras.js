// Las figuras de la piñata. Cada una se arma con lo mismo, para que golpes, ruptura, capturas y video funcionen igual:
//   cuerpos: lo que se agujera y al final se hace pedazos.   partes: lo que se va cayendo con los golpes.
//   numeros: dónde va el año.   relleno: qué cae (lugares en la lista de dulces de escena.js).
// Para agregar otra: sumarla a FIGURAS en pinata.js y escribir aquí su función en ARMAR.
import { TAU, azar, lienzo, claro, oscuro, variar, alfa, luz } from "./base.js";
import { R, ALTO_NUM, PASO_NUM, angulosDe, estiloDePico, hacerBola, hacerPico, hacerPunta, numerosViejos, numerosNuevos, poner } from "./pinata.js?v=6";
import { trazoNumero, dibujarNumero, ANCHO } from "./numeros.js?v=6";
import { VIEJO, cifras } from "./anio.js";

// Un lienzo que cubre la caja [x0,y0,x1,y1]; ox/oy dicen dónde quedó el (0,0).
function pieza([x0, y0, x1, y1], esc, f) {
  const c = lienzo((x1 - x0) * esc, (y1 - y0) * esc), x = c.getContext("2d"); x.scale(esc, esc); x.translate(-x0, -y0); f(x); return { c, ox: -x0, oy: -y0 };
}
// Viste cualquier silueta con tiras de papel de china. silueta(x) la rellena.
function vestir(x, caja, silueta, colores, { paso = 11.5, grupo = 2, tira = 8, semilla = 41 } = {}) {
  const [x0, y0, x1, y1] = caja.map(Math.round), w = x1 - x0, h = y1 - y0, m = lienzo(w, h), y = m.getContext("2d"), r = azar(semilla);
  y.translate(-x0, -y0); y.fillStyle = y.strokeStyle = "#000"; silueta(y); const px = y.getImageData(0, 0, w, h).data;
  x.save(); x.fillStyle = x.strokeStyle = oscuro(colores[0], 0.35); silueta(x); x.restore();
  for (let f = Math.floor(h / paso); f >= 0; f--) {
    const base = colores[Math.floor(f / grupo) % colores.length], fy = Math.min(h - 1, Math.round((f + 0.65) * paso)); let ini = -1;
    for (let k = 0; k <= w; k++) {
      const hay = k < w && px[(fy * w + k) * 4 + 3] > 120; if (hay && ini < 0) ini = k; if (hay || ini < 0) continue;
      const a = x0 + ini, b = x0 + k, yy = y0 + f * paso; ini = -1; if (b - a < 4) continue;
      x.fillStyle = oscuro(base, 0.3); x.fillRect(a + 2, yy, b - a - 4, paso + 2);
      for (let q = a; q < b; q += tira) { const an = Math.min(tira + 1.2, b - q + 2); x.save(); x.translate(q + an / 2, yy - 2); x.rotate(r.entre(-0.09, 0.09)); x.fillStyle = variar(base, r, 0.13); x.beginPath(); x.roundRect(-an / 2, 0, an, paso + r.entre(4, 8.5), [0, 0, 3, 3]); x.fill(); x.restore(); }
      x.fillStyle = alfa(claro(base, 0.35), 0.35); x.fillRect(a + 2, yy - 2, b - a - 4, 2);
    }
  }
}
// Luz de arriba a la izquierda, solo sobre lo ya pintado.
function sombrear(x, [x0, y0, x1, y1], f = 1) {
  const w = (x1 - x0) / 2, h = (y1 - y0) / 2; x.save(); x.globalCompositeOperation = "source-atop"; x.translate((x0 + x1) / 2, (y0 + y1) / 2); x.scale(w, h);
  const g = x.createRadialGradient(-0.34, -0.42, 0.06, -0.06, -0.06, 1.25); g.addColorStop(0, `rgba(255,250,225,${0.38 * f})`); g.addColorStop(0.42, "rgba(255,250,225,0)"); g.addColorStop(0.7, `rgba(40,5,30,${0.1 * f})`); g.addColorStop(1, `rgba(30,2,24,${0.6 * f})`); x.fillStyle = g; x.fillRect(-1, -1, 2, 2); x.restore();
}
const bolita = (x, a, b, q, col, brillo = 0.75) => { const g = x.createRadialGradient(a - q * 0.35, b - q * 0.4, q * 0.08, a, b, q); g.addColorStop(0, claro(col, brillo)); g.addColorStop(0.38, col); g.addColorStop(1, oscuro(col, 0.42)); x.fillStyle = g; x.beginPath(); x.arc(a, b, q, 0, TAU); x.fill(); };
const estrella = (x, a, b, q, n = 5, dentro = 0.45, giro = -Math.PI / 2) => { x.beginPath(); for (let k = 0; k < n * 2; k++) { const an = giro + (k * Math.PI) / n, l = k % 2 ? q * dentro : q; x.lineTo(a + Math.cos(an) * l, b + Math.sin(an) * l); } x.closePath(); };
// Coloca las cuatro cifras en arco.
const enFila = (sprites, paso, y, arco = 3.6, giro = 0.065, dx = 0) => sprites.map((z, k) => { const q = k - 1.5; return { ...z, x: dx + q * paso, y: y + q * q * arco, a: q * giro }; });
// Una parte colgada en (x,y) hacia el ángulo a; largo es hasta la punta y cm dónde está su peso.
const parte = (p, x, y, a, largo, extra = {}) => ({ ...p, x, y, a, largo, cm: largo * 0.5, ...extra });
const circulo = (q, cx = 0, cy = 0) => (x) => { x.beginPath(); x.arc(cx, cy, q, 0, TAU); x.fill(); };
const ronda = (r, n, ini = 0) => Array.from({ length: n }, (_, k) => { const a = ini + (k * TAU) / n; return [Math.cos(a) * r, Math.sin(a) * r]; });
const cuerpo = (p, x, y, r, puntos, extra = {}) => ({ ...p, x, y, r, puntos, ...extra });

const ARMAR = {
  picos(d, esc) {
    const est = estiloDePico(d), ang = angulosDe(d.cantidad), b = hacerBola(d, esc), base = R - 16;
    const alto = ronda(R * 0.72, 16).filter(([, y]) => Math.abs(y) > R * 0.42);
    return {
      cuerpos: [cuerpo({ c: b.c, ox: b.m, oy: b.m }, 0, 0, R, alto)],
      partes: ang.map((a, i) => { const q = hacerPico(d, est, a, i, esc), t = hacerPunta(d, est, i, esc); return parte({ c: q.c, ox: q.mx, oy: q.my }, Math.cos(a) * base, Math.sin(a) * base, a, est.largo, { cm: est.largo * 0.35, boca: est.base, punta: { c: t.c, ox: t.w, oy: t.arr } }); }),
      minimo: 2, numeros: enFila(numerosViejos(d, ALTO_NUM, esc), PASO_NUM, -6), alcance: R + est.largo + 50, cuerda: R * 0.86,
    };
  },

  anio(d, esc) {
    const H = 212, cs = cifras(VIEJO), caja = [-H * 0.6, -H * 0.76, H * 0.6, H * 0.8], cx = (H * ANCHO) / 2, cy = H / 2;
    const cuerpos = cs.map((n, k) => {
      const p = pieza(caja, esc, (x) => {
        const mover = (y, f) => { y.save(); y.translate(-cx, -cy); f(y); y.restore(); };
        vestir(x, caja, (y) => mover(y, (z) => trazoNumero(z, n, H, H * 0.47)), [d.bola[k % 3], d.bola[(k + 1) % 3], d.bola[(k + 2) % 3]], { semilla: 60 + k });
        sombrear(x, caja, 0.8); mover(x, (z) => dibujarNumero(z, n, H, d.estiloNumero, d.numeros[k], k + 1, d.orilla, 0.82));
      });
      return cuerpo(p, (k % 2 ? 1 : -1) * 103, k < 2 ? -138 : 136, 128, [[-62, -78], [62, -78], [-62, 78], [62, 78], [0, -92], [0, 92]], { cae: true, eje: -110 });
    });
    const est = { id: "clasico" }, colgar = (x, y, i) => { const t = hacerPunta(d, est, i, esc); return parte({ c: t.c, ox: t.w, oy: t.arr }, x, y, Math.PI / 2, 56, { quieta: true, detras: true }); };
    const fijo = pieza([-180, -330, 180, 60], esc, (x) => {
      x.lineCap = "round"; for (const [w, col] of [[8, "#7d5a2b"], [5, "#e3c07c"]]) { x.strokeStyle = col; x.lineWidth = w; x.beginPath(); x.moveTo(0, -322); x.lineTo(-118, -282); x.moveTo(0, -322); x.lineTo(118, -282); for (const s of [-1, 1]) for (const q of [-46, 46]) { x.moveTo(s * 103 + q, -60); x.lineTo(s * 103 + q, 50); } x.stroke(); }
      x.lineWidth = 20; x.strokeStyle = "#7c4a22"; x.beginPath(); x.moveTo(-150, -274); x.lineTo(150, -274); x.stroke(); x.lineWidth = 15; for (let k = 0; k < 10; k++) { x.lineCap = "butt"; x.strokeStyle = [...d.bola, ...d.picos][k % 5]; x.beginPath(); x.moveTo(-150 + k * 30, -274); x.lineTo(-120 + k * 30, -274); x.stroke(); }
    });
    return { cuerpos, partes: [colgar(-150, 262, 0), colgar(-56, 266, 1), colgar(56, 266, 2), colgar(150, 262, 3), colgar(-214, -40, 4), colgar(214, -40, 5)], fijo, minimo: 0, minCuerpos: 2, numeros: [], alcance: 330, cuerda: 322 };
  },

  pino(d, esc) {
    const caja = [-205, -240, 205, 245], pisos = [[-222, -72, 100], [-146, 48, 150], [-46, 172, 196]];
    const c = pieza(caja, esc, (x) => {
      x.fillStyle = "#6b3d1e"; x.fillRect(-26, 150, 52, 50); x.fillStyle = d.picos[1]; x.beginPath(); x.moveTo(-58, 186); x.lineTo(58, 186); x.lineTo(44, 240); x.lineTo(-44, 240); x.fill(); x.fillStyle = oscuro(d.picos[1], 0.25); x.fillRect(-62, 182, 124, 13);
      for (let i = 2; i >= 0; i--) { const [a, b, w] = pisos[i], cj = [-w - 8, a, w + 8, b + 14]; vestir(x, cj, (y) => { y.beginPath(); y.moveTo(0, a); y.quadraticCurveTo(w * 0.42, a + (b - a) * 0.72, w, b); for (let k = 0; k < 6; k++) y.arc(w - (w * 2 * (k + 0.5)) / 6, b, w / 6, 0, Math.PI); y.quadraticCurveTo(-w * 0.42, a + (b - a) * 0.72, 0, a); y.fill(); }, [d.bola[i], d.bola[(i + 1) % 3]], { semilla: 20 + i });
        if (i) { const g = x.createLinearGradient(0, pisos[i - 1][1] - 10, 0, pisos[i - 1][1] + 46); g.addColorStop(0, "rgba(20,2,16,.5)"); g.addColorStop(1, "rgba(20,2,16,0)"); x.save(); x.globalCompositeOperation = "source-atop"; x.fillStyle = g; x.fillRect(-w, pisos[i - 1][1] - 10, w * 2, 56); x.restore(); } }
      sombrear(x, caja, 0.85);
    });
    const esfera = (x, y, i) => { const col = i % 2 ? d.picos[0] : d.picos[1], q = 25; return parte(pieza([-30, -14, 30, 62], esc, (z) => { bolita(z, 0, 30, q, col); z.strokeStyle = claro(col, 0.55); z.lineWidth = 4; z.beginPath(); z.ellipse(0, 30, q - 1, 7, 0, 0.15, Math.PI - 0.15); z.stroke(); z.fillStyle = "#e9c46a"; z.fillRect(-6, 0, 12, 8); z.strokeStyle = "#e9c46a"; z.lineWidth = 2.5; z.beginPath(); z.arc(0, -4, 5, 0, TAU); z.stroke(); }), x, y, Math.PI / 2, 56, { quieta: true, cuelga: true }); };
    const alta = parte(pieza([-62, -62, 62, 62], esc, (x) => { x.lineJoin = "round"; estrella(x, 0, 0, 52); x.fillStyle = d.puntas; x.strokeStyle = oscuro(d.puntas, 0.35); x.lineWidth = 9; x.stroke(); x.fill(); for (let k = 0; k < 5; k++) { x.fillStyle = k % 2 ? "rgba(255,255,255,.3)" : "rgba(40,0,20,.12)"; const a = -Math.PI / 2 + (k * TAU) / 5; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a) * 52, Math.sin(a) * 52); x.lineTo(Math.cos(a + TAU / 10) * 23, Math.sin(a + TAU / 10) * 23); x.fill(); } }), 0, -226, -Math.PI / 2, 40, { quieta: true, cm: 0 });
    return { cuerpos: [cuerpo(c, 0, 0, 212, [[-60, -110], [58, -104], [-104, 26], [104, 26], [-140, 146], [140, 146], [-48, 156], [50, 156], [0, -150]])], partes: [esfera(-92, -70, 0), esfera(92, -70, 1), esfera(-142, 48, 1), esfera(142, 48, 0), esfera(-184, 168, 0), esfera(184, 168, 1), alta], minimo: 1, numeros: enFila(numerosViejos(d, 100, esc), 68, 92, 2.5, 0.05), alcance: 300, cuerda: 250 };
  },

  reloj(d, esc) {
    const Q = 176, caja = [-190, -190, 190, 190];
    const c = pieza(caja, esc, (x) => {
      vestir(x, caja, circulo(Q), d.bola, { semilla: 71 }); sombrear(x, [-Q, -Q, Q, Q]);
      x.fillStyle = oscuro(d.puntas, 0.3); circulo(134)(x); x.fillStyle = d.puntas; circulo(130)(x); const g = x.createRadialGradient(-30, -40, 10, 0, 0, 122); g.addColorStop(0, "#fffdf4"); g.addColorStop(1, "#f6e3b8"); x.fillStyle = g; circulo(119)(x);
      for (let k = 0; k < 12; k++) { x.save(); x.rotate((k * TAU) / 12); x.fillStyle = k % 3 ? d.picos[1] : d.picos[0]; x.strokeStyle = "rgba(58,16,38,.55)"; x.lineWidth = 1.5; x.beginPath(); if (k % 3) x.arc(0, -103, 5, 0, TAU); else { x.moveTo(0, -114); x.lineTo(8, -101); x.lineTo(0, -88); x.lineTo(-8, -101); x.closePath(); } x.fill(); x.stroke(); x.restore(); }
      x.lineCap = "round"; for (const [a, l, w] of [[-0.03, 58, 10], [-0.13, 84, 7]]) { x.save(); x.rotate(a); x.strokeStyle = "#3a1026"; x.lineWidth = w; x.beginPath(); x.moveTo(0, 12); x.lineTo(0, -l); x.stroke(); x.fillStyle = "#3a1026"; x.beginPath(); x.moveTo(-w, -l + 4); x.lineTo(0, -l - 15); x.lineTo(w, -l + 4); x.fill(); x.restore(); } bolita(x, 0, 0, 11, d.picos[0]);
    });
    const campana = (a, i) => parte(pieza([-14, -66, 92, 66], esc, (x) => { const cl = d.picos[i]; x.fillStyle = "#6b4a2a"; x.fillRect(-12, -7, 30, 14); x.fillStyle = cl; x.beginPath(); x.arc(14, 0, 56, -Math.PI / 2, Math.PI / 2); x.closePath(); x.fill(); x.save(); x.clip(); for (let k = 0; k < 6; k++) { x.fillStyle = k % 2 ? claro(cl, 0.32) : oscuro(cl, 0.12); x.fillRect(12 + k * 11, -70, 6, 140); } const s = a < -1.6 ? 1 : 1; const g = x.createRadialGradient(34, -24 * s, 3, 24, 0, 62); g.addColorStop(0, "rgba(255,255,255,.6)"); g.addColorStop(0.4, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(30,2,24,.5)"); x.fillStyle = g; x.fillRect(0, -70, 100, 140); x.restore(); bolita(x, 76, 0, 10, d.puntas); }), Math.cos(a) * 164, Math.sin(a) * 164, a, 78, { detras: true });
    const pata = (a, i) => { const t = hacerPunta(d, { id: "clasico" }, i, esc); return parte(pieza([-14, -22, 84, 22], esc, (x) => { x.fillStyle = "#6b4a2a"; x.beginPath(); x.roundRect(-12, -9, 66, 18, 6); x.fill(); x.fillStyle = "rgba(255,255,255,.18)"; x.fillRect(-10, -7, 60, 5); bolita(x, 62, 0, 18, d.picos[i % 2]); }), Math.cos(a) * 166, Math.sin(a) * 166, a, 70, { detras: true, punta: { c: t.c, ox: t.w, oy: t.arr } }); };
    const fleco = (a, i) => { const t = hacerPunta(d, { id: "listones" }, i, esc); return parte({ c: t.c, ox: t.w, oy: t.arr }, Math.cos(a) * 172, Math.sin(a) * 172, Math.PI / 2, 74, { quieta: true, detras: true, cuelga: true }); };
    const G = Math.PI / 180;
    return { cuerpos: [cuerpo(c, 0, 0, Q, ronda(140, 12, 0.25))], partes: [campana(-128 * G, 0), campana(-52 * G, 1), pata(122 * G, 0), pata(58 * G, 1), fleco(178 * G, 4), fleco(2 * G, 5), fleco(90 * G, 6)], minimo: 1, numeros: enFila(numerosViejos(d, 78, esc), 53, 44, 1.6, 0.04), alcance: 300, cuerda: 172, sonido: "campanadas" };
  },

  uvas(d, esc) {
    const filas = [[-122, 3], [-46, 4], [30, 3], [106, 2]], q = 53, todas = []; filas.forEach(([y, n]) => { for (let k = 0; k < n; k++) todas.push([(k - (n - 1) / 2) * 90, y]); });
    const uva = (x, i, cx = 0, cy = 0) => { const cj = [cx - q - 6, cy - q - 6, cx + q + 6, cy + q + 8]; vestir(x, cj, circulo(q, cx, cy), [d.bola[i % 3], claro(d.bola[i % 3], 0.12)], { paso: 10, grupo: 1, tira: 7, semilla: 80 + i }); };
    const brillo = (x, cx, cy) => { x.save(); x.globalCompositeOperation = "source-atop"; const g = x.createRadialGradient(cx - 18, cy - 22, 3, cx, cy, q + 5); g.addColorStop(0, "rgba(255,252,235,.6)"); g.addColorStop(0.4, "rgba(255,250,225,0)"); g.addColorStop(1, "rgba(30,2,24,.62)"); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, q + 9, 0, TAU); x.fill(); x.restore(); };
    const dentro = [4, 5, 8], c = pieza([-125, -115, 125, 105], esc, (x) => dentro.forEach((k) => { const [a, b] = todas[k], t = pieza([a - 62, b - 62, a + 62, b + 64], esc, (z) => { uva(z, k, a, b); brillo(z, a, b); }); poner(x, t, esc, t.ox, t.oy); }));
    const partes = todas.map(([a, b], k) => [a, b, k]).filter(([, , k]) => !dentro.includes(k)).map(([a, b, k]) => parte(pieza([-62, -62, 62, 64], esc, (x) => { uva(x, k); brillo(x, 0, 0); }), a, b, Math.atan2(b, a), 0, { quieta: true, cm: 0, detras: b < -100 }));
    const rama = parte(pieza([-150, -112, 150, 40], esc, (x) => {
      x.lineCap = "round"; x.strokeStyle = "#7a4b24"; x.lineWidth = 17; x.beginPath(); x.moveTo(0, 28); x.quadraticCurveTo(-6, -40, 0, -100); x.stroke(); x.strokeStyle = "#a56c38"; x.lineWidth = 6; x.beginPath(); x.moveTo(-3, 24); x.quadraticCurveTo(-9, -40, -3, -96); x.stroke();
      for (const s of [-1, 1]) { x.save(); x.scale(s, 1); x.translate(8, -20); x.rotate(-0.12); const hoja = (y) => { y.beginPath(); y.moveTo(0, 0); y.bezierCurveTo(14, -46, 48, -66, 70, -40); y.bezierCurveTo(96, -58, 126, -34, 112, -6); y.bezierCurveTo(130, 14, 104, 40, 76, 28); y.bezierCurveTo(54, 48, 16, 34, 0, 0); }; hoja(x); x.fillStyle = s > 0 ? d.puntas : oscuro(d.puntas, 0.14); x.fill(); x.strokeStyle = oscuro(d.puntas, 0.4); x.lineWidth = 3; x.stroke(); x.beginPath(); for (const [a, b] of [[106, -8], [68, -34], [74, 22]]) { x.moveTo(4, 0); x.quadraticCurveTo(40, b * 0.4, a, b); } x.lineWidth = 2.5; x.strokeStyle = claro(d.puntas, 0.4); x.stroke(); x.restore(); }
    }), 0, -168, -Math.PI / 2, 80, { quieta: true, cm: 20 });
    return { cuerpos: [cuerpo(c, 0, 0, 122, [[-46, -80], [46, -80], [-24, 52], [28, 52], [-74, -40], [74, -40]])], partes: [...partes, rama], porGolpe: 2, minimo: 2, numeros: enFila(numerosViejos(d, 100, esc), 68, -12), alcance: 290, cuerda: 262, relleno: [10, 10, 10, 8, 10, 0, 1, 2] };
  },

  copa(d, esc) {
    const caja = [-172, -176, 172, 116], vaso = (y) => { y.beginPath(); y.moveTo(-158, -140); y.bezierCurveTo(-158, 40, -76, 104, 0, 104); y.bezierCurveTo(76, 104, 158, 40, 158, -140); y.closePath(); y.fill(); };
    const c = pieza(caja, esc, (x) => {
      vestir(x, caja, vaso, d.bola, { semilla: 91 }); sombrear(x, [-160, -170, 160, 110]);
      x.fillStyle = oscuro(d.bola[0], 0.3); x.beginPath(); x.ellipse(0, -140, 160, 27, 0, 0, TAU); x.fill(); x.fillStyle = "#ffe6a3"; x.beginPath(); x.ellipse(0, -138, 148, 20, 0, 0, TAU); x.fill(); x.strokeStyle = d.puntas; x.lineWidth = 8; x.beginPath(); x.ellipse(0, -140, 158, 26, 0, 0, TAU); x.stroke();
      x.strokeStyle = "rgba(255,255,255,.6)"; x.lineWidth = 9; x.lineCap = "round"; x.beginPath(); x.moveTo(-134, -84); x.bezierCurveTo(-130, -20, -108, 24, -84, 48); x.stroke();
    });
    const pie = parte(pieza([-14, -104, 176, 104], esc, (x) => { vestir(x, [-12, -20, 136, 20], (y) => { y.beginPath(); y.roundRect(-10, -14, 140, 28, 8); y.fill(); }, [d.picos[0], d.picos[1]], { paso: 9, tira: 7, semilla: 95 }); bolita(x, 46, 0, 24, d.puntas); x.save(); x.translate(140, 0); x.scale(0.3, 1); vestir(x, [-96, -98, 96, 98], circulo(94), [d.picos[1], d.picos[0]], { paso: 12, semilla: 96 }); x.restore(); const g = x.createLinearGradient(0, -98, 0, 98); g.addColorStop(0, "rgba(30,2,24,.45)"); g.addColorStop(0.55, "rgba(255,250,225,.1)"); g.addColorStop(1, "rgba(255,250,225,.3)"); x.globalCompositeOperation = "source-atop"; x.fillStyle = g; x.fillRect(-14, -104, 190, 208); }), 0, 98, Math.PI / 2, 168, { detras: true, cm: 100 });
    const burbuja = (x, y, q, i) => parte(pieza([-q - 4, -q - 4, q + 4, q + 4], esc, (z) => { bolita(z, 0, 0, q, [d.picos[0], d.picos[1], d.puntas][i % 3], 0.85); z.fillStyle = "rgba(255,255,255,.8)"; z.beginPath(); z.ellipse(-q * 0.35, -q * 0.42, q * 0.2, q * 0.12, -0.6, 0, TAU); z.fill(); }), x, y, -Math.PI / 2, 0, { quieta: true, cm: 0, detras: i > 3 });
    const mono = parte(pieza([-66, -40, 66, 74], esc, (x) => { for (const s of [-1, 1]) { x.save(); x.scale(s, 1); x.fillStyle = oscuro(d.puntas, 0.2); x.beginPath(); x.moveTo(4, 4); x.lineTo(34, 70); x.lineTo(16, 62); x.lineTo(2, 72); x.fill(); x.fillStyle = d.puntas; x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(24, -44, 62, -36, 60, -2); x.bezierCurveTo(60, 30, 24, 32, 0, 0); x.fill(); x.strokeStyle = oscuro(d.puntas, 0.4); x.lineWidth = 3; x.stroke(); x.restore(); } bolita(x, 0, 0, 13, claro(d.puntas, 0.2)); }), 0, 118, Math.PI / 2, 40, { quieta: true, cm: 10 });
    return { cuerpos: [cuerpo(c, 0, 0, 176, [[-108, -96], [108, -96], [0, -104], [-92, 22], [92, 22], [-34, 70], [36, 70]])], partes: [burbuja(-106, -164, 27, 0), burbuja(-48, -178, 34, 1), burbuja(22, -172, 28, 2), burbuja(84, -174, 33, 3), burbuja(-14, -206, 24, 4), burbuja(52, -210, 20, 5), mono, pie], minimo: 1, numeros: enFila(numerosViejos(d, 104, esc), 71, -46), alcance: 300, cuerda: 222, burbujas: true, relleno: [8, 8, 10, 0, 1, 2, 3, 4] };
  },

  maleta(d, esc) {
    const caja = [-196, -122, 196, 158], sil = (y) => { y.beginPath(); y.roundRect(-184, -112, 368, 260, 36); y.fill(); };
    const c = pieza(caja, esc, (x) => {
      vestir(x, caja, sil, d.bola, { semilla: 101 }); sombrear(x, [-190, -118, 190, 152]);
      for (const px of [-118, 118]) { x.fillStyle = oscuro(d.picos[0], 0.3); x.fillRect(px - 19, -114, 38, 266); x.fillStyle = d.picos[0]; x.fillRect(px - 16, -114, 32, 266); x.fillStyle = "rgba(255,255,255,.25)"; x.fillRect(px - 13, -114, 5, 266); x.setLineDash([8, 6]); x.strokeStyle = claro(d.picos[0], 0.55); x.lineWidth = 2; for (const q of [-11, 11]) { x.beginPath(); x.moveTo(px + q, -110); x.lineTo(px + q, 148); x.stroke(); } x.setLineDash([]); x.fillStyle = "#c9952f"; x.beginPath(); x.roundRect(px - 24, -84, 48, 32, 6); x.fill(); x.fillStyle = oscuro(d.picos[0], 0.2); x.fillRect(px - 13, -76, 26, 16); x.fillStyle = "#ffe7a6"; x.fillRect(px - 3, -80, 6, 24); }
      // calcomanías de viaje
      x.save(); x.translate(-30, 104); x.rotate(-0.2); x.fillStyle = "#fffaf0"; circulo(27)(x); x.fillStyle = d.puntas; circulo(22)(x); x.fillStyle = "#fffaf0"; x.rotate(-0.5); avion(x, 0, 0, 17); x.restore();
      x.save(); x.translate(44, 108); x.rotate(0.14); x.fillStyle = "#fffaf0"; x.fillRect(-30, -19, 60, 38); x.fillStyle = d.picos[1]; x.fillRect(-26, -15, 52, 30); x.fillStyle = "#fffaf0"; estrella(x, 0, 1, 12); x.fill(); x.restore();
    });
    const asa = parte(pieza([-14, -84, 74, 84], esc, (x) => { x.lineCap = "round"; x.lineJoin = "round"; for (const [w, col] of [[28, oscuro(d.puntas, 0.35)], [21, d.puntas], [6, claro(d.puntas, 0.45)]]) { x.strokeStyle = col; x.lineWidth = w; x.beginPath(); x.moveTo(0, -62); x.quadraticCurveTo(52, -62, 52, -30); x.lineTo(52, 30); x.quadraticCurveTo(52, 62, 0, 62); x.stroke(); } }), 0, -106, -Math.PI / 2, 58, { detras: true });
    const rueda = (px, i) => parte(pieza([-12, -30, 60, 30], esc, (x) => { x.fillStyle = "#5a5a66"; x.fillRect(-10, -12, 30, 24); bolita(x, 30, 0, 26, "#33313c", 0.4); bolita(x, 30, 0, 12, d.picos[1]); }), px, 146, Math.PI / 2, 54, { detras: true });
    const esquina = (sx, sy) => parte(pieza([-74, -74, 74, 74], esc, (x) => { x.beginPath(); x.moveTo(-sx * 52, sy * 24); x.lineTo(-sx * 52 + sx * 40, sy * 24); x.quadraticCurveTo(sx * 24, sy * 24, sx * 24, -sy * 12); x.lineTo(sx * 24, -sy * 52); x.quadraticCurveTo(-sx * 40, -sy * 40, -sx * 52, sy * 24); x.fillStyle = d.picos[1]; x.fill(); x.strokeStyle = oscuro(d.picos[1], 0.35); x.lineWidth = 4; x.stroke(); for (const [a, b] of [[-26, 10], [10, 10], [10, -26]]) bolita(x, sx * a, sy * b, 5, "#e9c46a"); }), sx * 162, sy > 0 ? 126 : -90, Math.atan2(sy, sx), 0, { quieta: true, cm: 0 });
    const t = parte(pieza([-34, -10, 34, 96], esc, (x) => { x.strokeStyle = "#e3c07c"; x.lineWidth = 4; x.beginPath(); x.moveTo(0, 0); x.lineTo(0, 26); x.stroke(); x.fillStyle = "#fffaf0"; x.beginPath(); x.moveTo(-16, 22); x.lineTo(16, 22); x.lineTo(27, 38); x.lineTo(27, 92); x.lineTo(-27, 92); x.lineTo(-27, 38); x.fill(); x.strokeStyle = d.puntas; x.lineWidth = 4; x.stroke(); x.fillStyle = d.picos[0]; avion(x, 0, 64, 18); }), 62, -112, Math.PI / 2, 80, { quieta: true, cuelga: true });
    return { cuerpos: [cuerpo(c, 0, 0, 212, [[-60, -78], [60, -78], [0, -82], [-156, 20], [156, 20], [-76, 96], [82, 96], [0, 100]])], partes: [asa, rueda(-112, 0), rueda(112, 1), esquina(-1, -1), esquina(1, -1), esquina(-1, 1), esquina(1, 1), t], minimo: 1, numeros: enFila(numerosViejos(d, 116, esc), 80, 14, 2.4, 0.045), alcance: 300, cuerda: 160, relleno: [12, 12, 12, 0, 1, 2, 5, 8] };
  },

  borrego(d, esc) {
    const caja = [-196, -152, 196, 142], nubes = [[0, 0, 118]]; for (let k = 0; k < 13; k++) { const a = (k * TAU) / 13; nubes.push([Math.cos(a) * 132, Math.sin(a) * 86, 50]); }
    const c = pieza(caja, esc, (x) => {
      const r = azar(111); for (const [a, b, q] of nubes) { x.fillStyle = oscuro(d.bola[0], 0.3); circulo(q, a, b)(x); }
      const m = lienzo(392, 294), y = m.getContext("2d"); y.translate(196, 152); y.fillStyle = "#000"; for (const [a, b, q] of nubes) circulo(q, a, b)(y); const px = y.getImageData(0, 0, 392, 294).data;
      for (let f = 0, fy = -132; fy < 136; f++, fy += 20) for (let fx = -190 + (f % 2) * 13; fx < 192; fx += 26) { // chinos de lana, en espiral
        if (!(px[((Math.round(fy) + 152) * 392 + Math.round(fx) + 196) * 4 + 3] > 0)) continue; const base = d.bola[f % 3], q = r.entre(16, 19); x.fillStyle = variar(base, r, 0.09); circulo(q, fx, fy)(x); x.strokeStyle = alfa(oscuro(base, 0.55), 0.55); x.lineWidth = 2.6; x.beginPath(); const g = r() * TAU; for (let k = 0; k < 22; k++) { const an = g + k * 0.52, l = 2 + k * 0.6; x.lineTo(fx + Math.cos(an) * l, fy + Math.sin(an) * l); } x.stroke(); }
      sombrear(x, [-188, -142, 188, 140], 0.95);
    });
    const piel = d.picos[0], cabeza = parte(pieza([-96, -92, 84, 96], esc, (x) => {
      for (const s of [-1, 1]) { x.save(); x.translate(s * 46 - 4, -22); x.rotate(s * 0.5); x.fillStyle = oscuro(piel, 0.2); x.beginPath(); x.ellipse(s * 18, 6, 31, 15, 0, 0, TAU); x.fill(); x.fillStyle = claro(d.picos[1], 0.25); x.beginPath(); x.ellipse(s * 18, 7, 19, 8, 0, 0, TAU); x.fill(); x.restore(); }
      const cara = (y) => { y.beginPath(); y.ellipse(-4, 14, 50, 64, 0, 0, TAU); y.fill(); }; vestir(x, [-58, -54, 50, 84], cara, [piel, claro(piel, 0.1)], { paso: 10, tira: 7, semilla: 115 }); sombrear(x, [-60, -58, 52, 84], 0.8);
      for (const [a, b, q] of [[-34, -44, 21], [-6, -56, 24], [24, -44, 21], [-18, -30, 17], [10, -32, 17]]) { x.fillStyle = d.bola[1]; circulo(q, a, b)(x); x.strokeStyle = alfa(oscuro(d.bola[1], 0.55), 0.5); x.lineWidth = 2.6; x.beginPath(); for (let k = 0; k < 20; k++) x.lineTo(a + Math.cos(k * 0.55) * k * 0.7, b + Math.sin(k * 0.55) * k * 0.7); x.stroke(); }
      const ojo = luz(piel) > 0.45 ? "#2a0d1c" : "#fffaf0"; for (const s of [-1, 1]) { x.fillStyle = "#fffaf0"; x.beginPath(); x.ellipse(-4 + s * 19, 8, 11, 13, 0, 0, TAU); x.fill(); x.fillStyle = "#2a0d1c"; circulo(7, -6 + s * 19, 10)(x); x.fillStyle = "#fff"; circulo(2.6, -9 + s * 19, 7)(x); x.fillStyle = "rgba(255,90,140,.45)"; circulo(9, -4 + s * 32, 32)(x); }
      x.fillStyle = x.strokeStyle = ojo; x.lineWidth = 4; x.lineCap = "round"; x.beginPath(); x.ellipse(-4, 38, 10, 6.5, 0, 0, TAU); x.fill(); x.beginPath(); x.moveTo(-4, 44); x.lineTo(-4, 52); x.moveTo(-18, 52); x.quadraticCurveTo(-11, 62, -4, 52); x.quadraticCurveTo(3, 62, 10, 52); x.stroke();
    }), -178, -62, Math.PI, 30, { quieta: true, cm: 0 });
    const pata = (px, py, i) => parte(pieza([-14, -26, 100, 26], esc, (x) => { vestir(x, [-12, -20, 72, 20], (y) => { y.beginPath(); y.roundRect(-10, -18, 82, 36, 8); y.fill(); }, [oscuro(piel, 0.08), piel], { paso: 9, tira: 7, semilla: 120 + i }); x.fillStyle = oscuro(d.picos[1], 0.15); x.beginPath(); x.roundRect(66, -21, 26, 42, 7); x.fill(); x.fillStyle = "rgba(30,2,24,.28)"; x.fillRect(-12, 4, 104, 18); }), px, py, Math.PI / 2, 92, { detras: true });
    const cola = parte(pieza([-24, -32, 52, 32], esc, (x) => { for (const [a, b, q] of [[0, 0, 20], [20, -8, 20], [28, 10, 17]]) { x.fillStyle = d.bola[2]; circulo(q, a, b)(x); x.strokeStyle = alfa(oscuro(d.bola[2], 0.5), 0.5); x.lineWidth = 2.4; x.stroke(); } }), 178, -34, 0, 34, { detras: true });
    const moneda = parte(pieza([-34, -14, 34, 74], esc, (x) => { x.strokeStyle = d.picos[1]; x.lineWidth = 6; x.beginPath(); x.moveTo(-26, -8); x.quadraticCurveTo(0, 14, 26, -8); x.stroke(); bolita(x, 0, 38, 31, d.puntas, 0.6); x.strokeStyle = oscuro(d.puntas, 0.35); x.lineWidth = 3; x.beginPath(); x.arc(0, 38, 24, 0, TAU); x.stroke(); x.fillStyle = oscuro(d.puntas, 0.5); x.font = "700 36px Rubik, sans-serif"; x.textAlign = "center"; x.fillText("$", 0, 51); }), -150, 34, Math.PI / 2, 66, { quieta: true, cuelga: true });
    return { cuerpos: [cuerpo(c, 0, 0, 190, [[-60, -96], [30, -100], [104, -76], [-94, 84], [0, 100], [90, 84], [150, 26]])], partes: [pata(-104, 100, 0), pata(-44, 116, 1), pata(58, 116, 2), pata(116, 98, 3), cola, cabeza, moneda], minimo: 1, numeros: enFila(numerosViejos(d, 106, esc), 72, 4, 3, 0.055, 26), alcance: 310, cuerda: 122, relleno: [11, 11, 11, 11, 0, 1, 2, 5] };
  },
};
export function avion(x, a, b, q) { x.save(); x.translate(a, b); x.scale(q / 20, q / 20); x.beginPath(); x.moveTo(0, -20); x.quadraticCurveTo(4, -14, 4, -6); x.lineTo(20, 5); x.lineTo(20, 9); x.lineTo(4, 5); x.lineTo(3, 13); x.lineTo(9, 18); x.lineTo(9, 20); x.lineTo(0, 18); x.lineTo(-9, 20); x.lineTo(-9, 18); x.lineTo(-3, 13); x.lineTo(-4, 5); x.lineTo(-20, 9); x.lineTo(-20, 5); x.lineTo(-4, -6); x.quadraticCurveTo(-4, -14, 0, -20); x.fill(); x.restore(); }

export function hacerPiezas(d, esc = 1.5) { return { esc, figura: d.figura, relleno: null, ...(ARMAR[d.figura] || ARMAR.picos)(d, esc), nuevos: numerosNuevos(d) }; }

// Dibuja la figura quieta (muestras del panel, ícono).
export function dibujarQuieta(x, P, conNumeros = true) {
  const e = P.esc, pon = (q) => poner(x, q, e, q.ox, q.oy);
  const una = (q) => { x.save(); x.translate(q.x, q.y); if (!q.quieta) x.rotate(q.a); pon(q); x.restore(); if (q.punta) { x.save(); x.translate(q.x + Math.cos(q.a) * q.largo, q.y + Math.sin(q.a) * q.largo); pon(q.punta); x.restore(); } };
  if (P.fijo) pon(P.fijo); P.partes.filter((q) => q.detras || q.boca).forEach(una); P.cuerpos.forEach((q) => { x.save(); x.translate(q.x, q.y); pon(q); x.restore(); }); P.partes.filter((q) => !q.detras && !q.boca).forEach(una);
  if (conNumeros) P.numeros.forEach((z) => { x.save(); x.translate(z.x, z.y); x.rotate(z.a); poner(x, z, e, z.cx, z.cy); x.restore(); });
}
export function muestraFigura(ctx, w, h, d, id) {
  const P = (ARMAR[id] || ARMAR.picos)({ ...d }, 0.7); P.esc = 0.7; const k = Math.min(w / 640, h / 640); ctx.save(); ctx.translate(w / 2, h / 2 + 4); ctx.scale(k, k); dibujarQuieta(ctx, P); ctx.restore();
}

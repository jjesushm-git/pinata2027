// Sonidos y música hechos con números, sin archivos: sirven para el juego y para el video.
import { TAU, azar } from "./base.js";
export const HZ = 44100;

class Pista {
  constructor(seg) { this.n = Math.ceil(seg * HZ); this.i = new Float32Array(this.n); this.d = new Float32Array(this.n); }
  poner(t, dur, vol, lado, f) { // f(tiempo, muestra) → valor
    const a = Math.floor(t * HZ), n = Math.floor(dur * HZ), l = vol * Math.min(1, 1 - lado), r = vol * Math.min(1, 1 + lado);
    for (let k = 0; k < n; k++) { const j = a + k; if (j < 0) continue; if (j >= this.n) break; const v = f(k / HZ, k); this.i[j] += v * l; this.d[j] += v * r; }
  }
}
const ruido = (s) => { const r = azar(s); return () => r() * 2 - 1; };

// Golpe estilo anime: latigazo seco, doble chasquido, puñetazo grave y cola que retumba.
function palazo(p, t, fuerza, s, tono = 1) {
  const r = ruido(s), q = azar(s + 1); let fase = 0, a1 = 0, a2 = 0, c1 = 0, r1 = 0, r2 = 0;
  p.poner(t, 0.46, 0.9 * fuerza, 0, (u) => { fase += (TAU * (44 + 210 * tono * Math.exp(-u * 24))) / HZ; return Math.tanh(Math.sin(fase) * 2.8 * Math.exp(-u * 8.5)); });
  for (const [d, v] of [[0, 1], [0.026, 0.72]]) p.poner(t + d, 0.09, 0.95 * fuerza * v, d ? 0.2 : -0.2, (u) => { const n = r(); a1 += (n - a1) * 0.62; a2 += (a1 - a2) * 0.16; return Math.tanh((a1 - a2) * 5 * Math.exp(-u * 46)); });
  p.poner(t, 0.2, 0.34 * fuerza, 0, (u) => { c1 += (TAU * (2600 * tono * Math.exp(-u * 20) + 500)) / HZ; return Math.sin(c1) * Math.exp(-u * 32); }); // "¡ziu!"
  p.poner(t + 0.03, 0.6, 0.42 * fuerza, 0, (u) => { const n = r(); r1 += (n - r1) * 0.13; r2 += (r1 - r2) * 0.02; return (r1 - r2) * 2.4 * Math.exp(-u * 6) * Math.min(1, u * 60); });
  for (let k = 0; k < 8; k++) { let h = 0; const d = q.entre(0.03, 0.2); p.poner(t + d, 0.05, 0.3 * fuerza * q.entre(0.4, 1), q.entre(-0.6, 0.6), (u) => { const v = r(); h += (v - h) * 0.45; return (v - h) * Math.exp(-u * 95); }); } // cartón
}
// Palo cortando el aire: sube rapidísimo.
function silbo(p, t) { const r = ruido(9); let b = 0, g = 0; p.poner(t, 0.14, 0.85, 0, (u) => { const k = u / 0.14, c = 0.05 + 0.6 * k * k; b += (r() - b) * c; g += (b - g) * c * 0.5; return (b - g) * 2.2 * k * k * (k > 0.93 ? (1 - k) / 0.07 : 1); }); }
// Último: golpe, un instante de tensión que sube y ¡explosión!
export const ESPERA = 0.34;
function romper(p, t, s) {
  palazo(p, t, 1.1, s, 1.25); let f1 = 0, f2 = 0; p.poner(t + 0.05, ESPERA - 0.06, 0.24, 0, (u) => { const k = u / (ESPERA - 0.06); f1 += (TAU * (420 + 2600 * k * k)) / HZ; f2 += (TAU * (633 + 3910 * k * k)) / HZ; return (Math.sin(f1) + 0.6 * Math.sin(f2)) * (0.25 + 0.75 * k); });
  t += ESPERA; const q = azar(s + 7), r = ruido(s + 3); let b = 0, g = 0, fase = 0;
  p.poner(t, 1.5, 1, 0, (u) => { fase += (TAU * (30 + 130 * Math.exp(-u * 9))) / HZ; return Math.tanh(Math.sin(fase) * 3.2 * Math.exp(-u * 3.1)); });
  p.poner(t, 1.6, 1, 0, (u) => { b += (r() - b) * (0.05 + 0.6 * Math.exp(-u * 7)); g += (b - g) * 0.01; return Math.tanh((b - g) * 4 * Math.exp(-u * 3.4)); });
  palazo(p, t, 0.9, s + 50, 0.8);
  for (let k = 0; k < 52; k++) { const d = q.entre(0.3, 2), f = q.entre(900, 3600), a = q.entre(0.05, 0.16); p.poner(t + d, 0.05, a, q.entre(-0.8, 0.8), (u) => Math.sin(TAU * f * u) * Math.exp(-u * 90)); } // dulces al piso
}
const nota = (m) => 440 * 2 ** ((m - 69) / 12);
const marimba = (p, t, m, v, l = 0) => { const f = nota(m); p.poner(t, 0.42, v, l, (u) => (Math.sin(TAU * f * u) + 0.32 * Math.sin(TAU * f * 3.93 * u) * Math.exp(-u * 26)) * Math.exp(-u * 9) * Math.min(1, u * 500)); };
const bajo = (p, t, m, v) => { const f = nota(m); p.poner(t, 0.36, v, 0, (u) => (Math.sin(TAU * f * u) + 0.35 * Math.sin(TAU * 2 * f * u)) * Math.exp(-u * 5.5) * Math.min(1, u * 300)); };
const trompeta = (p, t, m, dur, v, l) => { const f = nota(m); let fase = 0; p.poner(t, dur + 0.09, v, l, (u) => { fase += (f * (1 + 0.006 * Math.sin(TAU * 5.6 * u) * Math.min(1, u * 4))) / HZ; const e = Math.min(1, u * 45) * (u > dur ? 1 - (u - dur) / 0.09 : 1); let s = 0; for (let k = 1; k < 8; k++) s += Math.sin(TAU * fase * k) * (k < 3 ? 0.6 : 0.9 / k); return s * 0.42 * e; }); };
// Campanitas y cascabeles navideños.
const campana = (p, t, m, v, l = 0) => { const f = nota(m); p.poner(t, 0.9, v, l, (u) => (Math.sin(TAU * f * u) * Math.exp(-u * 4.5) + 0.5 * Math.sin(TAU * f * 2.76 * u) * Math.exp(-u * 11) + 0.22 * Math.sin(TAU * f * 5.4 * u) * Math.exp(-u * 24)) * Math.min(1, u * 900)); };
const cascabel = (p, t, v, s = 1) => { const r = ruido(70 + s); let h = 0; p.poner(t, 0.13, v, 0.3, (u) => { const x = r(); h += (x - h) * 0.35; return ((x - h) * 0.55 + 0.3 * Math.sin(TAU * 5210 * u) + 0.26 * Math.sin(TAU * 6730 * u) + 0.22 * Math.sin(TAU * 8090 * u)) * Math.exp(-u * 30) * Math.min(1, u * 260); }); };
const caja = (p, t, v) => { const r = ruido(33); p.poner(t, 0.12, v, -0.1, (u) => (r() * 0.7 + Math.sin(TAU * 190 * u) * 0.5) * Math.exp(-u * 34)); };
const cohete = (p, t, v, l, s) => { const r = ruido(s), q = azar(s); let b = 0; p.poner(t, 0.8, v, l, (u) => { b += (r() - b) * 0.09; return b * 2.2 * Math.exp(-u * 6.5) + (q() < 0.012 ? r() * 0.5 * Math.exp(-u * 2.6) : 0); }); };

// Dos villancicos tradicionales de dominio público, con arreglo propio. Notas: [tiempo, nota, duración], en tiempos.
const DO = [48, 64, 67, 72], FA = [53, 65, 69, 72], RE = [50, 66, 69, 72], SOL = [55, 62, 67, 71], MI = [52, 64, 68, 71], LAm = [57, 64, 69, 72];
// "Jingle Bells" (J. Pierpont, 1857): un compás de cuatro tiempos por segundo, así cada palazo cae a tiempo.
const JINGLE = [
  [DO, [0, 76, 1], [1, 76, 1], [2, 76, 2]], [DO, [0, 76, 1], [1, 76, 1], [2, 76, 2]], [DO, [0, 76, 1], [1, 79, 1], [2, 72, 1.5], [3.5, 74, 0.5]], [DO, [0, 76, 3.6]],
  [FA, [0, 77, 1], [1, 77, 1], [2, 77, 1.5], [3.5, 77, 0.5]], [DO, [0, 77, 1], [1, 76, 1], [2, 76, 1], [3, 76, 0.5], [3.5, 76, 0.5]], [RE, [0, 76, 1], [1, 74, 1], [2, 74, 1], [3, 76, 1]], [SOL, [0, 74, 2], [2, 79, 2]],
];
// Segunda voz: la nota del acorde que queda justo debajo.
const segunda = (a, m) => { let n = m - 3; while (!a.some((x) => (x - n) % 12 === 0)) n--; return n; };
function jingle(p, t, k) {
  const [a, ...mel] = JINGLE[k % 8], q = 0.25;
  for (const [b, m, l] of mel) { campana(p, t + b * q, m + 12, 0.17, -0.2); trompeta(p, t + b * q, m, l * q * 0.8, 0.1, 0.25); if (l >= 1) trompeta(p, t + b * q, segunda(a, m), l * q * 0.8, 0.055, -0.3); }
  bajo(p, t, a[0] - 12, 0.4); bajo(p, t + 0.5, a[0] - 5, 0.34);
  for (const b of [1, 3]) { for (const m of a.slice(1)) marimba(p, t + b * q, m, 0.085, -0.3); caja(p, t + b * q, 0.17); }
  for (let i = 0; i < 8; i++) cascabel(p, t + i * q * 0.5, i % 2 ? 0.1 : 0.2, i);
}
// "We Wish You a Merry Christmas" (tradicional inglesa), que cierra deseando feliz año nuevo. Compás de tres.
const DESEO = [
  [DO, [0, 72, 1], [1, 72, 0.5], [1.5, 74, 0.5], [2, 72, 0.5], [2.5, 71, 0.5]], [FA, [0, 69, 1], [1, 69, 1], [2, 69, 1]], [RE, [0, 74, 1], [1, 74, 0.5], [1.5, 76, 0.5], [2, 74, 0.5], [2.5, 72, 0.5]], [SOL, [0, 71, 1], [1, 67, 1], [2, 67, 1]],
  [MI, [0, 76, 1], [1, 76, 0.5], [1.5, 77, 0.5], [2, 76, 0.5], [2.5, 74, 0.5]], [LAm, [0, 72, 1], [1, 69, 1], [2, 67, 0.5], [2.5, 67, 0.5]], [FA, [0, 69, 1], [1, 74, 1], [2, 71, 1]], [DO, [0, 72, 2]],
];
function deseo(p, t, q, desde = 0) { // devuelve cuándo cae el acorde final
  const toca = (u, m, l, a = SOL) => { campana(p, u, m + 12, 0.17, -0.2); trompeta(p, u, m, l * q * 0.82, 0.12, 0.25); trompeta(p, u, segunda(a, m), l * q * 0.82, 0.05, -0.3); };
  toca(t - q, 67, 1); cascabel(p, t - q, 0.2);
  DESEO.slice(desde).forEach(([a, ...mel], k) => {
    const u = t + k * 3 * q; mel.forEach(([b, m, l]) => toca(u + b * q, m, l, k + desde === 6 && b === 2 ? SOL : a)); bajo(p, u, a[0] - 12, 0.42);
    if (k + desde === 6) bajo(p, u + 2 * q, 43, 0.38); if (k + desde === 7) return;
    for (const b of [1, 2]) { for (const m of k + desde === 6 && b === 2 ? SOL.slice(1) : a.slice(1)) marimba(p, u + b * q, m, 0.09, -0.3); caja(p, u + b * q, 0.13); }
    for (let i = 0; i < 6; i++) cascabel(p, u + i * q * 0.5, i % 2 ? 0.1 : 0.2, i);
  });
  const f = t + (7 - desde) * 3 * q; // ¡tan, tan!
  for (const m of [72, 76, 79, 84]) { trompeta(p, f, m, 2 * q, 0.06, 0.1); campana(p, f, m + 12, 0.1); }
  for (let i = 0; i < 8; i++) cascabel(p, f + i * q * 0.25, 0.2 - i * 0.015, i);
  bajo(p, f + 2 * q, 43, 0.4); bajo(p, f + 3 * q, 36, 0.5); for (const m of [60, 67, 72, 76, 84]) { trompeta(p, f + 3 * q, m, 0.3, 0.06, 0); campana(p, f + 3 * q, m + 12, 0.11); } caja(p, f + 3 * q, 0.3); cascabel(p, f + 3 * q, 0.3);
  return f;
}
function cerrar(p) { // sin picos que truenen en la bocina
  for (const c of [p.i, p.d]) for (let k = 0; k < c.length; k++) c[k] = Math.tanh(c[k] * 0.95);
  const f = Math.min(p.n, HZ * (p.n > HZ ? 0.35 : 0.02)); for (let k = 0; k < f; k++) { const g = k / f; p.i[p.n - 1 - k] *= g; p.d[p.n - 1 - k] *= g; }
  return [p.i, p.d];
}

// Pista completa del video. golpes: segundos en que cae cada palazo; el último la rompe.
export function pistaVideo(dur, golpes, tNuevo) {
  const p = new Pista(dur), mus = new Pista(dur), fin = golpes[golpes.length - 1];
  for (let k = 0; k < Math.floor(fin); k++) jingle(mus, k, k);
  for (let k = 0; k < 9; k++) campana(mus, fin + 0.98 + k * 0.055, [72, 74, 76, 79, 81, 84, 86, 88, 91][k], 0.1, k / 6 - 0.7); // escalerita de campanas
  deseo(mus, Math.floor(tNuevo) + 0.95, 0.3, 4);
  // la música baja un instante en cada palazo para que el golpe se oiga por encima
  for (let k = 0; k < p.n; k++) { const t = k / HZ; let g = 0.95; for (const c of golpes) { const u = t - c; if (c === fin && u >= 0 && t < fin + 0.95) g *= Math.max(0, 1 - u / 0.05); else if (u > -0.03 && u < 0.45) g *= u < 0 ? 0.35 : 0.35 + 0.65 * Math.min(1, Math.max(0, (u - 0.12) / 0.33)); } p.i[k] += mus.i[k] * g; p.d[k] += mus.d[k] * g; }
  golpes.forEach((t, i) => { silbo(p, t - 0.13); if (i < golpes.length - 1) palazo(p, t, 0.95, 100 + i * 9, 0.9 + i * 0.07); else romper(p, t, 555); });
  const q = azar(12); for (let t = tNuevo; t < dur - 0.5; t += q.entre(0.35, 0.7)) cohete(p, t, 0.2, q.entre(-0.7, 0.7), q.entero(1, 9999));
  return cerrar(p);
}
const EFECTOS = {
  silbo: () => { const p = new Pista(0.15); silbo(p, 0); return cerrar(p); },
  golpe1: () => { const p = new Pista(0.7); palazo(p, 0, 0.95, 101); return cerrar(p); },
  golpe2: () => { const p = new Pista(0.7); palazo(p, 0, 0.95, 212, 1.12); return cerrar(p); },
  golpe3: () => { const p = new Pista(0.7); palazo(p, 0, 0.95, 323, 1.24); return cerrar(p); },
  romper: () => { const p = new Pista(2.8); romper(p, 0, 555); return cerrar(p); },
  fiesta: () => { const p = new Pista(8); deseo(p, 0.32, 0.28); const q = azar(5); for (let t = 0; t < 7; t += q.entre(0.35, 0.7)) cohete(p, t, 0.18, q.entre(-0.7, 0.7), q.entero(1, 9999)); return cerrar(p); },
};

export class Sonido {
  constructor(prendido) { this.prendido = prendido; this.listos = {}; }
  // Los celulares solo dejan sonar después de que la persona toca la pantalla.
  despertar() {
    if (!this.prendido) return;
    try {
      this.ctx ||= new (window.AudioContext || window.webkitAudioContext)();
      if (this.ctx.state !== "running") this.ctx.resume().catch(() => {});
    } catch { this.prendido = false; }
  }
  preparar() { if (this.ctx) for (const k of ["silbo", "golpe1", "golpe2", "golpe3", "romper", "fiesta"]) setTimeout(() => this.traer(k), 30); }
  traer(k) {
    if (this.listos[k]) return this.listos[k];
    const [i, d] = EFECTOS[k](), b = this.ctx.createBuffer(2, i.length, HZ); b.copyToChannel(i, 0); b.copyToChannel(d, 1); return (this.listos[k] = b);
  }
  tocar(k, espera = 0) {
    if (!this.prendido || !this.ctx) return;
    try { const s = this.ctx.createBufferSource(); s.buffer = this.traer(k); s.connect(this.ctx.destination); s.start(this.ctx.currentTime + espera); if (k === "fiesta") this.musica = s; } catch (e) { console.warn("sonido", e); }
  }
  callar() { try { this.musica?.stop(); } catch {} this.musica = null; }
}

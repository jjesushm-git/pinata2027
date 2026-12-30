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
const guiro = (p, t, largo, v) => { const r = ruido(21); let h = 0; p.poner(t, largo, v, 0.25, (u) => { const x = r(); h += (x - h) * 0.5; return (x - h) * (0.35 + 0.65 * ((u * 78) % 1 < 0.4)) * Math.sin((u / largo) * Math.PI); }); };
const caja = (p, t, v) => { const r = ruido(33); p.poner(t, 0.12, v, -0.1, (u) => (r() * 0.7 + Math.sin(TAU * 190 * u) * 0.5) * Math.exp(-u * 34)); };
const cohete = (p, t, v, l, s) => { const r = ruido(s), q = azar(s); let b = 0; p.poner(t, 0.8, v, l, (u) => { b += (r() - b) * 0.09; return b * 2.2 * Math.exp(-u * 6.5) + (q() < 0.012 ? r() * 0.5 * Math.exp(-u * 2.6) : 0); }); };

const ACORDES = [[53, 57, 60], [60, 64, 67], [53, 57, 60], [58, 62, 65]];
function compas(p, t, k, v = 1) { // un segundo de música: dos tiempos
  const a = ACORDES[k % 4];
  bajo(p, t, a[0] - 12, 0.36 * v); bajo(p, t + 0.5, a[2] - 12, 0.3 * v);
  [0, 2, 1, 2].forEach((n, i) => marimba(p, t + i * 0.25, a[n] + 12 + (i === 2 ? 12 : 0), 0.16 * v, i % 2 ? 0.35 : -0.35));
  guiro(p, t, 0.2, 0.11 * v); guiro(p, t + 0.25, 0.09, 0.09 * v); guiro(p, t + 0.375, 0.09, 0.09 * v); guiro(p, t + 0.5, 0.2, 0.11 * v); guiro(p, t + 0.75, 0.09, 0.09 * v);
  caja(p, t + 0.5, 0.15 * v);
}
function fanfarria(p, t) {
  for (const [d, m, l] of [[0, 72, 0.2], [0.25, 72, 0.2], [0.5, 77, 0.42], [1, 81, 0.2], [1.25, 79, 0.2], [1.5, 77, 0.2], [1.75, 81, 0.2], [2, 84, 1.7]]) { trompeta(p, t + d, m, l, 0.13, -0.3); trompeta(p, t + d, m - (m === 79 ? 3 : 4), l, 0.09, 0.35); }
}
function cerrar(p) { // sin picos que truenen en la bocina
  for (const c of [p.i, p.d]) for (let k = 0; k < c.length; k++) c[k] = Math.tanh(c[k] * 0.95);
  const f = Math.min(p.n, HZ * (p.n > HZ ? 0.35 : 0.02)); for (let k = 0; k < f; k++) { const g = k / f; p.i[p.n - 1 - k] *= g; p.d[p.n - 1 - k] *= g; }
  return [p.i, p.d];
}

// Pista completa del video. golpes: segundos en que cae cada palazo; el último la rompe.
export function pistaVideo(dur, golpes, tNuevo) {
  const p = new Pista(dur), fin = golpes[golpes.length - 1];
  for (let k = 0; k < Math.floor(fin); k++) compas(p, k, k, 0.6);
  golpes.forEach((t, i) => { silbo(p, t - 0.13); if (i < golpes.length - 1) palazo(p, t, 0.95, 100 + i * 9, 0.9 + i * 0.07); else romper(p, t, 555); });
  for (let t = Math.ceil(tNuevo), k = 0; t < dur; t++, k++) compas(p, t, k, 1);
  fanfarria(p, Math.ceil(tNuevo)); const q = azar(12); for (let t = tNuevo; t < dur - 0.5; t += q.entre(0.35, 0.7)) cohete(p, t, 0.3, q.entre(-0.7, 0.7), q.entero(1, 9999));
  return cerrar(p);
}
const EFECTOS = {
  silbo: () => { const p = new Pista(0.15); silbo(p, 0); return cerrar(p); },
  golpe1: () => { const p = new Pista(0.7); palazo(p, 0, 0.95, 101); return cerrar(p); },
  golpe2: () => { const p = new Pista(0.7); palazo(p, 0, 0.95, 212, 1.12); return cerrar(p); },
  golpe3: () => { const p = new Pista(0.7); palazo(p, 0, 0.95, 323, 1.24); return cerrar(p); },
  romper: () => { const p = new Pista(2.8); romper(p, 0, 555); return cerrar(p); },
  fiesta: () => { const p = new Pista(6); for (let k = 0; k < 6; k++) compas(p, k, k, 0.9); fanfarria(p, 0); const q = azar(5); for (let t = 0; t < 5.4; t += q.entre(0.35, 0.7)) cohete(p, t, 0.28, q.entre(-0.7, 0.7), q.entero(1, 9999)); return cerrar(p); },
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

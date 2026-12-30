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

// Cohete chiflador: silbido que sube temblando y truena arriba.
function chiflador(p, t, dur, v, l, s) {
  const r = ruido(s), q = azar(s + 2), f0 = q.entre(900, 1250), f1 = q.entre(3100, 4000); let a = 0, h = 0;
  p.poner(t, dur, v, l, (u) => { const k = u / dur, f = f0 + (f1 - f0) * Math.pow(k, 0.7) + 70 * Math.sin(TAU * 27 * u) * (0.3 + k); a += (TAU * f) / HZ; const n = r(); h += (n - h) * 0.4; return (Math.sin(a) + 0.32 * Math.sin(2 * a) + (n - h) * 0.3) * Math.min(1, u * 14) * (0.55 + 0.45 * k) * (k > 0.94 ? (1 - k) / 0.06 : 1); });
  const e = t + dur + 0.03; let b = 0, fase = 0;
  p.poner(e, 0.7, v * 2.3, l * 0.6, (u) => { fase += (TAU * (48 + 130 * Math.exp(-u * 26))) / HZ; b += (r() - b) * (0.07 + 0.6 * Math.exp(-u * 22)); return Math.tanh((Math.sin(fase) * 1.3 + b * 2.6) * Math.exp(-u * 7.5)); });
  for (let k = 0; k < 16; k++) { let g = 0; p.poner(e + q.entre(0.08, 0.75), 0.03, v * q.entre(0.3, 0.9), q.entre(-0.8, 0.8), (u) => { const n = r(); g += (n - g) * 0.4; return (n - g) * Math.exp(-u * 150); }); }
}
// Segundos después del último palazo: [cuándo sale, cuánto silba, lado].
export const CHIFLADORES = [[0.8, 0.75, -0.6], [1.3, 0.7, 0.6], [2.35, 0.85, 0.1], [3.7, 0.75, -0.5], [4.4, 0.7, 0.5]];
const chifladores = (p, t, hasta = 9) => CHIFLADORES.forEach(([d, dur, l], i) => d + dur < hasta && chiflador(p, t + d, dur, 0.3, l, 700 + i * 31));

// Las doce campanadas del reloj.
function campanadas(p, t, cada = 0.42, v = 0.2) {
  for (let k = 0; k < 12; k++) { const f = 233; p.poner(t + k * cada, 1.5, v, k % 2 ? 0.25 : -0.25, (u) => (Math.sin(TAU * f * u) * Math.exp(-u * 2.2) + 0.7 * Math.sin(TAU * f * 2.01 * u) * Math.exp(-u * 3) + 0.55 * Math.sin(TAU * f * 2.41 * u) * Math.exp(-u * 4) + 0.35 * Math.sin(TAU * f * 4.1 * u) * Math.exp(-u * 7) + 0.2 * Math.sin(TAU * f * 6.3 * u) * Math.exp(-u * 14)) * Math.min(1, u * 700)); }
}

// ——— Las demás canciones. mel: "nota/tiempos" seguidas (r = silencio). Un acorde por compás, o dos si va partido. ———
const SIb = [46, 62, 65, 70], FA7 = [53, 60, 65, 69], DO7 = [48, 60, 64, 70], REm = [50, 62, 65, 69], LA = [45, 60, 64, 69], MI7 = [52, 59, 62, 68], SOLM = [55, 62, 67, 71], RE7 = [50, 60, 66, 69], SOL7 = [43, 59, 62, 65];
export const CANCIONES = [
  { id: "auld", grupo: "Año nuevo", nombre: "Auld Lang Syne", dato: "La del brindis de las doce", ritmo: "polka", voz: "campana", q: 1 / 3, n: 4, alza: 1, tono: FA7,
    acordes: [FA7, DO7, FA7, SIb, FA7, DO7, [SIb, DO7], FA7],
    mel: "60/1 65/1.5 65/.5 65/1 69/1 67/1.5 65/.5 67/1 69/1 65/1.5 65/.5 69/1 72/1 74/3 74/1 72/1.5 69/.5 69/1 65/1 67/1.5 65/.5 67/1 69/1 65/1.5 62/.5 62/1 60/1 65/3",
    fin: { q: 0.27, alza: 1, acordes: [FA7, DO7, [SIb, DO7]], mel: "74/1 72/1.5 69/.5 69/1 65/1 67/1.5 65/.5 67/1 69/1 65/1.5 62/.5 62/1 60/1 65/2" } },
  { id: "danubio", grupo: "Año nuevo", nombre: "Danubio azul", dato: "Vals de Strauss", ritmo: "vals", voz: "campana", q: 1 / 3, n: 3, alza: 1, tono: DO,
    acordes: [DO, DO, DO, DO, DO, DO, SOL7, SOL7, SOL7, SOL7, SOL7, SOL7, SOL7, SOL7, DO, DO],
    mel: "60/1 60/1 64/1 67/1 67/1 r/1 79/1 79/1 r/1 76/1 76/1 r/1 60/1 60/1 64/1 67/1 67/1 r/1 79/1 79/1 r/1 77/1 77/1 r/1 59/1 59/1 62/1 69/1 69/1 r/1 81/1 81/1 r/1 77/1 77/1 r/1 59/1 59/1 62/1 69/1 69/1 r/1 81/1 81/1 r/1 76/1 76/1 r/1",
    fin: { q: 0.28, alza: 1, acordes: [DO, DO, REm, SOL7], mel: "66/1 67/2 76/1 72/2 64/1 62/2 69/1 67/2 60/1 72/2" } },
  { id: "galan", grupo: "Año nuevo", nombre: "Nos Galan", dato: "Nochevieja en Gales, siglo XVIII", ritmo: "polka", voz: "campana", q: 1 / 3, n: 4, alza: 0, tono: DO,
    acordes: [DO, DO, [SOL, DO], [SOL, DO], SOL, [DO, SOL], [DO, RE], [RE, SOL]],
    mel: "79/1.5 77/.5 76/1 74/1 72/1 74/1 76/1 72/1 74/.5 76/.5 77/.5 74/.5 76/1.5 74/.5 72/1 71/1 72/2 74/1.5 76/.5 77/1 74/1 76/1.5 77/.5 79/1 74/1 76/.5 78/.5 79/1 81/.5 83/.5 84/1 83/1 81/1 79/2",
    fin: { q: 0.25, alza: 0, acordes: [DO, DO, [FA, DO], [SOL, SOL]], mel: "79/1.5 77/.5 76/1 74/1 72/1 74/1 76/1 72/1 81/.5 81/.5 81/.5 81/.5 79/1.5 77/.5 76/1 74/1 72/2" } },
  { id: "cumbia", grupo: "Fin de año", nombre: "Cumbia de las doce", dato: "Original, con acordeón", ritmo: "cumbia", voz: "acordeon", q: 0.5, n: 4, alza: 0, tono: LA,
    acordes: [LA, MI7, REm, [MI7, LA]],
    mel: "r/.5 69/.5 72/.5 76/.5 74/.5 72/.5 74/1 r/.5 68/.5 71/.5 74/.5 72/.5 71/.5 72/1 r/.5 69/.5 74/.5 77/.5 76/.5 74/.5 76/1 76/.5 74/.5 72/.5 71/.5 69/2",
    fin: { q: 0.5, alza: 0, acordes: [[LA, REm], [MI7, MI7]], mel: "69/.5 72/.5 76/.5 81/.5 77/.5 76/.5 74/.5 77/.5 76/.5 74/.5 71/.5 68/.5 69/2" } },
  { id: "polka", grupo: "Fin de año", nombre: "Polka del adiós", dato: "Original, estilo norteño", ritmo: "polka", voz: "acordeon", q: 0.25, n: 4, alza: 0, tono: SOLM,
    acordes: [SOLM, SOLM, RE7, RE7, RE7, RE7, SOLM, [RE7, SOLM]],
    mel: "79/.5 78/.5 79/.5 83/.5 86/1 83/1 79/.5 78/.5 79/.5 83/.5 86/2 84/.5 83/.5 84/.5 81/.5 78/1 81/1 84/.5 83/.5 84/.5 81/.5 78/2 74/.5 78/.5 81/.5 84/.5 86/1 84/1 83/1 81/1 78/2 79/.5 81/.5 83/.5 84/.5 86/1 88/1 86/.5 84/.5 81/.5 78/.5 79/2",
    fin: { q: 0.25, alza: 0, acordes: [DO, SOLM, RE7], mel: "88/1 84/1 88/1 91/1 86/1 83/1 86/2 84/.5 83/.5 81/.5 78/.5 74/.5 78/.5 81/.5 84/.5 79/2" } },
  { id: "navidad", grupo: "Navidad", nombre: "Navideñas", dato: "Jingle Bells y feliz año" },
];
const cancionDe = (id) => CANCIONES.find((c) => c.id === id) || CANCIONES[CANCIONES.length - 1];
const leerMel = (m) => { let b = 0; const l = m.split(" ").map((x) => { const [n, d] = x.split("/"), q = [b, n === "r" ? 0 : +n, +d]; b += +d; return q; }); return { notas: l.filter((n) => n[1]), largo: b }; };
const acordeon = (p, t, m, dur, v, l = 0) => { const f = nota(m); let a = 0, b = 0; p.poner(t, dur + 0.06, v, l, (u) => { a += f / HZ; b += (f * 1.006) / HZ; const e = Math.min(1, u * 60) * (u > dur ? 1 - (u - dur) / 0.06 : 1); let s = 0; for (const [k, w] of [[1, 0.7], [2, 0.55], [3, 0.5], [4, 0.26], [5, 0.24], [7, 0.12]]) s += w * (Math.sin(TAU * a * k) + 0.7 * Math.sin(TAU * b * k)); return s * 0.32 * e; }); };
const guiro = (p, t, largo, v) => { const r = ruido(21); let h = 0; p.poner(t, largo, v, 0.25, (u) => { const x = r(); h += (x - h) * 0.5; return (x - h) * (0.35 + 0.65 * ((u * 78) % 1 < 0.4)) * Math.sin((u / largo) * Math.PI); }); };
const tambor = (p, t, v, f = 210) => { let a = 0; p.poner(t, 0.16, v, 0.15, (u) => { a += (TAU * f * (1 + 0.35 * Math.exp(-u * 40))) / HZ; return Math.sin(a) * Math.exp(-u * 20); }); };
const cencerro = (p, t, v) => p.poner(t, 0.12, v, -0.35, (u) => (Math.sign(Math.sin(TAU * 562 * u)) + Math.sign(Math.sin(TAU * 845 * u))) * 0.4 * Math.exp(-u * 30));

function acompanar(p, t, q, c, ac) {
  const par = Array.isArray(ac[0]) ? ac : [ac, ac], en = (b) => par[b < c.n / 2 ? 0 : 1], bajoDe = (a) => (a[0] > 47 ? a[0] - 12 : a[0]);
  if (c.ritmo === "vals") {
    bajo(p, t, bajoDe(ac), 0.42); cascabel(p, t, 0.14);
    for (const b of [1, 2]) { for (const m of ac.slice(1)) marimba(p, t + b * q, m, 0.095, -0.3); caja(p, t + b * q, 0.07); cascabel(p, t + b * q, 0.09, b); }
  } else if (c.ritmo === "cumbia") {
    for (const [b, k] of [[0, 0], [1, 7], [1.5, 12], [2, 0], [3, 7], [3.5, 12]]) bajo(p, t + b * q, bajoDe(en(b)) + (k === 12 ? 12 : k === 7 ? 7 : 0), k === 12 ? 0.22 : 0.4);
    for (let b = 0; b < 4; b++) { guiro(p, t + b * q, q * 0.42, 0.17); guiro(p, t + (b + 0.5) * q, q * 0.16, 0.13); guiro(p, t + (b + 0.75) * q, q * 0.16, 0.13); cencerro(p, t + b * q, 0.07); for (const m of en(b).slice(1)) marimba(p, t + (b + 0.5) * q, m, 0.085, -0.3); }
    tambor(p, t + q, 0.3, 190); tambor(p, t + 1.5 * q, 0.22, 260); tambor(p, t + 3 * q, 0.3, 190); tambor(p, t + 3.5 * q, 0.26, 260); tambor(p, t + 3.75 * q, 0.2, 260);
  } else {
    const ac4 = c.voz === "acordeon"; bajo(p, t, bajoDe(par[0]), 0.42); bajo(p, t + 2 * q, bajoDe(par[1]) + (par[0] === par[1] ? 7 : 0), 0.36);
    for (const b of [1, 3]) { for (const m of en(b).slice(1)) marimba(p, t + b * q, m, 0.09, -0.3); caja(p, t + b * q, 0.17); }
    if (!ac4) for (let i = 0; i < 8; i++) cascabel(p, t + i * q * 0.5, i % 2 ? 0.08 : 0.17, i);
  }
}
function cantar(p, t, q, c, a, m, l) {
  const d = Math.min(l * q * 0.86, 1.1), s = segunda(a, m);
  if (c.voz === "acordeon") { acordeon(p, t, m, d, 0.13, 0.15); acordeon(p, t, s, d, 0.06, -0.25); }
  else { campana(p, t, m + 12, 0.17, -0.2); trompeta(p, t, m, d, 0.11, 0.25); if (l >= 1) trompeta(p, t, s, d, 0.05, -0.3); }
}
// Toca un tramo desde t (si tiene alza, el alza suena primero) y lo repite hasta "hasta".
function tramo(p, t, c, x, hasta) {
  const { notas, largo } = leerMel(x.mel), q = x.q, ini = t + x.alza * q, vuelta = x.acordes.length * c.n;
  const acordeEn = (b) => { const k = Math.floor(b / c.n), ac = x.acordes[((k % x.acordes.length) + x.acordes.length) % x.acordes.length]; return Array.isArray(ac[0]) ? ac[b - k * c.n < c.n / 2 ? 0 : 1] : ac; };
  for (let k = 0; ini + k * c.n * q < hasta - 1e-6; k++) acompanar(p, ini + k * c.n * q, q, c, x.acordes[k % x.acordes.length]);
  for (let v = 0; ini + v * vuelta * q < hasta; v++) for (const [b, m, l] of notas) { const u = t + (b + v * vuelta) * q; if (u < hasta - 1e-6) cantar(p, u, q, c, acordeEn(b - x.alza), m, l); }
  return largo;
}
// Frase final: el último acorde cae justo en "f" y luego ¡tan, tan!
function cerrarCancion(p, f, c) {
  const x = c.fin, { notas, largo } = leerMel(x.mel), total = (largo - notas[notas.length - 1][2]) * x.q, t = f - total, ult = notas[notas.length - 1][1], a = c.tono, raiz = a[0] > 47 ? a[0] - 12 : a[0];
  tramo(p, t, c, { ...x, mel: x.mel.split(" ").slice(0, -1).join(" ") }, f);
  const golpe = (u, d, v) => { cantar(p, u, 1, c, a, ult, d); for (const m of a.slice(1)) { trompeta(p, u, m + 12, d, 0.05 * v, 0); campana(p, u, m + 24, 0.07 * v); } bajo(p, u, raiz, 0.5); caja(p, u, 0.28); };
  golpe(f, 0.5, 1); for (let i = 0; i < 6; i++) cascabel(p, f + i * 0.08, 0.16 - i * 0.02, i); bajo(p, f + 0.52, raiz + 7, 0.4); golpe(f + 0.78, 0.3, 1.2);
  return t;
}
function cerrar(p) { // sin picos que truenen en la bocina
  for (const c of [p.i, p.d]) for (let k = 0; k < c.length; k++) c[k] = Math.tanh(c[k] * 0.95);
  const f = Math.min(p.n, HZ * (p.n > HZ ? 0.35 : 0.02)); for (let k = 0; k < f; k++) { const g = k / f; p.i[p.n - 1 - k] *= g; p.d[p.n - 1 - k] *= g; }
  return [p.i, p.d];
}

// Pista completa del video. golpes: segundos en que cae cada palazo; el último la rompe.
export function pistaVideo(dur, golpes, tNuevo, id, extra) {
  const p = new Pista(dur), mus = new Pista(dur), fin = golpes[golpes.length - 1];
  const c = cancionDe(id), navidad = c.id === "navidad", sube = navidad ? 0 : ((c.tono[0] % 12) + 5) % 12 - 5;
  if (navidad) for (let k = 0; k < Math.floor(fin); k++) jingle(mus, k, k); else tramo(mus, 0, c, c, fin);
  for (let k = 0; k < 9; k++) campana(mus, fin + 0.98 + k * 0.055, [72, 74, 76, 79, 81, 84, 86, 88, 91][k] + sube, 0.1, k / 6 - 0.7); // escalerita de campanas
  if (navidad) deseo(mus, Math.floor(tNuevo) + 0.95, 0.3, 4); else cerrarCancion(mus, fin + 4.8, c);
  // la música baja un instante en cada palazo para que el golpe se oiga por encima
  for (let k = 0; k < p.n; k++) { const t = k / HZ; let g = 0.95; for (const c of golpes) { const u = t - c; if (c === fin && u >= 0 && t < fin + 0.95) g *= Math.max(0, 1 - u / 0.05); else if (u > -0.03 && u < 0.45) g *= u < 0 ? 0.35 : 0.35 + 0.65 * Math.min(1, Math.max(0, (u - 0.12) / 0.33)); } const u = t - fin; for (const [d, w] of CHIFLADORES) if (u > d && u < d + w + 0.4) g = Math.min(g, 0.72); // la música cede tantito al chiflador
    p.i[k] += mus.i[k] * g; p.d[k] += mus.d[k] * g; }
  golpes.forEach((t, i) => { silbo(p, t - 0.13); if (i < golpes.length - 1) palazo(p, t, 0.95, 100 + i * 9, 0.9 + i * 0.07); else romper(p, t, 555); });
  chifladores(p, fin); if (extra === "campanadas") campanadas(p, fin + 1);
  return cerrar(p);
}
const EFECTOS = {
  silbo: () => { const p = new Pista(0.15); silbo(p, 0); return cerrar(p); },
  golpe1: () => { const p = new Pista(0.7); palazo(p, 0, 0.95, 101); return cerrar(p); },
  golpe2: () => { const p = new Pista(0.7); palazo(p, 0, 0.95, 212, 1.12); return cerrar(p); },
  golpe3: () => { const p = new Pista(0.7); palazo(p, 0, 0.95, 323, 1.24); return cerrar(p); },
  romper: () => { const p = new Pista(6.4); romper(p, 0, 555); chifladores(p, 0); return cerrar(p); },
  campanadas: () => { const p = new Pista(7.6); campanadas(p, 1); return cerrar(p); },
};
// Lo que suena al romperla y al escoger la canción: un pedacito y su final.
function fiesta(id) {
  const c = cancionDe(id); let p;
  if (c.id === "navidad") { p = new Pista(8); deseo(p, 0.32, 0.28); }
  else { const x = c.fin, fin = leerMel(x.mel), dura = (fin.largo - fin.notas[fin.notas.length - 1][2]) * x.q, comp = c.n * c.q, k = c.ritmo === "vals" ? 4 : c.ritmo === "cumbia" ? 2 : 4, corte = 0.05 + c.alza * c.q + k * comp, f = corte + dura - x.alza * x.q; p = new Pista(f + 2); tramo(p, 0.05, c, c, corte - x.alza * x.q); cerrarCancion(p, f, c); }
  return cerrar(p);
}
const HACER = { video: pistaVideo, efecto: (k) => EFECTOS[k](), fiesta };
export const fabricar = (tipo, args) => HACER[tipo](...args);

// El cálculo se hace aparte (en un "worker") para que la piñata no se trabe; si no se puede, aquí mismo.
let obrero, turno = 0; const pendientes = new Map();
export function pedirPista(tipo, ...args) {
  if (obrero === undefined) {
    try {
      obrero = new Worker(new URL("./sonido-obrero.js?v=6", import.meta.url), { type: "module" });
      obrero.onmessage = ({ data }) => { pendientes.get(data.n)?.ok(data.pista); pendientes.delete(data.n); };
      obrero.onerror = () => { obrero = null; for (const q of pendientes.values()) q.ok(fabricar(q.tipo, q.args)); pendientes.clear(); };
    } catch { obrero = null; }
  }
  if (!obrero) return new Promise((ok) => setTimeout(() => ok(fabricar(tipo, args)), 0));
  return new Promise((ok) => { const n = ++turno; pendientes.set(n, { ok, tipo, args }); obrero.postMessage({ n, tipo, args }); });
}

export class Sonido {
  constructor(prendido) { this.prendido = prendido; this.pistas = {}; this.pedidas = {}; this.vez = 0; }
  // Los celulares solo dejan sonar después de que la persona toca la pantalla.
  despertar() {
    if (!this.prendido) return;
    try {
      this.ctx ||= new (window.AudioContext || window.webkitAudioContext)();
      if (this.ctx.state !== "running") this.ctx.resume().catch(() => {});
    } catch { this.prendido = false; }
  }
  preparar(cancion) { for (const k of ["silbo", "golpe1", "golpe2", "golpe3", "romper", "fiesta:" + cancion]) this.traer(k); }
  traer(k) { const [t, id] = k.split(":"); return (this.pedidas[k] ||= pedirPista(id ? t : "efecto", id || t).then((p) => (this.pistas[k] = p))); }
  buffer(k) { const p = this.pistas[k]; if (p.length) { const [i, d] = p, b = this.ctx.createBuffer(2, i.length, HZ); b.copyToChannel(i, 0); b.copyToChannel(d, 1); this.pistas[k] = b; } return this.pistas[k]; }
  sonar(k, cuando) { const s = this.ctx.createBufferSource(); s.buffer = this.buffer(k); s.connect(this.ctx.destination); s.start(Math.max(cuando, this.ctx.currentTime)); return s; }
  tocar(k, espera = 0) {
    if (!this.prendido || !this.ctx) return;
    const cuando = this.ctx.currentTime + espera, ya = () => { try { if (this.ctx.currentTime < cuando + 0.25) this.sonar(k, cuando); } catch (e) { console.warn("sonido", e); } };
    if (this.pistas[k]) ya(); else this.traer(k).then(ya);
  }
  // Música: solo una a la vez. alAcabar avisa cuando termina o se calla.
  musica(cancion, alAcabar = () => {}) {
    this.callar(); if (!this.prendido || !this.ctx) return; const vez = this.vez, k = "fiesta:" + cancion; this.alAcabar = alAcabar;
    this.traer(k).then(() => { if (vez !== this.vez) return; try { this.sonando = this.sonar(k, 0); this.sonando.onended = () => { if (vez === this.vez) this.callar(); }; } catch (e) { console.warn("sonido", e); } });
  }
  callar() { this.vez++; try { this.sonando?.stop(); } catch {} this.sonando = null; const f = this.alAcabar; this.alAcabar = null; f?.(); }
}

// Herramientas chicas que usan todos los demás archivos.
export const TAU = Math.PI * 2;
export const limitar = (v, a, b) => (v < a ? a : v > b ? b : v);
export const mezclar = (a, b, t) => a + (b - a) * t;
export const suave = (t) => { t = limitar(t, 0, 1); return t * t * (3 - 2 * t); };
export const rebote = (t) => { t = limitar(t, 0, 1); const c = 1.9; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; };

// Azar con semilla: la misma semilla da siempre lo mismo (así el video repite el juego tal cual).
export function azar(semilla) {
  let s = semilla >>> 0;
  const r = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  r.entre = (a, b) => a + (b - a) * r();
  r.entero = (a, b) => Math.floor(r.entre(a, b + 1));
  r.uno = (l) => l[Math.floor(r() * l.length)];
  return r;
}

let fabrica = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
export const usarLienzo = (f) => { fabrica = f; };
export const lienzo = (w, h) => fabrica(Math.max(1, Math.ceil(w)), Math.max(1, Math.ceil(h)));

const aRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const aHex = (c) => "#" + c.map((v) => Math.round(limitar(v, 0, 255)).toString(16).padStart(2, "0")).join("");
export const mezclaColor = (a, b, t) => { const x = aRgb(a), y = aRgb(b); return aHex(x.map((v, i) => v + (y[i] - v) * t)); };
export const claro = (h, t) => mezclaColor(h, "#ffffff", t);
export const oscuro = (h, t) => mezclaColor(h, "#1a0a14", t);
export const alfa = (h, a) => `rgba(${aRgb(h).join(",")},${a})`;
export const luz = (h) => { const [r, g, b] = aRgb(h); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; };
export const variar = (h, r, f = 0.14) => { const v = r.entre(-f, f); return v > 0 ? claro(h, v) : oscuro(h, -v); };

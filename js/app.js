// Pantallas: decorar → pegarle → video para compartir.
import { lienzo, limitar, mezclar, azar, claro, oscuro, luz } from "./base.js";
import { VIEJO, NUEVO, ABIERTA, ABRE } from "./anio.js";
import { PALETAS, COLORES, FIGURAS, ESTILOS_PICO, revisarDiseno, muestraPico, muestraNumero } from "./pinata.js?v=6";
import { hacerPiezas, muestraFigura } from "./figuras.js?v=6";
import { ESTILOS_NUMERO, orillaDe } from "./numeros.js?v=6";
import { Escena, hacerFondo, ANCHO_ESC, ALTO_ESC } from "./escena.js?v=6";
import { Sonido, CANCIONES } from "./sonido.js?v=6";
import { hacerVideo, fotoChica } from "./video.js?v=6";
import { leer, guardar, leerArchivo, guardarArchivo } from "./guardado.js";

const $ = (s) => document.querySelector(s), nuevo = (t, p = {}, ...h) => { const e = Object.assign(document.createElement(t), p); e.append(...h); return e; };
const tela = $("#lienzo"), pincel = tela.getContext("2d", { alpha: false }), quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
const PAGINA = location.origin + location.pathname.replace(/index\.html$/, ""), CORTA = PAGINA.replace(/^https?:\/\//, "").replace(/\/$/, "");
const alAzar = (a, b) => { const v = new Uint32Array(1); crypto.getRandomValues(v); return a + (v[0] % (b - a + 1)); };
const partido = (d) => ({ total: alAzar(5, 8), golpes: [], capturas: [], fotos: [], d: revisarDiseno(d), semilla: alAzar(1, 1e9), cancion, esperando: false, listo: false });

let diseno = revisarDiseno(leer("diseno")), modo = "editar", parte = ["todo"], cancion = CANCIONES.some((c) => c.id === leer("cancion")) ? leer("cancion") : "navidad", escena, juego = null, video = null, vuelta = 0, album = [];
const sonido = new Sonido(leer("sonido") !== false);
const nitidez = Math.min(1.5, Math.max(1, (window.devicePixelRatio || 1) * 0.6));

// ——— Cámara y dibujo ———
let cam = null, ancho = 0, alto = 0, dpr = 1;
function medir() {
  const r = $("#foro").getBoundingClientRect(); dpr = Math.min(2, window.devicePixelRatio || 1); ancho = r.width; alto = r.height;
  tela.width = Math.round(ancho * dpr); tela.height = Math.round(alto * dpr);
}
function meta() { // qué parte del escenario se ve
  const lado = innerWidth >= 900;
  if (modo === "editar" && !lado) { const libre = alto - $(ABIERTA ? "#panel" : "#cerrada").offsetHeight, z = Math.min(ancho / 700, (libre - 58) / 690); return { x: 360, y: 552 - (58 + (libre - 58) / 2 - alto / 2) / z, z }; }
  const z = Math.min(ancho / 700, alto / 1200); return { x: 360, y: 640, z: Math.max(z, alto / 1800) };
}
let antes = 0;
function cuadro(ya) {
  requestAnimationFrame(cuadro);
  const dt = limitar((ya - antes) / 1000, 0, 0.05); antes = ya; if (document.hidden || !escena) return;
  if (modo === "final" && !$("#final").hidden && innerWidth < 900 && $("#final").offsetHeight > alto * 0.8) return; // tapado: no gastar pila
  const m = meta(); cam ||= m; const k = 1 - Math.exp(-dt * 7); cam = { x: mezclar(cam.x, m.x, k), y: mezclar(cam.y, m.y, k), z: mezclar(cam.z, m.z, k) };
  escena.avanzar(dt);
  if (escena.tocaFoto) { escena.tocaFoto = false; if (juego) tomarFoto(); }
  const z = cam.z * dpr; pincel.setTransform(1, 0, 0, 1, 0, 0); pincel.fillStyle = "#081a35"; pincel.fillRect(0, 0, tela.width, tela.height);
  pincel.setTransform(z, 0, 0, z, tela.width / 2 - cam.x * z, tela.height / 2 - cam.y * z); escena.dibujar(pincel);
}
const aEscenario = (e) => { const r = tela.getBoundingClientRect(); return [(e.clientX - r.left - ancho / 2) / cam.z + cam.x, (e.clientY - r.top - alto / 2) / cam.z + cam.y]; };

function rehacer() { // el diseño cambió
  const piezas = hacerPiezas(diseno, nitidez), fondo = hacerFondo(diseno);
  if (!escena) { escena = new Escena(diseno, { semilla: alAzar(1, 1e9), piezas, fondo }); escena.sinTemblor = quieto; } else escena.usar(diseno, piezas, fondo);
  const s = document.documentElement.style; s.setProperty("--p1", diseno.bola[0]); s.setProperty("--p2", diseno.bola[1]); s.setProperty("--p3", diseno.bola[2]);
}
let espera = 0;
function cambiar(d, { brinco = true } = {}) {
  diseno = revisarDiseno(d); guardar("diseno", diseno); pintarPanel(); cancelAnimationFrame(espera);
  espera = requestAnimationFrame(() => { rehacer(); if (brinco && !quieto) { escena.gv += 1.6; escena.imp = 0.12; } });
}

// ——— Panel para decorar ———
const verdad = (b, v) => b.setAttribute("aria-pressed", String(!!v));
// parte = [cuál] pinta la parte completa; [cuál, i] solo ese color.
const conPicos = () => diseno.figura === "picos";
const NOMBRE = { todo: () => "Toda", bola: () => (conPicos() ? "Bola" : "Cuerpo"), picos: () => (conPicos() ? "Picos" : "Adornos"), puntas: () => (conPicos() ? "Puntas" : "Detalles"), numeros: () => "Números", orilla: () => "Orilla" };
const DONDE = { todo: "toda la piñata", bola: "todo el cuerpo", picos: "todos los adornos", puntas: "los detalles", numeros: "todos los números", orilla: "la orilla de los números" };
const donde = ([k, i]) => (i !== undefined ? (k === "numeros" ? `solo el ${["primer", "segundo", "tercer", "cuarto"][i]} número` : `solo el color ${i + 1} de ${NOMBRE[k]().toLowerCase()}`) : conPicos() && { bola: "toda la bola", picos: "todos los picos", puntas: "las puntas" }[k] ? { bola: "toda la bola", picos: "todos los picos", puntas: "las puntas" }[k] : DONDE[k]);
const BLOQUES = [["#c-todo", [["todo", 1], ["bola", 3], ["picos", 2], ["puntas", 1], ["numeros", 1]]], ["#c-figura", [["bola", 3], ["picos", 2], ["puntas", 1]]], ["#c-numeros", [["numeros", 4], ["orilla", 1]]]];
const esTema = (p) => !diseno.orilla && JSON.stringify([p.bola, p.picos, p.puntas, Array(4).fill(p.numeros)]) === JSON.stringify([diseno.bola, diseno.picos, diseno.puntas, diseno.numeros]);
const colorDe = ([k, i]) => (k === "todo" ? diseno.bola[0] : k === "orilla" ? diseno.orilla || orillaDe(diseno.numeros[0]) : Array.isArray(diseno[k]) ? diseno[k][i || 0] : diseno[k]);
const tono = (c, t) => (luz(c) > 0.72 ? oscuro(c, t * 0.55) : claro(c, t)); // mismo color, otro tono, para que se noten los flecos
const FAMILIA = { bola: (c) => [c, tono(c, 0.42), oscuro(c, 0.26)], picos: (c) => [c, tono(c, 0.42)], numeros: (c) => Array(4).fill(c) };
function ponerColor(c, op) {
  const d = structuredClone(diseno), [k, i] = parte;
  if (k === "todo") Object.assign(d, { bola: FAMILIA.bola(c), picos: FAMILIA.picos(c), puntas: oscuro(c, 0.2), numeros: FAMILIA.numeros(luz(c) > 0.55 ? "#7a1f1a" : "#fff3d6"), orilla: null });
  else if (!FAMILIA[k]) d[k] = c; else if (i === undefined) d[k] = FAMILIA[k](c); else d[k][i] = c;
  cambiar(d, op);
}
function armarColores(caja, partes) {
  const fila = nuevo("div", { className: "partes" }), aviso = nuevo("p", { className: "que-pinto" }), colores = nuevo("div", { className: "colores" });
  for (const [k, n] of partes) {
    const t = nuevo("button", { type: "button", onclick: () => { parte = [k]; pintarPanel(); } }), s = nuevo("span"); t.dataset.todo = k;
    for (let i = 0; i < n; i++) { const b = nuevo("button", { type: "button", onclick: () => { parte = n > 1 ? [k, i] : [k]; pintarPanel(); } }, nuevo("i")); b.dataset.k = k; b.dataset.i = i; b.dataset.n = n; s.append(b); }
    const c = nuevo("div", {}, s, t); c.dataset.caja = k; fila.append(c);
  }
  COLORES.forEach((c) => { const b = nuevo("button", { type: "button", ariaLabel: "Color " + c, onclick: () => ponerColor(c) }); b.style.background = c; b.dataset.color = c; colores.append(b); });
  const otro = nuevo("input", { type: "color", ariaLabel: "Otro color" }); otro.oninput = () => ponerColor(otro.value, { brinco: false }); colores.append(nuevo("label", {}, "+", otro));
  const auto = nuevo("button", { type: "button", className: "auto", textContent: "Auto", onclick: () => cambiar({ ...diseno, orilla: null }) }); colores.append(auto);
  $(caja).append(fila, aviso, colores);
}

function armarPanel() {
  PALETAS.forEach((p) => $("#paletas").append(nuevo("button", { type: "button", onclick: () => cambiar({ ...diseno, bola: [...p.bola], picos: [...p.picos], puntas: p.puntas, numeros: Array(4).fill(p.numeros), orilla: null }) }, nuevo("i", {}, ...[...p.bola.slice(0, 2), p.picos[1], p.puntas].map((c) => { const b = nuevo("b"); b.style.background = c; return b; })), p.nombre)));
  BLOQUES.forEach((b) => armarColores(...b));
  [5, 7, 9].forEach((n) => { const b = nuevo("button", { type: "button", textContent: n + " picos", onclick: () => cambiar({ ...diseno, cantidad: n }) }); b.dataset.cuantos = n; $("#cantidad").append(b); });
  for (const [caja, lista, k] of [["#figuras", FIGURAS, "figura"], ["#estilos-pico", ESTILOS_PICO, "estiloPico"], ["#estilos-numero", ESTILOS_NUMERO, "estiloNumero"]]) lista.forEach((e) => { const b = nuevo("button", { type: "button", onclick: () => cambiar({ ...diseno, [k]: e.id }) }, nuevo("canvas"), e.nombre); b.dataset.id = e.id; $(caja).append(b); });
  for (const g of [...new Set(CANCIONES.map((c) => c.grupo))]) { $("#canciones").append(nuevo("h3", { textContent: g })); for (const c of CANCIONES.filter((q) => q.grupo === g)) { const b = nuevo("button", { type: "button", onclick: () => elegirCancion(c.id) }, nuevo("b", { textContent: c.nombre }), nuevo("small", { textContent: c.dato })); b.dataset.cancion = c.id; $("#canciones").append(b); } }
  const tabs = [...document.querySelectorAll("[role=tab]")];
  const abrir = (t) => {
    tabs.forEach((q) => { const si = q === t; q.setAttribute("aria-selected", si); q.tabIndex = si ? 0 : -1; $("#" + q.getAttribute("aria-controls")).hidden = !si; }); $(".hojas").scrollTop = 0;
    const bloque = BLOQUES.find(([c]) => $("#" + t.getAttribute("aria-controls")).contains($(c))); if (bloque && (!bloque[1].some(([k]) => k === parte[0]) || (parte[0] === "numeros" && parte.length > 1))) parte = [t.id === "t-figura" ? "picos" : bloque[1][0][0]]; pintarPanel();
  };
  tabs.forEach((t, i) => { t.onclick = () => abrir(t); t.onkeydown = (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const q = tabs[(i + d + tabs.length) % tabs.length]; q.focus(); abrir(q); } }; });
}
// Las muestras se dibujan de una en una para no trabar el celular, y solo si algo cambió.
let turnoMuestras = 0;
async function pintarMuestras() {
  const yo = ++turnoMuestras, col = JSON.stringify([diseno.bola, diseno.picos, diseno.puntas, diseno.numeros, diseno.orilla]);
  for (const [caja, f, llave] of [["#figuras", muestraFigura, col + diseno.estiloPico + diseno.cantidad + diseno.estiloNumero], ["#estilos-pico", muestraPico, col], ["#estilos-numero", muestraNumero, col]]) {
    if (!$(caja).offsetParent && $(caja).closest("[hidden]")) continue;
    for (const b of $(caja).children) {
      const t = b.firstChild; if (t.dataset.llave === llave) continue; await new Promise((ok) => setTimeout(ok, 0)); if (yo !== turnoMuestras) return;
      const w = t.clientWidth || 100, h = t.clientHeight || 60; t.width = w * 2; t.height = h * 2; const x = t.getContext("2d"); x.scale(2, 2); f(x, w, h, diseno, b.dataset.id); t.dataset.llave = llave;
    }
  }
}
let oyendo = null;
function elegirCancion(id) {
  const parar = oyendo === id; cancion = id; guardar("cancion", id); oyendo = null; sonido.despertar();
  if (parar) sonido.callar(); else if (!sonido.prendido) recado("Quedó elegida. Prende el sonido para oírla."); else { sonido.musica(id, () => { if (oyendo === id) { oyendo = null; pintarPanel(); } }); oyendo = id; }
  pintarPanel();
}
function pintarPanel() {
  [...$("#paletas").children].forEach((b, i) => verdad(b, esTema(PALETAS[i])));
  document.querySelectorAll("[data-k]").forEach((b) => {
    const { k, i, n } = b.dataset, junto = k === "todo" ? [...diseno.bola, ...diseno.picos, diseno.puntas] : k === "numeros" && n === "1" ? diseno.numeros : null;
    b.firstChild.style.background = junto && new Set(junto).size > 1 ? `conic-gradient(${junto.join(",")})` : colorDe([k, +i]); verdad(b, k === parte[0] && (parte[1] === undefined || +i === parte[1])); b.ariaLabel = n > 1 ? `Pintar ${donde([k, +i])}` : `Pintar ${donde([k])}`;
  });
  document.querySelectorAll("[data-caja]").forEach((b) => b.classList.toggle("elegida", b.dataset.caja === parte[0]));
  document.querySelectorAll("[data-todo]").forEach((b) => { b.textContent = NOMBRE[b.dataset.todo](); verdad(b, b.dataset.todo === parte[0] && parte[1] === undefined); });
  document.querySelectorAll(".que-pinto").forEach((p) => { p.textContent = "El color pinta " + donde(parte) + "."; }); document.querySelectorAll(".auto").forEach((b) => { b.hidden = parte[0] !== "orilla"; verdad(b, !diseno.orilla); });
  const c = colorDe(parte); document.querySelectorAll("[data-color]").forEach((b) => verdad(b, b.dataset.color === c)); document.querySelectorAll(".colores input").forEach((q) => { q.value = c; });
  document.querySelectorAll("[data-cuantos]").forEach((b) => verdad(b, +b.dataset.cuantos === diseno.cantidad)); $("#solo-picos").hidden = !conPicos();
  for (const [caja, k] of [["#figuras", "figura"], ["#estilos-pico", "estiloPico"], ["#estilos-numero", "estiloNumero"]]) for (const b of $(caja).children) verdad(b, b.dataset.id === diseno[k]);
  document.querySelectorAll("[data-cancion]").forEach((b) => { verdad(b, b.dataset.cancion === cancion); b.classList.toggle("sonando", b.dataset.cancion === oyendo); });
  pintarMuestras();
}
function sorpresa() {
  const r = azar(alAzar(1, 1e9)), p = r.uno(PALETAS), q = r.uno(PALETAS), otro = (l, v) => r.uno(l.filter((e) => e !== v)); sonido.despertar(); sonido.tocar("silbo");
  cambiar({ bola: [...p.bola], picos: r() < 0.5 ? [...p.picos] : [...q.picos], puntas: r() < 0.5 ? p.puntas : q.puntas, numeros: Array(4).fill(p.numeros), orilla: null, figura: otro(FIGURAS.map((e) => e.id), diseno.figura), estiloPico: otro(ESTILOS_PICO.map((e) => e.id), diseno.estiloPico), estiloNumero: otro(ESTILOS_NUMERO.map((e) => e.id), diseno.estiloNumero), cantidad: r.uno([5, 7, 7, 9]) });
}

// ——— Jugar ———
let relojPista = 0;
function pista(t, seg = 0) { const p = $("#pista"); clearTimeout(relojPista); p.textContent = t; p.classList.toggle("ver", !!t); if (seg) relojPista = setTimeout(() => p.classList.remove("ver"), seg * 1000); }
function ponerModo(m) { modo = document.body.dataset.modo = m; if (m !== "jugar") pista(""); }
function empezar() {
  if (!ABIERTA) return;
  vuelta++; sonido.despertar(); sonido.callar(); sonido.preparar(cancion); if (escena.p.sonido) sonido.traer(escena.p.sonido); $("#recado").classList.remove("ver"); $("#final").hidden = true; $("#video").pause(); $("#tira").replaceChildren();
  juego = partido(diseno); escena.semilla = juego.semilla; escena.t = 0; escena.reiniciar(); ponerModo("jugar"); pista("¡Tócala para pegarle!"); $("#pegar").focus({ preventScroll: true });
}
function pegar(x, y) {
  if (modo !== "jugar" || !juego || juego.esperando || juego.listo || document.hidden) return;
  juego.esperando = true; sonido.despertar();
  const dio = escena.toca(x, y), c = escena.centro(), lado = x < c.x ? 1 : -1, este = juego; escena.alzarPalo(x, y, lado); sonido.tocar("silbo");
  if (!dio) { pista("¡Fallaste! Pégale a la piñata", 1.1); setTimeout(() => { este.esperando = false; }, 420); return; }
  const n = este.golpes.length + 1, ultimo = n >= este.total; sonido.tocar(ultimo ? "romper" : "golpe" + (1 + ((n - 1) % 3)), 0.1); if (ultimo && escena.p.sonido) sonido.tocar(escena.p.sonido, 0.1);
  setTimeout(() => {
    if (juego !== este || modo !== "jugar") return;
    const g = escena.planearGolpe(x, y, ultimo); g.lado = lado; este.golpes.push(g); este.listo = ultimo; escena.golpear(g); pista(""); navigator.vibrate?.(ultimo ? [60, 260, 220] : 45);
    if (ultimo) terminar(este); else setTimeout(() => { este.esperando = false; }, 430);
  }, 100);
}
function tomarFoto() { // se toma sola a la mitad de cada golpe
  const este = juego, n = este.fotos.length, c = lienzo(ANCHO_ESC, ALTO_ESC); escena.dibujar(c.getContext("2d"), {}); este.fotos.push(fotoChica(c));
  c.toBlob((b) => { if (!b) return; este.capturas[n] = b; if (juego !== este) return; guardarArchivo("capturas", este.capturas.filter(Boolean)); $("#tira").append(nuevo("li", {}, nuevo("img", { src: URL.createObjectURL(b), alt: `Golpe ${n + 1}` }))); este.trasFoto?.(); }, "image/jpeg", 0.88);
}
const dormir = (ms) => new Promise((r) => setTimeout(r, ms));

async function terminar(este) {
  const yo = vuelta; guardarArchivo("video", null); video = null; setTimeout(() => yo === vuelta && sonido.musica(este.cancion), 1500);
  await dormir(4600); if (yo !== vuelta) return;
  mostrarFinal(este.capturas.filter(Boolean)); $("#armando").hidden = false; $(".barra i").style.transform = "scaleX(0)";
  try {
    await Promise.all([document.fonts.load("60px Chicle"), document.fonts.load("700 40px Rubik")]).catch(() => {});
    const v = await hacerVideo({ diseno: este.d, semilla: este.semilla, golpes: este.golpes, fotos: este.fotos, cancion: este.cancion, extra: escena.p.sonido, piezas: escena.p, fondo: escena.fondo, direccion: CORTA }, (p) => { if (yo === vuelta) $(".barra i").style.transform = `scaleX(${limitar(p, 0, 1)})`; }, () => yo !== vuelta);
    if (yo !== vuelta) return; v.nuevo = NUEVO; guardarArchivo("video", v); ponerVideo(v);
  } catch (e) {
    if (yo !== vuelta) return; console.warn("video", e); $("#armando").hidden = true; avisar("Este navegador no pudo armar el video. Tus fotos sí quedaron: tócalas para compartirlas. Para el video, abre la página en Chrome o Safari.");
  }
}

// ——— Final: video, fotos y compartir ———
function avisar(t) { $("#aviso").textContent = t; $("#aviso").hidden = !t; }
function mostrarFinal(capturas) {
  anioVideo = NUEVO; $("#titulo-final").textContent = `¡Feliz año nuevo ${NUEVO}!`; ponerModo("final"); avisar(""); $("#armando").hidden = true; const v = $("#video"); v.hidden = true; v.removeAttribute("src"); $("#compartir").disabled = $("#bajar").disabled = true; $("#final").hidden = false; $("#final").scrollTop = 0;
  album.forEach((u) => URL.revokeObjectURL(u)); album = [];
  $("#album").replaceChildren(...capturas.map((b, i) => { const u = URL.createObjectURL(b), t = i === capturas.length - 1 ? "¡Se rompió!" : `Golpe ${i + 1}`; album.push(u); return nuevo("li", {}, nuevo("button", { type: "button", onclick: () => verFoto(b, u, i, t) }, nuevo("img", { src: u, alt: "" }), t)); }));
}
let direccionVideo = "";
function ponerVideo(d) {
  anioVideo = d.nuevo || (ABIERTA ? NUEVO : NUEVO - 1); $("#titulo-final").textContent = `¡Feliz año nuevo ${anioVideo}!`; video = d; URL.revokeObjectURL(direccionVideo); direccionVideo = URL.createObjectURL(d.blob); const v = $("#video"); v.src = direccionVideo; v.hidden = false; $("#armando").hidden = true; $("#compartir").disabled = $("#bajar").disabled = false; sonido.callar(); v.play().catch(() => {});
  if (d.ext !== "mp4") avisar("Tu navegador hizo el video en formato WebM. Si WhatsApp no lo acepta, abre la página en Chrome o Safari.");
}
let relojRecado = 0;
function recado(t) { const r = $("#recado"); r.textContent = t; r.classList.add("ver"); clearTimeout(relojRecado); relojRecado = setTimeout(() => r.classList.remove("ver"), 4200); }
let anioVideo = NUEVO; // un video guardado conserva su año
const mensaje = () => `¡Feliz año nuevo ${anioVideo}! 🪅 Así rompí mi piñata del ${anioVideo - 1}. Rompe la tuya en Adiós año viejo: ${PAGINA}`;
function descargar(blob, nombre) { const u = URL.createObjectURL(blob), a = nuevo("a", { href: u, download: nombre }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); }
async function copiar(t) { try { await navigator.clipboard.writeText(t); return true; } catch { return false; } }
async function compartirArchivo(blob, nombre) {
  const f = new File([blob], nombre, { type: blob.type });
  if (navigator.canShare?.({ files: [f] })) {
    try { await navigator.share({ files: [f], text: mensaje() }); return; } catch (e) { if (e.name === "AbortError") return; console.warn("compartir", e); }
  }
  descargar(blob, nombre); recado((await copiar(mensaje())) ? "Se descargó y copié el mensaje con la página: pégalo al mandarlo." : "Se descargó. Mándalo desde tu galería.");
}
async function mandarPagina() {
  if (navigator.share) { try { await navigator.share({ title: "Adiós año viejo", text: `Rompe tu piñata del ${VIEJO} y recibe el ${NUEVO} 🪅`, url: PAGINA }); return; } catch (e) { if (e.name === "AbortError") return; } }
  recado((await copiar(PAGINA)) ? "Listo, copié la dirección de la página." : PAGINA);
}
let fotoActual = null;
function verFoto(b, u, i) { fotoActual = [b, `pinata-golpe-${i + 1}.jpg`]; $("#foto img").src = u; $("#foto img").alt = `Captura del golpe ${i + 1}`; $("#video").pause(); $("#foto").showModal(); }
function aEditar() { vuelta++; juego = null; sonido.callar(); $("#video").pause(); $("#final").hidden = true; escena.t = 0; escena.reiniciar(); ponerModo("editar"); revisarUltimo(); }
async function revisarUltimo() { const v = await leerArchivo("video"); document.querySelectorAll("[data-ultimo]").forEach((b) => { b.hidden = !v?.blob; }); }

// ——— Arranque ———
$("#romper").onclick = empezar; $("#otra").onclick = empezar; $("#editar").onclick = $("#cerrar-final").onclick = $("#volver").onclick = aEditar; $("#sorpresa").onclick = sorpresa;
$("#compartir").onclick = () => video && compartirArchivo(video.blob, `feliz-${anioVideo}.` + video.ext); $("#bajar").onclick = () => { if (video) { descargar(video.blob, `feliz-${anioVideo}.` + video.ext); recado("Descargando tu video…"); } }; $("#enlace").onclick = mandarPagina;
$("#foto-compartir").onclick = () => compartirArchivo(...fotoActual); $("#foto-bajar").onclick = () => descargar(...fotoActual); $("#foto-cerrar").onclick = () => $("#foto").close();
const verUltimo = async () => { const [v, c] = [await leerArchivo("video"), await leerArchivo("capturas")]; if (!v?.blob) return; vuelta++; mostrarFinal(c || []); ponerVideo(v); };
document.querySelectorAll("[data-ultimo]").forEach((b) => { b.onclick = verUltimo; });
const pintarSonido = () => $("#sonido").setAttribute("aria-pressed", sonido.prendido); $("#sonido").onclick = () => { sonido.prendido = !sonido.prendido; guardar("sonido", sonido.prendido); pintarSonido(); if (sonido.prendido) { sonido.despertar(); sonido.tocar("golpe1"); } else sonido.callar(); }; pintarSonido();
tela.addEventListener("pointerdown", (e) => { if (modo === "jugar") { e.preventDefault(); pegar(...aEscenario(e)); } else if (modo === "editar" && !quieto && escena) { const [x] = aEscenario(e); escena.om += x < 360 ? 0.3 : -0.3; escena.gv += x < 360 ? 1.4 : -1.4; } });
$("#pegar").onclick = () => { const c = escena.centro(); pegar(c.x + alAzar(-150, 150), c.y + alAzar(-120, 130)); };
addEventListener("resize", medir); new ResizeObserver(medir).observe($("#foro"));
if (!PALETAS.some(esTema)) parte = ["bola"];
if (!ABIERTA) { document.body.dataset.cerrada = ""; $("#vuelve").textContent = `La piñata ya se guardó. Vuelve el ${ABRE.dia} de ${["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"][ABRE.mes - 1]} para romper el ${VIEJO} y recibir el ${NUEVO}.`; }
armarPanel(); medir(); rehacer(); pintarPanel(); revisarUltimo(); requestAnimationFrame(cuadro); setTimeout(() => sonido.preparar(cancion), 600);
document.fonts?.load("60px Chicle").catch(() => {});

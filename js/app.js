// Pantallas: decorar → pegarle → video para compartir.
import { lienzo, limitar, mezclar, azar, claro, oscuro, luz } from "./base.js";
import { PALETAS, COLORES, ESTILOS_PICO, revisarDiseno, hacerPiezas, muestraPico, muestraNumero } from "./pinata.js";
import { ESTILOS_NUMERO } from "./numeros.js";
import { Escena, hacerFondo, ANCHO_ESC, ALTO_ESC } from "./escena.js?v=5";
import { Sonido, CANCIONES } from "./sonido.js?v=5";
import { hacerVideo, fotoChica } from "./video.js?v=5";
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
  if (modo === "editar" && !lado) { const libre = alto - $("#panel").offsetHeight, z = Math.min(ancho / 700, (libre - 58) / 690); return { x: 360, y: 552 - (58 + (libre - 58) / 2 - alto / 2) / z, z }; }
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
const PARTES = [["Toda", "todo", 0], ["Bola", "bola", 3], ["Picos", "picos", 2], ["Puntas", "puntas", 0], ["Números", "numeros", 0]];
// parte = [cuál] pinta la parte completa; [cuál, i] solo ese color.
const esTema = () => PALETAS.some((p) => JSON.stringify([p.bola, p.picos, p.puntas, p.numeros]) === JSON.stringify([diseno.bola, diseno.picos, diseno.puntas, diseno.numeros]));
const colorDe = ([k, i]) => (k === "todo" ? diseno.bola[0] : Array.isArray(diseno[k]) ? diseno[k][i || 0] : diseno[k]);
const tono = (c, t) => (luz(c) > 0.72 ? oscuro(c, t * 0.55) : claro(c, t)); // mismo color, otro tono, para que se noten los flecos
const FAMILIA = { bola: (c) => [c, tono(c, 0.42), oscuro(c, 0.26)], picos: (c) => [c, tono(c, 0.42)] };
function ponerColor(c, op) {
  const d = structuredClone(diseno), [k, i] = parte;
  if (k === "todo") Object.assign(d, { bola: FAMILIA.bola(c), picos: FAMILIA.picos(c), puntas: oscuro(c, 0.2), numeros: luz(c) > 0.55 ? "#7a1f1a" : "#fff3d6" });
  else if (!FAMILIA[k]) d[k] = c; else if (i === undefined) d[k] = FAMILIA[k](c); else d[k][i] = c;
  cambiar(d, op);
}

function armarPanel() {
  PALETAS.forEach((p) => $("#paletas").append(nuevo("button", { type: "button", onclick: () => cambiar({ ...diseno, bola: [...p.bola], picos: [...p.picos], puntas: p.puntas, numeros: p.numeros }) }, nuevo("i", {}, ...[...p.bola.slice(0, 2), p.picos[1], p.puntas].map((c) => { const b = nuevo("b"); b.style.background = c; return b; })), p.nombre)));
  for (const [nombre, k, n] of PARTES) {
    const t = nuevo("button", { type: "button", textContent: nombre, onclick: () => { parte = [k]; pintarPanel(); } }), s = nuevo("span"); t.dataset.todo = k;
    for (let i = 0; i < (n || 1); i++) { const b = nuevo("button", { type: "button", ariaLabel: n ? `${nombre}, solo el color ${i + 1}` : nombre, onclick: () => { parte = n ? [k, i] : [k]; pintarPanel(); } }, nuevo("i")); b.dataset.parte = k + i; s.append(b); }
    const caja = nuevo("div", {}, s, t); caja.dataset.caja = k; $("#partes").append(caja);
  }
  COLORES.forEach((c) => { const b = nuevo("button", { type: "button", ariaLabel: "Color " + c, onclick: () => ponerColor(c) }); b.style.background = c; b.dataset.color = c; $("#colores").append(b); });
  const otro = nuevo("input", { type: "color", ariaLabel: "Otro color" }); otro.oninput = () => ponerColor(otro.value, { brinco: false }); otro.id = "otro-color"; $("#colores").append(nuevo("label", {}, "+", otro));
  [5, 7, 9].forEach((n) => { const b = nuevo("button", { type: "button", textContent: n + " picos", onclick: () => cambiar({ ...diseno, cantidad: n }) }); b.dataset.n = n; $("#cantidad").append(b); });
  for (const [caja, lista, k] of [["#estilos-pico", ESTILOS_PICO, "estiloPico"], ["#estilos-numero", ESTILOS_NUMERO, "estiloNumero"]]) lista.forEach((e) => { const b = nuevo("button", { type: "button", onclick: () => cambiar({ ...diseno, [k]: e.id }) }, nuevo("canvas"), e.nombre); b.dataset.id = e.id; $(caja).append(b); });
  for (const g of [...new Set(CANCIONES.map((c) => c.grupo))]) { $("#canciones").append(nuevo("h3", { textContent: g })); for (const c of CANCIONES.filter((q) => q.grupo === g)) { const b = nuevo("button", { type: "button", onclick: () => elegirCancion(c.id) }, nuevo("b", { textContent: c.nombre }), nuevo("small", { textContent: c.dato })); b.dataset.cancion = c.id; $("#canciones").append(b); } }
  const tabs = [...document.querySelectorAll("[role=tab]")];
  const abrir = (t) => { tabs.forEach((q) => { const si = q === t; q.setAttribute("aria-selected", si); q.tabIndex = si ? 0 : -1; $("#" + q.getAttribute("aria-controls")).hidden = !si; }); $(".hojas").scrollTop = 0; pintarPanel(); };
  tabs.forEach((t, i) => { t.onclick = () => abrir(t); t.onkeydown = (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const q = tabs[(i + d + tabs.length) % tabs.length]; q.focus(); abrir(q); } }; });
}
let oyendo = null;
function elegirCancion(id) {
  const parar = oyendo === id; cancion = id; guardar("cancion", id); oyendo = null; sonido.despertar();
  if (parar) sonido.callar(); else if (!sonido.prendido) recado("Quedó elegida. Prende el sonido para oírla."); else { sonido.musica(id, () => { if (oyendo === id) { oyendo = null; pintarPanel(); } }); oyendo = id; }
  pintarPanel();
}
function pintarPanel() {
  [...$("#paletas").children].forEach((b, i) => { const p = PALETAS[i]; verdad(b, JSON.stringify([p.bola, p.picos, p.puntas, p.numeros]) === JSON.stringify([diseno.bola, diseno.picos, diseno.puntas, diseno.numeros])); });
  document.querySelectorAll("[data-parte]").forEach((b) => { const k = b.dataset.parte, q = [k.slice(0, -1), +k.slice(-1)]; b.firstChild.style.background = q[0] === "todo" ? `conic-gradient(${[...diseno.bola, ...diseno.picos, diseno.puntas].join(",")})` : colorDe(q); verdad(b, q[0] === parte[0] && (parte[1] === undefined || q[1] === parte[1])); });
  document.querySelectorAll("[data-caja]").forEach((b) => b.classList.toggle("elegida", b.dataset.caja === parte[0])); document.querySelectorAll("[data-todo]").forEach((b) => verdad(b, b.dataset.todo === parte[0] && parte[1] === undefined));
  $("#que-pinto").textContent = parte[0] === "todo" ? "El color pinta toda la piñata" : parte[1] === undefined ? { bola: "El color pinta toda la bola", picos: "El color pinta todos los picos", puntas: "El color pinta las puntas", numeros: "El color pinta los números" }[parte[0]] : `El color pinta solo el color ${parte[1] + 1} de ${parte[0] === "bola" ? "la bola" : "los picos"}`;
  document.querySelectorAll("[data-cancion]").forEach((b) => { verdad(b, b.dataset.cancion === cancion); b.classList.toggle("sonando", b.dataset.cancion === oyendo); });
  const c = colorDe(parte); document.querySelectorAll("[data-color]").forEach((b) => verdad(b, b.dataset.color === c)); $("#otro-color").value = c;
  document.querySelectorAll("[data-n]").forEach((b) => verdad(b, +b.dataset.n === diseno.cantidad));
  for (const [caja, k, f] of [["#estilos-pico", "estiloPico", muestraPico], ["#estilos-numero", "estiloNumero", muestraNumero]]) { if ($(caja).closest("[role=tabpanel]").hidden) continue; for (const b of $(caja).children) { verdad(b, b.dataset.id === diseno[k]); const t = b.firstChild, w = t.clientWidth || 100, h = t.clientHeight || 60; t.width = w * 2; t.height = h * 2; const x = t.getContext("2d"); x.scale(2, 2); f(x, w, h, diseno, b.dataset.id); } }
}
function sorpresa() {
  const r = azar(alAzar(1, 1e9)), p = r.uno(PALETAS), q = r.uno(PALETAS), otro = (l, v) => r.uno(l.filter((e) => e !== v)); sonido.despertar(); sonido.tocar("silbo");
  cambiar({ bola: [...p.bola], picos: r() < 0.5 ? [...p.picos] : [...q.picos], puntas: r() < 0.5 ? p.puntas : q.puntas, numeros: p.numeros, estiloPico: otro(ESTILOS_PICO.map((e) => e.id), diseno.estiloPico), estiloNumero: otro(ESTILOS_NUMERO.map((e) => e.id), diseno.estiloNumero), cantidad: r.uno([5, 7, 7, 9]) });
}

// ——— Jugar ———
let relojPista = 0;
function pista(t, seg = 0) { const p = $("#pista"); clearTimeout(relojPista); p.textContent = t; p.classList.toggle("ver", !!t); if (seg) relojPista = setTimeout(() => p.classList.remove("ver"), seg * 1000); }
function ponerModo(m) { modo = document.body.dataset.modo = m; if (m !== "jugar") pista(""); }
function empezar() {
  vuelta++; sonido.despertar(); sonido.callar(); sonido.preparar(cancion); $("#recado").classList.remove("ver"); $("#final").hidden = true; $("#video").pause(); $("#tira").replaceChildren();
  juego = partido(diseno); escena.semilla = juego.semilla; escena.t = 0; escena.reiniciar(); ponerModo("jugar"); pista("¡Tócala para pegarle!"); $("#pegar").focus({ preventScroll: true });
}
function pegar(x, y) {
  if (modo !== "jugar" || !juego || juego.esperando || juego.listo || document.hidden) return;
  juego.esperando = true; sonido.despertar();
  const dio = escena.toca(x, y), c = escena.centro(), lado = x < c.x ? 1 : -1, este = juego; escena.alzarPalo(x, y, lado); sonido.tocar("silbo");
  if (!dio) { pista("¡Fallaste! Pégale a la piñata", 1.1); setTimeout(() => { este.esperando = false; }, 420); return; }
  const n = este.golpes.length + 1, ultimo = n >= este.total; sonido.tocar(ultimo ? "romper" : "golpe" + (1 + ((n - 1) % 3)), 0.1);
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
    const v = await hacerVideo({ diseno: este.d, semilla: este.semilla, golpes: este.golpes, fotos: este.fotos, cancion: este.cancion, piezas: escena.p, fondo: escena.fondo, direccion: CORTA }, (p) => { if (yo === vuelta) $(".barra i").style.transform = `scaleX(${limitar(p, 0, 1)})`; }, () => yo !== vuelta);
    if (yo !== vuelta) return; guardarArchivo("video", v); ponerVideo(v);
  } catch (e) {
    if (yo !== vuelta) return; console.warn("video", e); $("#armando").hidden = true; avisar("Este navegador no pudo armar el video. Tus fotos sí quedaron: tócalas para compartirlas. Para el video, abre la página en Chrome o Safari.");
  }
}

// ——— Final: video, fotos y compartir ———
function avisar(t) { $("#aviso").textContent = t; $("#aviso").hidden = !t; }
function mostrarFinal(capturas) {
  ponerModo("final"); avisar(""); $("#armando").hidden = true; const v = $("#video"); v.hidden = true; v.removeAttribute("src"); $("#compartir").disabled = $("#bajar").disabled = true; $("#final").hidden = false; $("#final").scrollTop = 0;
  album.forEach((u) => URL.revokeObjectURL(u)); album = [];
  $("#album").replaceChildren(...capturas.map((b, i) => { const u = URL.createObjectURL(b), t = i === capturas.length - 1 ? "¡Se rompió!" : `Golpe ${i + 1}`; album.push(u); return nuevo("li", {}, nuevo("button", { type: "button", onclick: () => verFoto(b, u, i, t) }, nuevo("img", { src: u, alt: "" }), t)); }));
}
let direccionVideo = "";
function ponerVideo(d) {
  video = d; URL.revokeObjectURL(direccionVideo); direccionVideo = URL.createObjectURL(d.blob); const v = $("#video"); v.src = direccionVideo; v.hidden = false; $("#armando").hidden = true; $("#compartir").disabled = $("#bajar").disabled = false; sonido.callar(); v.play().catch(() => {});
  if (d.ext !== "mp4") avisar("Tu navegador hizo el video en formato WebM. Si WhatsApp no lo acepta, abre la página en Chrome o Safari.");
}
let relojRecado = 0;
function recado(t) { const r = $("#recado"); r.textContent = t; r.classList.add("ver"); clearTimeout(relojRecado); relojRecado = setTimeout(() => r.classList.remove("ver"), 4200); }
const TEXTO = "¡Feliz año nuevo 2027! 🪅 Así rompí mi piñata del 2026. Rompe la tuya aquí: " + PAGINA;
function descargar(blob, nombre) { const u = URL.createObjectURL(blob), a = nuevo("a", { href: u, download: nombre }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); }
async function copiar(t) { try { await navigator.clipboard.writeText(t); return true; } catch { return false; } }
async function compartirArchivo(blob, nombre) {
  const f = new File([blob], nombre, { type: blob.type });
  if (navigator.canShare?.({ files: [f] })) {
    try { await navigator.share({ files: [f], text: TEXTO }); return; } catch (e) { if (e.name === "AbortError") return; console.warn("compartir", e); }
  }
  descargar(blob, nombre); recado((await copiar(TEXTO)) ? "Se descargó y copié el mensaje con la página: pégalo al mandarlo." : "Se descargó. Mándalo desde tu galería.");
}
async function mandarPagina() {
  if (navigator.share) { try { await navigator.share({ title: "Rompe tu piñata 2026", text: "Rompe tu piñata del 2026 y recibe el 2027 🪅", url: PAGINA }); return; } catch (e) { if (e.name === "AbortError") return; } }
  recado((await copiar(PAGINA)) ? "Listo, copié la dirección de la página." : PAGINA);
}
let fotoActual = null;
function verFoto(b, u, i) { fotoActual = [b, `pinata-golpe-${i + 1}.jpg`]; $("#foto img").src = u; $("#foto img").alt = `Captura del golpe ${i + 1}`; $("#video").pause(); $("#foto").showModal(); }
function aEditar() { vuelta++; juego = null; sonido.callar(); $("#video").pause(); $("#final").hidden = true; escena.t = 0; escena.reiniciar(); ponerModo("editar"); revisarUltimo(); }
async function revisarUltimo() { const v = await leerArchivo("video"); $("#ver-ultimo").hidden = !v?.blob; }

// ——— Arranque ———
$("#romper").onclick = empezar; $("#otra").onclick = empezar; $("#editar").onclick = $("#cerrar-final").onclick = $("#volver").onclick = aEditar; $("#sorpresa").onclick = sorpresa;
$("#compartir").onclick = () => video && compartirArchivo(video.blob, "feliz-2027." + video.ext); $("#bajar").onclick = () => { if (video) { descargar(video.blob, "feliz-2027." + video.ext); recado("Descargando tu video…"); } }; $("#enlace").onclick = mandarPagina;
$("#foto-compartir").onclick = () => compartirArchivo(...fotoActual); $("#foto-bajar").onclick = () => descargar(...fotoActual); $("#foto-cerrar").onclick = () => $("#foto").close();
$("#ver-ultimo").onclick = async () => { const [v, c] = [await leerArchivo("video"), await leerArchivo("capturas")]; if (!v?.blob) return; vuelta++; mostrarFinal(c || []); ponerVideo(v); };
const pintarSonido = () => $("#sonido").setAttribute("aria-pressed", sonido.prendido); $("#sonido").onclick = () => { sonido.prendido = !sonido.prendido; guardar("sonido", sonido.prendido); pintarSonido(); if (sonido.prendido) { sonido.despertar(); sonido.tocar("golpe1"); } else sonido.callar(); }; pintarSonido();
tela.addEventListener("pointerdown", (e) => { if (modo === "jugar") { e.preventDefault(); pegar(...aEscenario(e)); } else if (modo === "editar" && !quieto && escena) { const [x] = aEscenario(e); escena.om += x < 360 ? 0.3 : -0.3; escena.gv += x < 360 ? 1.4 : -1.4; } });
$("#pegar").onclick = () => { const c = escena.centro(); pegar(c.x + alAzar(-150, 150), c.y + alAzar(-120, 130)); };
addEventListener("resize", medir); new ResizeObserver(medir).observe($("#foro"));
if (!esTema()) parte = ["bola"];
armarPanel(); medir(); rehacer(); pintarPanel(); revisarUltimo(); requestAnimationFrame(cuadro); setTimeout(() => sonido.preparar(cancion), 600);
document.fonts?.load("60px Chicle").catch(() => {});

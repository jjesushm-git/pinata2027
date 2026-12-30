// Fechas de la piñata. Todo sale de aquí: qué año se rompe, cuál llega y cuándo está abierta.
export const ABRE = { mes: 12, dia: 1 };  // se abre sola este día…
export const CIERRA = { mes: 1, dia: 6 }; // …y este es el último día que se puede romper

const num = (m, d) => m * 100 + d;
export function temporada(fecha) {
  const a = fecha.getFullYear(), hoy = num(fecha.getMonth() + 1, fecha.getDate());
  const viejo = hoy <= num(CIERRA.mes, CIERRA.dia) ? a - 1 : a; // en enero todavía se rompe el que acaba de terminar
  return { viejo, nuevo: viejo + 1, abierta: hoy <= num(CIERRA.mes, CIERRA.dia) || hoy >= num(ABRE.mes, ABRE.dia) };
}
// Para probar otra fecha: agregar ?fecha=2027-12-20 a la dirección.
const pedida = typeof location !== "undefined" && /[?&]fecha=(\d{4})-(\d\d)-(\d\d)/.exec(location.search || "");
const hoy = temporada(pedida ? new Date(+pedida[1], pedida[2] - 1, +pedida[3]) : new Date());
export const VIEJO = hoy.viejo, NUEVO = hoy.nuevo, ABIERTA = hoy.abierta;
export const cifras = (a) => String(a).split("").map(Number);

// Hace las cuentas del sonido fuera de la pantalla principal.
import { fabricar } from "./sonido.js?v=6";
onmessage = ({ data: { n, tipo, args } }) => { const pista = fabricar(tipo, args); postMessage({ n, pista }, pista.map((c) => c.buffer)); };

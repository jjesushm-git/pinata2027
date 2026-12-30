// Todo se queda en el celular de cada quien. Las claves empiezan con "pinata2027" para no tocar nada de otras páginas.
const K = "pinata2027:";
export const leer = (k) => { try { return JSON.parse(localStorage.getItem(K + k)); } catch { return null; } };
export const guardar = (k, v) => { try { localStorage.setItem(K + k, JSON.stringify(v)); } catch {} };

let base = null;
const abrir = () => (base ||= new Promise((ok, mal) => {
  const s = indexedDB.open("pinata2027", 1); s.onupgradeneeded = () => s.result.createObjectStore("cosas"); s.onsuccess = () => ok(s.result); s.onerror = () => mal(s.error);
}).catch((e) => { base = null; throw e; }));
async function pedir(modo, f) { const b = await abrir(); return new Promise((ok, mal) => { const t = b.transaction("cosas", modo), s = f(t.objectStore("cosas")); t.oncomplete = () => ok(s?.result); t.onerror = t.onabort = () => mal(t.error); }); }
export const leerArchivo = (k) => pedir("readonly", (c) => c.get(k)).catch(() => null);
export const guardarArchivo = (k, v) => pedir("readwrite", (c) => c.put(v, k)).catch((e) => { console.warn("guardar", k, e); });

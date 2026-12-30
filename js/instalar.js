// Instalar como app: botón que instala donde el navegador deja, y si no, los pasos para ese celular.
// Los botones llevan [data-instalar]; [data-instalada] se ve cuando ya está instalada. No toca datos guardados.
(function () {
  const CFG = window.INSTALAR; // { nombre: como se llama la app, icono: como sale bajo el ícono }
  const ua = navigator.userAgent;
  const enlace = location.origin + location.pathname.replace(/index\.html$/, '');
  const esIphone = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const esAndroid = !esIphone && /Android/.test(ua);
  // Navegador de adentro de otra app (Facebook, Instagram, TikTok…): ahí nunca se puede instalar.
  const dentroDeOtra = /FBAN|FBAV|FB_IAB|Instagram|WhatsApp|musical_ly|Bytedance|Line\/|; wv\)/i.test(ua) || (esIphone && !/Safari\//.test(ua));
  const esChrome = esAndroid && /Chrome\//.test(ua) && !/SamsungBrowser|EdgA|OPR\/|OPT\/|MiuiBrowser|HuaweiBrowser|YaBrowser|UCBrowser|DuckDuckGo|VivoBrowser|HeyTapBrowser/i.test(ua);
  const esSafari = esIphone && !/CriOS|FxiOS|EdgiOS|OPiOS|OPT\/|DuckDuckGo|GSA\//.test(ua);
  const abiertaComoApp = () => navigator.standalone === true || ['standalone', 'fullscreen', 'minimal-ui'].some(m => matchMedia(`(display-mode: ${m})`).matches);
  let permiso = null, instalada = false, d = null, cual = '';

  const el = (t, c, ...h) => { const n = document.createElement(t); if (c) n.className = c; n.append(...h); return n; };
  const boton = (c, txt, fn) => { const b = el('button', c, txt); b.type = 'button'; b.onclick = fn; return b; };
  const COMPARTIR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M8 6.500L12 3l4 3.500M8 10H6v11h12V10h-2"/></svg>';
  const paso = (html) => { const l = el('li'); l.innerHTML = html; return l; }; // solo textos fijos de este archivo

  function pintar() {
    const app = abiertaComoApp();
    document.querySelectorAll('[data-instalar]').forEach(n => { n.hidden = app || instalada; });
    document.querySelectorAll('[data-instalada]').forEach(n => { n.hidden = app || !instalada; });
  }

  async function instalar() {
    if (!permiso) { mostrar(); return; }
    const p = permiso; permiso = null;
    let r = null;
    try { p.prompt(); r = await p.userChoice; } catch (e) { mostrar(); return; }
    if (r && r.outcome === 'accepted') mostrar('listo'); else if (d && d.open) mostrar(cual);
  }

  async function copiar(ev) {
    const b = ev.currentTarget;
    try { await navigator.clipboard.writeText(enlace); b.textContent = 'Enlace copiado'; }
    catch (e) {
      const i = el('input', 'inst-enlace'); i.readOnly = true; i.value = enlace; i.setAttribute('aria-label', 'Enlace'); b.replaceWith(i); i.focus(); i.select();
    }
  }
  const abrirChrome = () => {
    const u = new URL(enlace);
    const a = el('a', 'fuerte', 'Abrir en Chrome');
    a.href = `intent://${u.host}${u.pathname}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(enlace)};end`;
    return a;
  };

  function mostrar(que) {
    cual = que || (esIphone ? 'iphone' : esAndroid ? 'android' : 'compu');
    if (!d) {
      d = el('dialog', 'inst'); d.setAttribute('aria-labelledby', 'instT');
      d.addEventListener('click', e => { if (e.target === d) d.close(); });
      document.body.append(d);
    }
    const t = el('h2', '', cual === 'listo' ? 'Ya casi está' : cual === 'icono' ? '¿No ves el ícono?' : `Instalar ${CFG.nombre}`); t.id = 'instT';
    const cuerpo = [t]; const pasos = el('ol'); const acc = el('div', 'inst-acc');
    const nota = (x) => el('p', 'inst-nota', x);

    if (!['listo', 'icono'].includes(cual)) {
      const lados = [['android', 'Android'], ['iphone', 'iPhone']]; if (!esAndroid && !esIphone) lados.push(['compu', 'Computadora']);
      const f = el('div', 'inst-lados');
      for (const [k, n] of lados) { const b = boton('', n, () => mostrar(k)); b.setAttribute('aria-pressed', String(k === cual)); f.append(b); }
      cuerpo.push(f);
    }

    if (cual === 'listo') {
      cuerpo.push(nota(`El ícono «${CFG.icono}» sale en tu pantalla o en la lista de tus apps. Puede tardar un minuto.`));
    } else if (cual === 'icono') {
      pasos.append(paso(`Abre la lista de todas tus apps y busca <b>${CFG.icono}</b>.`), paso('Déjalo presionado y arrástralo a tu pantalla.'), paso('Si no aparece, reinicia el celular y búscalo otra vez.'));
      cuerpo.push(pasos);
    } else if (cual === 'android' && esAndroid && (dentroDeOtra || !esChrome)) {
      cuerpo.push(nota(dentroDeOtra ? 'Abriste esta página dentro de otra app y desde aquí no se puede instalar.' : 'Este navegador no siempre deja instalarla. Con Chrome sí se puede.'));
      pasos.append(paso('Toca <b>Abrir en Chrome</b> aquí abajo.'), paso('Ya en Chrome, toca <b>Instalar la app</b>.'));
      cuerpo.push(pasos); acc.append(abrirChrome(), boton('suave', 'Copiar el enlace', copiar));
    } else if (cual === 'android') {
      if (!esAndroid) pasos.append(paso('Abre esta página en <b>Chrome</b>.'));
      if (permiso && esAndroid) {
        cuerpo.push(nota('Tu celular ya está listo para instalarla.'));
        acc.append(boton('fuerte', 'Instalar ahora', instalar));
      } else {
        pasos.append(paso('Toca los tres puntos <b>⋮</b> de arriba a la derecha.'), paso('Toca <b>Instalar y crear acceso directo</b> o <b>Agregar a la pantalla principal</b>.'), paso('Elige <b>Instalar</b> y espera a que salga el ícono.'));
        cuerpo.push(pasos, nota('¿No te sale? En ese mismo menú toca «Abrir en Chrome» y repite los pasos. En una ventana de incógnito no se puede.'));
      }
    } else if (cual === 'iphone') {
      if (esIphone && dentroDeOtra) {
        cuerpo.push(nota('Abriste esta página dentro de otra app y desde aquí no se puede instalar.'));
        pasos.append(paso('Copia el enlace aquí abajo.'), paso('Abre <b>Safari</b> y pégalo arriba, donde va la dirección.'));
        acc.append(boton('fuerte', 'Copiar el enlace', copiar));
      } else if (!esSafari) pasos.append(paso('Abre esta página en <b>Safari</b>.'));
      pasos.append(paso(`Toca <b>Compartir</b> ${COMPARTIR}. Si no lo ves, está dentro de los tres puntos <b>•••</b> junto a la dirección.`), paso('Baja y toca <b>Agregar a Inicio</b>.'), paso('Deja prendido <b>Abrir como app web</b> y toca <b>Agregar</b>.'));
      cuerpo.push(pasos);
    } else {
      if (permiso) acc.append(boton('fuerte', 'Instalar ahora', instalar));
      else pasos.append(paso('Abre esta página en <b>Chrome</b> o <b>Edge</b>.'), paso('Al final de la barra de la dirección, toca el ícono de instalar.'));
      cuerpo.push(pasos);
    }
    acc.append(boton('suave', cual === 'listo' ? 'Entendido' : 'Cerrar', () => d.close()));
    d.replaceChildren(...cuerpo, acc);
    if (!d.open) d.showModal();
  }

  addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault(); permiso = e; instalada = false; pintar();
    if (d && d.open && (cual === 'compu' || (cual === 'android' && esAndroid))) mostrar(cual); // ya se puede: cambia los pasos por el botón
  });
  addEventListener('appinstalled', () => { permiso = null; instalada = true; pintar(); });
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('[data-instalar],[data-sin-icono]'); if (!b) return;
    e.preventDefault(); if (b.hasAttribute('data-instalar')) instalar(); else mostrar('icono');
  });
  pintar();
  if (navigator.getInstalledRelatedApps) navigator.getInstalledRelatedApps().then(l => { if (l.length && !permiso) { instalada = true; pintar(); } }).catch(() => {});
  if ('serviceWorker' in navigator) addEventListener('load', () => { navigator.serviceWorker.register('./sw.js').catch(e => console.warn('sw', e)); });
})();

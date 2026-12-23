// Los enlaces salen de una planilla de Google publicada como CSV: Danny la edita y esta página se actualiza sola.
// Si la planilla no responde, queda la lista que ya viene escrita en la página.
// Columna E "Imagen" (opcional): el nombre de una foto del sitio (ej. crew.jpg) o el link de una imagen.
// Si está vacía, la página pone sola el ícono oficial (WhatsApp, YouTube, Instagram, mapa)
// o la miniatura del video si el enlace es un video de YouTube.
// A quien llega desde Instagram (link de la bio con ?utm_source=instagram, o el navegador de la app)
// no se le muestra el enlace a Instagram, porque ya está ahí.
(() => {
  const CSV = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRpyRK1hbkyOLAlHgV5JvNrwv-ZxKe8ad75upeKA-esIcKcVdj-G9YUC3KUhXsysma9Vs3XuXnHsHp9/pub?gid=0&single=true&output=csv';
  const lista = document.getElementById('enlaces-lista');
  if (!lista) return;

  const desdeInstagram = (() => {
    try {
      const q = new URLSearchParams(location.search);
      if (/^(instagram|ig)$/i.test(q.get('utm_source') || q.get('src') || '')) return true;
    } catch (e) {}
    return /Instagram/i.test(navigator.userAgent || '');
  })();
  const esInstagram = url => /(^|\.)instagram\.com$/i.test((() => { try { return new URL(url, location.href).hostname; } catch (e) { return ''; } })());

  if (desdeInstagram) lista.querySelectorAll('a[href]').forEach(a => { if (esInstagram(a.href)) a.closest('li').remove(); });
  if (!window.fetch) return;

  function filas(texto) {
    const out = []; let fila = [], celda = '', comillas = false;
    for (let i = 0; i < texto.length; i++) {
      const c = texto[i];
      if (comillas) {
        if (c === '"' && texto[i + 1] === '"') { celda += '"'; i++; }
        else if (c === '"') comillas = false;
        else celda += c;
      } else if (c === '"') comillas = true;
      else if (c === ',') { fila.push(celda); celda = ''; }
      else if (c === '\n' || c === '\r') {
        if (c === '\r' && texto[i + 1] === '\n') i++;
        fila.push(celda); celda = ''; out.push(fila); fila = [];
      } else celda += c;
    }
    if (celda || fila.length) { fila.push(celda); out.push(fila); }
    return out;
  }

  function host(url) {
    try { return new URL(url).hostname.replace(/^www\./, '').toLowerCase(); } catch (e) { return ''; }
  }

  // Ícono oficial según adónde lleva el enlace.
  function iconoDe(url) {
    const h = host(url);
    if (h === 'wa.me' || h.endsWith('whatsapp.com')) return 'whatsapp';
    if (h === 'youtu.be' || h.endsWith('youtube.com')) return 'youtube';
    if (h.endsWith('instagram.com')) return 'instagram';
    if (h.startsWith('maps.') || h === 'maps.app.goo.gl' || (/(^|\.)google\.[a-z.]+$/.test(h) && /\/maps/.test(url))) return 'googlemaps';
    return '';
  }

  // Código del video si el enlace es un video de YouTube (no un canal).
  function videoDe(url) {
    try {
      const u = new URL(url), h = host(url);
      if (h === 'youtu.be') return u.pathname.slice(1).split('/')[0];
      if (h.endsWith('youtube.com')) {
        if (u.searchParams.get('v')) return u.searchParams.get('v');
        const m = u.pathname.match(/^\/(shorts|embed|live)\/([\w-]+)/);
        if (m) return m[2];
      }
    } catch (e) {}
    return '';
  }

  // Lo que Danny escribe en la columna Imagen.
  function fotoDe(valor) {
    const v = (valor || '').trim();
    if (!v) return null;
    if (/^https:\/\//i.test(v)) {
      const drive = v.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=\w+&)?id=)([\w-]+)/);
      return { src: drive ? 'https://drive.google.com/thumbnail?id=' + drive[1] + '&sz=w240' : v };
    }
    const nombre = v.replace(/^\/?assets\//i, '');
    if (/^[\w-]+(\/[\w-]+)*\.(jpe?g|png|webp|gif|avif)$/i.test(nombre)) {
      return { src: 'assets/enlaces/' + nombre, otra: 'assets/' + nombre };
    }
    return null;
  }

  function icono(nombre) {
    const s = document.createElement('span');
    s.className = 'enlace-icono'; s.setAttribute('aria-hidden', 'true');
    s.style.setProperty('--icono', 'url(assets/iconos/' + nombre + '.svg)');
    return s;
  }

  function imagen(src, otra, siFalla) {
    const img = document.createElement('img');
    img.className = 'enlace-foto'; img.alt = ''; img.width = 64; img.height = 64; img.decoding = 'async';
    img.addEventListener('error', () => {
      if (otra && img.src.indexOf(otra) === -1) img.src = otra;
      else img.replaceWith(siFalla());
    });
    img.src = src;
    return img;
  }

  function visual(i) {
    const ic = iconoDe(i.url);
    const plan = () => icono(ic || 'angelus');
    const foto = fotoDe(i.imagen);
    if (foto) return imagen(foto.src, foto.otra, plan);
    const video = videoDe(i.url);
    if (video) return imagen('https://img.youtube.com/vi/' + encodeURIComponent(video) + '/hqdefault.jpg', '', plan);
    return plan();
  }

  fetch(CSV, { cache: 'no-store' })
    .then(r => r.ok ? r.text() : Promise.reject())
    .then(texto => {
      const items = filas(texto).slice(1)
        .map(f => ({ orden: parseFloat(f[0]) || 9999, texto: (f[1] || '').trim(), url: (f[2] || '').trim(), visible: (f[3] || '').trim().toLowerCase(), imagen: f[4] || '' }))
        .filter(i => i.texto && /^https?:\/\//i.test(i.url) && ['si', 'sí', 'yes', 'x', '1', 'true'].includes(i.visible))
        .filter(i => !(desdeInstagram && esInstagram(i.url)))
        .sort((a, b) => a.orden - b.orden);
      if (!items.length) return;
      lista.textContent = '';
      items.forEach(i => {
        const li = document.createElement('li'), a = document.createElement('a'), alas = document.createElement('span'), txt = document.createElement('span');
        a.href = i.url; a.target = '_blank'; a.rel = 'noopener';
        alas.className = 'alas'; alas.setAttribute('aria-hidden', 'true');
        txt.className = 'enlace-texto'; txt.textContent = i.texto;
        a.append(alas, visual(i), txt); li.append(a); lista.append(li);
      });
    })
    .catch(() => {});
})();

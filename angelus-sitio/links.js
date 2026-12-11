// Los enlaces salen de una planilla de Google publicada como CSV: Danny la edita y esta página se actualiza sola.
// Si la planilla no responde, queda la lista que ya viene escrita en la página.
(() => {
  const CSV = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRpyRK1hbkyOLAlHgV5JvNrwv-ZxKe8ad75upeKA-esIcKcVdj-G9YUC3KUhXsysma9Vs3XuXnHsHp9/pub?gid=0&single=true&output=csv';
  const lista = document.getElementById('enlaces-lista');
  if (!lista || !window.fetch) return;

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

  fetch(CSV, { cache: 'no-store' })
    .then(r => r.ok ? r.text() : Promise.reject())
    .then(texto => {
      const items = filas(texto).slice(1)
        .map(f => ({ orden: parseFloat(f[0]) || 9999, texto: (f[1] || '').trim(), url: (f[2] || '').trim(), visible: (f[3] || '').trim().toLowerCase() }))
        .filter(i => i.texto && /^https?:\/\//i.test(i.url) && ['si', 'sí', 'yes', 'x', '1', 'true'].includes(i.visible))
        .sort((a, b) => a.orden - b.orden);
      if (!items.length) return;
      lista.textContent = '';
      items.forEach(i => {
        const li = document.createElement('li'), a = document.createElement('a'), alas = document.createElement('span');
        a.href = i.url; a.target = '_blank'; a.rel = 'noopener';
        alas.className = 'alas'; alas.setAttribute('aria-hidden', 'true');
        a.append(alas, i.texto); li.append(a); lista.append(li);
      });
    })
    .catch(() => {});
})();

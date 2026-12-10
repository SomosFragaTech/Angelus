document.documentElement.classList.add('js');
// Alas de los botones: se abren una vez cuando el botón aparece en pantalla
(() => {
  const abrir = el => { el.classList.add('abierta'); setTimeout(() => el.classList.add('listo'), 1100); };
  const alados = document.querySelectorAll('.alado');
  if (!('IntersectionObserver' in window)) { alados.forEach(abrir); return; }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { abrir(e.target); io.unobserve(e.target); } }), { threshold: .6 });
  const demora = document.documentElement.classList.contains('con-entrada') ? 2200 : 0;
  setTimeout(() => alados.forEach(el => io.observe(el)), demora);
})();
// Angelus · revisión 04
const WA = 'https://wa.me/5493795076612?text=';
// Indumentaria: pedidos al WhatsApp +54 9 3794 89-0703
const WA_INDUMENTARIA = 'https://wa.me/5493794890703?text=';

// Menú móvil
const menu = document.querySelector('.menu');
const nav = document.getElementById('navegacion');
menu?.addEventListener('click', () => {
  const abierto = menu.getAttribute('aria-expanded') !== 'true';
  menu.setAttribute('aria-expanded', String(abierto));
  nav.classList.toggle('abierto', abierto);
});

// Grupos y Contacto en el menú: van a su sección (de esta página o de Inicio) y se marcan al llegar
['grupos', 'contacto'].forEach(id => {
  const seccion = document.getElementById(id);
  const link = nav && [...nav.querySelectorAll('a')].find(a => a.getAttribute('href') === 'index.html#' + id);
  if (!link) return;
  link.addEventListener('click', () => { menu?.setAttribute('aria-expanded', 'false'); nav.classList.remove('abierto'); });
  if (!seccion || !('IntersectionObserver' in window)) return;
  link.setAttribute('href', '#' + id);
  const pagina = nav.querySelector('a[aria-current="page"]');
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting) link.setAttribute('aria-current', 'location'); else link.removeAttribute('aria-current');
    const enSeccion = nav.querySelector('a[aria-current="location"]');
    if (enSeccion) pagina?.removeAttribute('aria-current'); else pagina?.setAttribute('aria-current', 'page');
  }, { rootMargin: '-35% 0px -35% 0px' }).observe(seccion);
});

// Selector de clases
const caminos = {
  empezar: ['Contanos tu edad y qué días podés venir. Te decimos en qué grupo empezar.',
    'Hola Angelus, quiero empezar a bailar. ¿Qué grupos y horarios tienen para mi edad?'],
  crecer: ['Contanos cuánto hace que bailás y qué estilos hiciste. Te recomendamos un grupo a tu nivel.',
    'Hola Angelus, ya bailo y quiero seguir entrenando con ustedes. ¿Qué grupos tienen para mi nivel?'],
  competir: ['Preparamos grupos para torneos como Hip Hop International y Universal Dance. Preguntanos por requisitos y cupos.',
    'Hola Angelus, me interesa sumarme a un grupo de competencia. ¿Cuáles son los requisitos?']
};
document.querySelectorAll('[data-camino]').forEach(boton => boton.addEventListener('click', () => {
  document.querySelectorAll('[data-camino]').forEach(b => b.setAttribute('aria-pressed', String(b === boton)));
  const [texto, mensaje] = caminos[boton.dataset.camino];
  document.getElementById('camino-texto').textContent = texto;
  document.getElementById('camino-wa').href = WA + encodeURIComponent(mensaje);
}));

// Filtro de trayectoria
document.querySelectorAll('[data-filtro]').forEach(boton => boton.addEventListener('click', () => {
  document.querySelectorAll('[data-filtro]').forEach(b => b.setAttribute('aria-pressed', String(b === boton)));
  document.querySelectorAll('[data-categoria]').forEach(h => {
    h.hidden = boton.dataset.filtro !== 'todos' && h.dataset.categoria !== boton.dataset.filtro;
  });
}));

// Galería ampliada
const visor = document.getElementById('visor');
document.querySelectorAll('[data-foto]').forEach(boton => boton.addEventListener('click', () => {
  const img = visor.querySelector('img');
  img.src = boton.dataset.foto;
  img.alt = boton.querySelector('img').alt;
  visor.querySelector('p').textContent = boton.dataset.pie;
  visor.showModal();
}));
visor?.querySelector('.cerrar').addEventListener('click', () => visor.close());
visor?.addEventListener('click', e => { if (e.target === visor) visor.close(); });

// Consulta de indumentaria
const producto = document.getElementById('producto');
const detalle = document.getElementById('detalle');
function armarConsulta() {
  if (!producto) return;
  const extra = detalle.value.trim();
  const mensaje = 'Hola Angelus, quiero consultar por: ' + producto.value.toLowerCase() +
    (extra ? '. ' + extra : '') + '. ¿Qué talles, precios y disponibilidad tienen?';
  document.getElementById('consulta-wa').href = WA_INDUMENTARIA + encodeURIComponent(mensaje);
}
producto?.addEventListener('change', armarConsulta);
detalle?.addEventListener('input', armarConsulta);
armarConsulta();

// Inicio: el menú se vuelve negro liso al bajar
(() => {
  const cab = document.querySelector('.inicio .cabecera');
  if (!cab) return;
  const f = () => cab.classList.toggle('solida', scrollY > 40);
  f(); addEventListener('scroll', f, { passive: true });
})();

// Grupos: se enciende el nombre que está al centro de la pantalla y se muestra su video
(() => {
  const items = [...document.querySelectorAll('.grupo')];
  const panel = document.querySelector('.grupos-video');
  if (!items.length || !panel) return;
  const marco = panel.querySelector('.grupos-marco');
  const nombre = panel.querySelector('.grupos-nombre');
  const CANAL = 'https://www.youtube.com/@EstudioArt%C3%ADsticoAngelus/playlists';
  let actual = null, espera = 0;
  function activar(el) {
    if (el === actual) return;
    actual = el;
    items.forEach(i => i.classList.toggle('activo', i === el));
    const color = el.dataset.color;
    el.style.setProperty('--c', color);
    panel.style.setProperty('--c', color);
    const titulo = el.dataset.nombre;
    nombre.textContent = titulo;
    const lista = el.dataset.lista;
    const enlace = panel.querySelector('.grupos-enlace');
    enlace.href = lista ? 'https://www.youtube.com/playlist?list=' + lista : CANAL;
    // el video se cambia recién si el grupo queda encendido un instante (evita cargar uno por cada nombre que se cruza)
    clearTimeout(espera);
    marco.innerHTML = '<span>' + (lista ? '' : 'Video próximamente') + '</span>';
    if (lista) espera = setTimeout(() => {
      marco.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/videoseries?list=' + lista + '&rel=0" title="Videos de ' + titulo + '" loading="lazy" allow="encrypted-media; picture-in-picture" allowfullscreen></iframe>';
    }, 450);
  }
  if (!('IntersectionObserver' in window)) { activar(items[0]); return; }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) activar(e.target); }), { rootMargin: '-45% 0px -45% 0px' });
  items.forEach(i => io.observe(i));
})();

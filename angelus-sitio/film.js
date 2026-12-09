(() => {
  const video = document.getElementById('hero-film');
  const button = document.getElementById('film-toggle');
  if (!video || !button) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const limited = navigator.connection?.saveData;
  let userPaused = false;
  const source = video.querySelector('source');
  const selectedSource = window.matchMedia('(max-width: 720px)').matches ? source.dataset.mobile : source.dataset.desktop;
  video.muted = true;
  video.defaultMuted = true;
  // El HTML no trae src: así el celular no empieza a bajar el video de compu (20 MB).
  if (source.getAttribute('src') !== selectedSource) {
    source.src = selectedSource;
    video.load();
  }
  const sync = () => {
    const playing = !video.paused;
    button.innerHTML = playing ? '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="6" y="5" width="4" height="14" fill="currentColor"/><rect x="14" y="5" width="4" height="14" fill="currentColor"/></svg>' : '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>';
    button.title = playing ? 'Pausar video' : 'Reproducir video';
    button.setAttribute('aria-label', playing ? 'Pausar video de portada' : 'Reproducir video de portada');
  };
  async function play() {
    try { await video.play(); } catch { video.controls = true; sync(); }
  }
  video.addEventListener('play', sync);
  video.addEventListener('pause', sync);
  button.addEventListener('click', () => {
    userPaused = !video.paused;
    if (video.paused) play(); else video.pause();
  });
  sync();
  // El video es mudo y tiene botón de pausa: arranca solo aunque el sistema pida reducir movimiento.
  if (limited) { video.autoplay = false; video.pause(); }
  else play();
  video.addEventListener('error', () => {
    button.textContent = 'Abrir video';
    button.onclick = () => window.open(source.src, '_blank', 'noopener');
    video.controls = true;
  });
  const observer = new IntersectionObserver(entries => {
    if (!entries[0].isIntersecting) video.pause();
    else if (!userPaused && !limited && !document.hidden) play();
  }, {threshold: .1});
  observer.observe(video);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) video.pause();
    else if (!userPaused && !limited && video.getBoundingClientRect().bottom > 0) play();
  });
})();

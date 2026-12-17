// Galerías de capturas y selector de proyectos.
//
// · Galería con data-auto="ms": pasa sola. No cambia mientras el ratón o el
//   foco están sobre su proyecto, ni si no se ve en pantalla o la pestaña está
//   oculta. Con "reducir movimiento" activado nunca pasa sola.
// · Galería sin data-auto y selector de "Más proyectos": solo a mano.
(() => {
  const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Galerías ----------
  document.querySelectorAll('.galeria').forEach((galeria) => {
    const diapos = [...galeria.querySelectorAll('.diapo')];
    const contador = galeria.querySelector('.contador');
    const barra = galeria.querySelector('.progreso span');
    const controles = galeria.querySelector('.galeria-controles');
    const duracion = Number(galeria.dataset.auto) || 0;
    const auto = duracion > 0 && !sinMovimiento;

    // Leyenda visible de la captura actual (el figcaption queda para lectores de pantalla)
    const leyenda = document.createElement('span');
    leyenda.className = 'leyenda';
    leyenda.setAttribute('aria-hidden', 'true');
    galeria.querySelector('.sig').after(leyenda);

    let actual = 0;

    function mostrar(i) {
      actual = (i + diapos.length) % diapos.length;
      diapos.forEach((d, n) => { d.hidden = n !== actual; });
      contador.textContent = `${actual + 1} / ${diapos.length}`;
      leyenda.textContent = diapos[actual].querySelector('figcaption')?.textContent ?? '';
      transcurrido = 0;
      pintar();
    }

    galeria.querySelector('.ant').addEventListener('click', () => mostrar(actual - 1));
    galeria.querySelector('.sig').addEventListener('click', () => mostrar(actual + 1));

    // ----- Paso automático -----
    let transcurrido = 0;
    let ultimo = null;
    let encima = false;
    let visible = false;
    const pintar = () => { if (barra) barra.style.transform = `scaleX(${Math.min(transcurrido / duracion, 1)})`; };

    if (!auto) {
      galeria.querySelector('.progreso')?.remove();
      mostrar(0);
      return;
    }

    // Zona que pausa al pasar el ratón: todo el proyecto, no solo la imagen
    const zona = galeria.closest('article') ?? galeria;
    zona.addEventListener('pointerenter', () => { encima = true; });
    zona.addEventListener('pointerleave', () => { encima = zona.contains(document.activeElement); });
    zona.addEventListener('focusin', () => { encima = true; });
    zona.addEventListener('focusout', (e) => { if (!zona.contains(e.relatedTarget)) encima = zona.matches(':hover'); });

    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.5 }).observe(galeria);

    function bucle(t) {
      if (ultimo !== null && !encima && visible && !document.hidden) {
        transcurrido += t - ultimo;
        if (transcurrido >= duracion) mostrar(actual + 1);
        else pintar();
      }
      ultimo = t;
      requestAnimationFrame(bucle);
    }

    mostrar(0);
    requestAnimationFrame(bucle);
  });

  // ---------- Selector de "Más proyectos" (manual) ----------
  const carrusel = document.querySelector('.carrusel');
  if (!carrusel) return;
  const pestanas = [...carrusel.querySelectorAll('[role="tab"]')];
  const tarjetas = [...carrusel.querySelectorAll('[role="tabpanel"]')];
  let proyecto = 0;

  function elegir(i, enfocar = false) {
    proyecto = (i + tarjetas.length) % tarjetas.length;
    pestanas.forEach((p, n) => {
      const activa = n === proyecto;
      p.setAttribute('aria-selected', activa);
      p.tabIndex = activa ? 0 : -1;
      tarjetas[n].hidden = !activa;
    });
    if (enfocar) pestanas[proyecto].focus();
  }

  pestanas.forEach((p, n) => {
    p.addEventListener('click', () => elegir(n));
    p.addEventListener('keydown', (e) => {
      const mover = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (mover) { e.preventDefault(); elegir(proyecto + mover, true); }
      if (e.key === 'Home') { e.preventDefault(); elegir(0, true); }
      if (e.key === 'End') { e.preventDefault(); elegir(tarjetas.length - 1, true); }
    });
  });
  carrusel.querySelectorAll('.flecha').forEach((b) =>
    b.addEventListener('click', () => elegir(proyecto + Number(b.dataset.mover))));
})();

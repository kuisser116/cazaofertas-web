/* Set de iconos de línea (estilo profesional, 24x24, trazo 2) */
const ICONOS = {
  search: '<circle cx="11" cy="11" r="7"/><path d="M16.6 16.6 21 21"/>',
  heart: '<path d="M12 20.4C7.2 17 3.4 13.6 3.4 9.1A4.7 4.7 0 0 1 12 6.4a4.7 4.7 0 0 1 8.6 2.7c0 4.5-3.8 7.9-8.6 11.3Z"/>',
  bell: '<path d="M18 8.5a6 6 0 1 0-12 0c0 6.5-2.5 7.5-2.5 7.5h17S18 15 18 8.5Z"/><path d="M13.8 20a2.2 2.2 0 0 1-3.6 0"/>',
  user: '<circle cx="12" cy="8" r="3.8"/><path d="M4.5 20.5c0-4.1 3.4-6.5 7.5-6.5s7.5 2.4 7.5 6.5"/>',
  zap: '<path d="M13 2 4 14h6l-1 8 9-12h-6l1-8Z"/>',
  package: '<path d="M21 8.2v7.6L12 21l-9-5.2V8.2L12 3l9 5.2Z"/><path d="m3.4 8.4 8.6 4.9 8.6-4.9"/><path d="M12 21v-7.7"/>',
  bag: '<path d="M5.5 7.5h13l1 12.5h-15l1-12.5Z"/><path d="M9 7.5V5.8a3 3 0 0 1 6 0v1.7"/>',
  cart: '<circle cx="9.5" cy="19.5" r="1.6"/><circle cx="17.5" cy="19.5" r="1.6"/><path d="M2.5 3.5h2.8l2.5 12h10.7L21 7.2H6"/>',
  store: '<path d="M3.5 9.2 5 3.8h14l1.5 5.4"/><path d="M4.5 9.2v10.6h15V9.2"/><path d="M9.5 20.4v-6h5v6"/>',
  truck: '<path d="M2.5 6.5h11v9.2h-11z"/><path d="M13.5 9.5h4l3 3.2v3h-7z"/><circle cx="6.5" cy="18.4" r="1.7"/><circle cx="17" cy="18.4" r="1.7"/>',
  chevron: '<path d="m9 5.5 6.5 6.5L9 18.5"/>',
  back: '<path d="M19.5 12h-15"/><path d="m11 5.5-6.5 6.5 6.5 6.5"/>',
  share: '<circle cx="18" cy="5.5" r="2.4"/><circle cx="6" cy="12" r="2.4"/><circle cx="18" cy="18.5" r="2.4"/><path d="m8.2 10.8 7.6-4.1"/><path d="m8.2 13.2 7.6 4.1"/>',
  x: '<path d="M6 6l12 12"/><path d="M18 6 6 18"/>',
  trash: '<path d="M3.8 6.8h16.4"/><path d="M9 6.8V4.6h6v2.2"/><path d="m6 6.8 1 13.4h10l1-13.4"/><path d="M10.3 10.5v6"/><path d="M13.7 10.5v6"/>',
  clock: '<circle cx="12" cy="12" r="8.6"/><path d="M12 7.4V12l3.4 2"/>',
  trend: '<path d="m3 7.4 6 6 4-4 8 8"/><path d="M21 12.4v5h-5"/>',
  check: '<path d="m5 13 4.7 4.7L19 6.5"/>',
  filter: '<path d="M4 6.5h16"/><path d="M7 12h10"/><path d="M10 17.5h4"/>',
  grid: '<rect x="3.6" y="3.6" width="7" height="7" rx="1.4"/><rect x="13.4" y="3.6" width="7" height="7" rx="1.4"/><rect x="3.6" y="13.4" width="7" height="7" rx="1.4"/><rect x="13.4" y="13.4" width="7" height="7" rx="1.4"/>',
  lock: '<rect x="4.6" y="10.4" width="14.8" height="10" rx="2"/><path d="M8 10.4V7.7a4 4 0 0 1 8 0v2.7"/>',
  logout: '<path d="M9.5 4.5H5v15h4.5"/><path d="m15 8.5 4 3.5-4 3.5"/><path d="M9.5 12H19"/>',
  wallet: '<rect x="3" y="6.5" width="18" height="12.5" rx="2.4"/><path d="M3 10.5h18"/><circle cx="17" cy="15" r="1.1"/>',
  sliders: '<path d="M4 8h10"/><path d="M18 8h2"/><circle cx="16" cy="8" r="2"/><path d="M4 16h4"/><path d="M12 16h8"/><circle cx="10" cy="16" r="2"/>',
  arrowUp: '<path d="M12 19.5V4.8"/><path d="m5.8 11 6.2-6.2L18.2 11"/>',
  arrowDown: '<path d="M12 4.5v14.7"/><path d="m18.2 13-6.2 6.2L5.8 13"/>',
  info: '<circle cx="12" cy="12" r="8.6"/><path d="M12 11v5.5"/><circle cx="12" cy="7.8" r=".9"/>',
  sparkle: '<path d="M12 3.5 13.7 9l5.5 1.7-5.5 1.7L12 18l-1.7-5.6L4.8 10.7 10.3 9 12 3.5Z"/>',
};

function ico(nombre, clase) {
  const cuerpo = ICONOS[nombre] || ICONOS.info;
  return '<svg class="ico' + (clase ? ' ' + clase : '') +
    '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + cuerpo + '</svg>';
}

/* Rellena cualquier elemento con data-icono */
function pintarIconos(raiz) {
  (raiz || document).querySelectorAll('[data-icono]').forEach((el) => {
    if (el.dataset.pintado) return;
    el.innerHTML = ico(el.dataset.icono);
    el.dataset.pintado = '1';
  });
}

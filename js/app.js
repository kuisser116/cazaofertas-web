/* ============================================================
   Cazaofertas — radar de precios
   Estado + render + coreografía GSAP
   ============================================================ */

const $ = (sel, raiz = document) => raiz.querySelector(sel);
const $$ = (sel, raiz = document) => Array.from(raiz.querySelectorAll(sel));

const reducirMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const quieto = new URLSearchParams(location.search).has('quieto');
const animar = (fn) => (quieto || reducirMovimiento || !window.gsap ? null : fn());
const gsapSeguro = window.gsap || null;

/* ---------------- almacenamiento ---------------- */
const CLAVE = 'cazaofertas.v1';
const guardado = { favoritos: [], alertas: [], usuario: null };
try {
  Object.assign(guardado, JSON.parse(localStorage.getItem(CLAVE) || '{}'));
} catch (e) {
  console.warn('Sin almacenamiento local', e);
}
const persistir = () => {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(guardado));
  } catch (e) {
    /* modo privado */
  }
};

/* ---------------- formato ---------------- */
function pesos(centavos) {
  return '$' + Math.round(centavos / 100).toLocaleString('es-MX');
}
function hace(min) {
  if (min < 60) return 'hace ' + min + ' min';
  if (min < 1440) return 'hace ' + Math.floor(min / 60) + ' h';
  return 'hace ' + Math.floor(min / 1440) + ' d';
}
function diferencia(centavos) {
  return (centavos >= 0 ? '+' : '−') + pesos(Math.abs(centavos));
}

/* ---------------- derivados ---------------- */
const ordenadas = (p) => [...p.ofertas].sort((a, b) => a.precio - b.precio);
const mejor = (p) => ordenadas(p)[0];
const precioMin = (p) => mejor(p).precio;
const precioMax = (p) => ordenadas(p)[ordenadas(p).length - 1].precio;
const ahorroPct = (p) => {
  const max = precioMax(p);
  return max ? Math.round(((max - precioMin(p)) / max) * 100) : 0;
};
const porId = (id) => PRODUCTOS.find((p) => p.id === id);

function historial(p) {
  let semilla = 0;
  for (let i = 0; i < p.id.length; i++) semilla += p.id.charCodeAt(i) * (i + 3);
  const base = precioMin(p);
  const puntos = [];
  let x = semilla % 977;
  for (let i = 0; i < 30; i++) {
    x = (x * 1103515245 + 12345) % 2147483648;
    puntos.push(Math.round(base * (1 + (x / 2147483648 - 0.46) * 0.16)));
  }
  puntos[29] = base;
  return puntos;
}

const estado = { vista: 'inicio', consulta: '', categoria: 'Todas', orden: 'relevancia', precio: 'todos', tiendas: [] };

/* ---------------- piezas ---------------- */
function tiendasMini(p) {
  const unicas = [];
  ordenadas(p).forEach((o) => {
    if (!unicas.includes(o.t)) unicas.push(o.t);
  });
  return `<span class="tiendas-mini">${unicas
    .slice(0, 4)
    .map((t) => `<span title="${TIENDAS[t].nombre}">${ico(TIENDAS[t].icono)}</span>`)
    .join('')}</span>`;
}

function tarjeta(p) {
  const fav = guardado.favoritos.includes(p.id);
  return `
  <button class="card" data-producto="${p.id}">
    <div class="card-img">
      <img src="${p.img}" alt="${p.nombre}" loading="lazy" />
      ${ahorroPct(p) > 0 ? `<span class="descuento">−${ahorroPct(p)}%</span>` : ''}
      <span class="rayo">${ico('zap')}</span>
      <span class="card-fav ${fav ? 'activo' : ''}" data-fav="${p.id}" role="button"
            aria-label="Guardar ${p.nombre}">${ico('heart')}</span>
    </div>
    <div class="card-cuerpo">
      <span class="card-nombre">${p.nombre}</span>
      <span class="card-precio"><strong>${pesos(precioMin(p))}</strong></span>
      ${tiendasMini(p)}
    </div>
  </button>`;
}

function destacado(p) {
  return `
  <button class="destacado" data-producto="${p.id}">
    <span class="foto">
      <img src="${p.img}" alt="${p.nombre}" loading="lazy" />
      <span class="ahorro">−${ahorroPct(p)}%</span>
    </span>
    <span class="cuerpo">
      <h3>${p.nombre}</h3>
      <span class="precios">
        <span class="precio">${pesos(precioMin(p))}</span>
        <span class="antes">${pesos(precioMax(p))}</span>
      </span>
    </span>
  </button>`;
}

function filaProducto(p, extra) {
  return `
  <div class="fila">
    <img src="${p.img}" alt="${p.nombre}" />
    <div class="fila-info">
      <h4>${p.nombre}</h4>
      <p>${extra}</p>
    </div>
    <div class="fila-acciones">
      <button class="icono-mini" data-producto="${p.id}" aria-label="Ver ${p.nombre}">${ico('chevron')}</button>
    </div>
  </div>`;
}

/* ---------------- hover (microinteracción de 180 ms) ---------------- */
function engancharHover(el) {
  if (!gsapSeguro || el.dataset.hover) return;
  el.dataset.hover = '1';
  const subir = gsap.quickTo(el, 'y', { duration: 0.18, ease: 'power3.out' });
  const escalar = gsap.quickTo(el, 'scale', { duration: 0.18, ease: 'power3.out' });
  el.addEventListener('pointerenter', () => {
    subir(-3);
    escalar(1.008);
  });
  el.addEventListener('pointerleave', () => {
    subir(0);
    escalar(1);
  });
  el.addEventListener('pointerdown', () => escalar(0.99));
  el.addEventListener('pointerup', () => escalar(1.008));
}

function revelar(items, desde = 'start') {
  if (!items.length) return;
  animar(() =>
    gsap.fromTo(
      items,
      { y: 14, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.34,
        ease: 'power3.out',
        stagger: { each: 0.028, from: desde },
        overwrite: true,
      }
    )
  );
}

/* ---------------- inicio ---------------- */
const RANGOS = {
  todos: [0, Infinity],
  bajo: [0, 100000],
  medio: [100000, 500000],
  alto: [500000, Infinity],
};

function filtrados() {
  const plano = (t) =>
    t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const q = plano(estado.consulta.trim());
  const [desde, hasta] = RANGOS[estado.precio] || RANGOS.todos;

  const lista = PRODUCTOS.filter((p) => {
    const coincide =
      !q ||
      plano(p.nombre).includes(q) ||
      plano(p.marca).includes(q) ||
      plano(p.categoria).includes(q) ||
      plano(p.desc).includes(q);
    if (!coincide) return false;
    if (estado.categoria !== 'Todas' && p.categoria !== estado.categoria) return false;
    const precio = precioMin(p);
    if (precio < desde || precio > hasta) return false;
    if (estado.tiendas.length && !p.ofertas.some((o) => estado.tiendas.includes(o.t))) return false;
    return true;
  });

  if (estado.orden === 'precio') lista.sort((a, b) => precioMin(a) - precioMin(b));
  if (estado.orden === 'ahorro') lista.sort((a, b) => ahorroPct(b) - ahorroPct(a));
  return lista;
}

/* ---------------- filtros ---------------- */
function filtrosActivos() {
  let n = 0;
  if (estado.precio !== 'todos') n++;
  n += estado.tiendas.length;
  return n;
}

function renderFiltros() {
  $$('.filtro-chip').forEach((c) => c.classList.toggle('on', c.dataset.orden === estado.orden));
  const num = $('#filtro-num');
  const activos = filtrosActivos();
  num.hidden = activos === 0;
  num.textContent = activos;
  $('#btn-filtros').classList.toggle('activo', activos > 0);

  $$('#chips-orden .pchip').forEach((c) => c.classList.toggle('on', c.dataset.orden === estado.orden));
  $$('#chips-precio .pchip').forEach((c) => c.classList.toggle('on', c.dataset.precio === estado.precio));
  $$('#chips-tiendas .pchip').forEach((c) =>
    c.classList.toggle('on', estado.tiendas.includes(c.dataset.tienda))
  );
}

function pintarTiendas() {
  $('#chips-tiendas').innerHTML = Object.entries(TIENDAS)
    .map(([clave, t]) => `<button class="pchip" data-tienda="${clave}">${t.nombre}</button>`)
    .join('');
  $$('#chips-tiendas .pchip').forEach((c) =>
    c.addEventListener('click', () => {
      const clave = c.dataset.tienda;
      const i = estado.tiendas.indexOf(clave);
      if (i >= 0) estado.tiendas.splice(i, 1);
      else estado.tiendas.push(clave);
      renderFiltros();
      renderInicio();
    })
  );
}

function abrirFiltros() {
  const panel = $('#panel-filtros');
  panel.classList.add('abierto');
  panel.setAttribute('aria-hidden', 'false');
  document.body.classList.add('sin-scroll');
  renderFiltros();
  animar(() => {
    gsap.fromTo('#panel-fondo', { opacity: 0 }, { opacity: 1, duration: 0.2 });
    gsap.fromTo(
      '#panel-caja',
      { y: window.innerWidth < 720 ? 40 : 14, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.32, ease: 'power3.out' }
    );
  });
}

function cerrarFiltros() {
  const panel = $('#panel-filtros');
  const fin = () => {
    panel.classList.remove('abierto');
    panel.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('sin-scroll');
  };
  if (!gsapSeguro || reducirMovimiento) return fin();
  gsap.to('#panel-fondo', { opacity: 0, duration: 0.16 });
  gsap.to('#panel-caja', { y: 20, opacity: 0, duration: 0.2, ease: 'power2.in', onComplete: fin });
}

function renderInicio() {
  const lista = filtrados();
  const grid = $('#grid-productos');
  grid.innerHTML = lista.map(tarjeta).join('');
  $('#vacio-busqueda').hidden = lista.length > 0;
  $('#conteo-ofertas').textContent = lista.length;

  $$('.card', grid).forEach((el) => {
    engancharHover(el);
    el.addEventListener('click', (ev) => {
      const fav = ev.target.closest('[data-fav]');
      if (fav) {
        ev.stopPropagation();
        alternarFavorito(fav.dataset.fav, fav);
        return;
      }
      abrirProducto(el.dataset.producto);
    });
  });
  revelar($$('.card', grid), 'start');
}

function renderCarrusel() {
  const top = [...PRODUCTOS].sort((a, b) => ahorroPct(b) - ahorroPct(a)).slice(0, 5);
  const cont = $('#carrusel-ahorro');
  cont.innerHTML = top.map(destacado).join('');
  $$('.destacado', cont).forEach((el) => {
    engancharHover(el);
    el.addEventListener('click', () => abrirProducto(el.dataset.producto));
  });
  const mayor = Math.max(...PRODUCTOS.map(ahorroPct));
  $('#dato-ahorro').textContent = '−' + mayor + '%';
  revelar($$('.destacado', cont), 'start');
}

function renderChips() {
  const cont = $('#chips');
  cont.innerHTML = CATEGORIAS.map(
    (c) => `<button class="chip ${c === estado.categoria ? 'activa' : ''}" data-cat="${c}">${c}</button>`
  ).join('');
  $$('.chip', cont).forEach((el) =>
    el.addEventListener('click', () => {
      estado.categoria = el.dataset.cat;
      renderChips();
      renderInicio();
      animar(() => gsap.fromTo(el, { scale: 0.94 }, { scale: 1, duration: 0.22, ease: 'back.out(3)' }));
    })
  );
  if (!cont.dataset.animado) {
    cont.dataset.animado = '1';
    animar(() =>
      gsap.from($$('.chip', cont), { y: 8, opacity: 0, duration: 0.3, stagger: 0.02, delay: 0.1, ease: 'power2.out' })
    );
  }
}

/* ---------------- favoritos ---------------- */
function renderFavoritos() {
  const cont = $('#lista-favoritos');
  const favs = guardado.favoritos.map(porId).filter(Boolean);
  $('#conteo-favoritos').textContent = favs.length || '';

  if (!favs.length) {
    cont.innerHTML = `
      <div class="vacio">
        <div class="vacio-icono">${ico('heart')}</div>
        <button class="btn btn-fantasma btn-sm" data-vista-ir="inicio">${ico('search')} Buscar</button>
      </div>`;
    $('[data-vista-ir]', cont).addEventListener('click', () => cambiarVista('inicio'));
    return;
  }

  const ahorro = favs.reduce((t, p) => t + (precioMax(p) - precioMin(p)), 0);
  cont.innerHTML =
    favs
      .map((p) =>
        filaProducto(
          p,
          `<span class="precio">${pesos(precioMin(p))}</span> · ${TIENDAS[mejor(p).t].nombre}`
        )
      )
      .join('') +
    `<div class="resumen-amarillo">${ico('trend')}<span>Ahorro potencial <strong>${pesos(ahorro)}</strong></span></div>`;

  $$('.fila', cont).forEach((el, i) => {
    const p = favs[i];
    engancharHover(el);
    $('[data-producto]', el).addEventListener('click', () => abrirProducto(p.id));
  });
  revelar($$('.fila', cont));
}

/* ---------------- alertas ---------------- */
function renderAlertas() {
  const cont = $('#lista-alertas');
  const alertas = guardado.alertas;
  const activas = alertas.filter((a) => a.activa).length;
  $('#conteo-alertas').textContent = alertas.length ? activas : '';

  if (!alertas.length) {
    cont.innerHTML = `
      <div class="vacio">
        <div class="vacio-icono">${ico('bell')}</div>
        <button class="btn btn-fantasma btn-sm" data-vista-ir="inicio">${ico('search')} Buscar</button>
      </div>`;
    $('[data-vista-ir]', cont).addEventListener('click', () => cambiarVista('inicio'));
    return;
  }

  cont.innerHTML = alertas
    .map((a) => {
      const p = porId(a.productoId);
      if (!p) return '';
      const alcanzado = precioMin(p) <= a.objetivo;
      return `
      <div class="fila">
        <img src="${p.img}" alt="${p.nombre}" />
        <div class="fila-info">
          <h4>${p.nombre}</h4>
          <p><span class="precio">${pesos(a.objetivo)}</span> · hoy ${pesos(precioMin(p))}</p>
          <span class="etiqueta ${alcanzado ? 'alcanzado' : ''}">
            ${alcanzado ? 'Precio alcanzado' : 'Vigilando'}
          </span>
        </div>
        <div class="fila-acciones">
          <button class="interruptor ${a.activa ? 'activo' : ''}" data-alerta="${a.id}" aria-label="Activar alerta"></button>
          <button class="icono-mini" data-borrar="${a.id}" aria-label="Eliminar">${ico('trash')}</button>
        </div>
      </div>`;
    })
    .join('');

  $$('[data-alerta]', cont).forEach((el) =>
    el.addEventListener('click', () => {
      const a = guardado.alertas.find((x) => x.id === el.dataset.alerta);
      a.activa = !a.activa;
      persistir();
      el.classList.toggle('activo', a.activa);
      animar(() => gsap.fromTo(el, { scale: 0.9 }, { scale: 1, duration: 0.22, ease: 'back.out(3)' }));
      renderAlertas();
      actualizarBadges();
    })
  );
  $$('[data-borrar]', cont).forEach((el) =>
    el.addEventListener('click', () => {
      guardado.alertas = guardado.alertas.filter((x) => x.id !== el.dataset.borrar);
      persistir();
      renderAlertas();
      actualizarBadges();
      aviso('Alerta eliminada');
    })
  );
  revelar($$('.fila', cont));
}

/* ---------------- perfil ---------------- */
function renderPerfil() {
  const cont = $('#perfil-contenido');
  const u = guardado.usuario;

  if (!u) {
    cont.innerHTML = `
      <div class="perfil-form">
        <h3>Sin sesión</h3>
        <p>Guarda favoritos y recibe avisos de precio en tu cuenta.</p>
        <button class="btn btn-amarillo btn-bloque" id="btn-abrir-auth" style="margin-top:14px">${ico('user')} Entrar</button>
      </div>`;
    $('#btn-abrir-auth').addEventListener('click', () => abrirAuth('entrar'));
    return;
  }

  const ahorro = guardado.favoritos
    .map(porId)
    .filter(Boolean)
    .reduce((t, p) => t + (precioMax(p) - precioMin(p)), 0);

  cont.innerHTML = `
    <div class="perfil-tarjeta">
      <div class="perfil-avatar">${u.nombre.trim().charAt(0).toUpperCase()}</div>
      <div>
        <h3>${u.nombre}</h3>
        <p>${u.correo}</p>
      </div>
    </div>
    <div class="perfil-stats">
      <div class="caja"><strong>${guardado.favoritos.length}</strong><span>Guardados</span></div>
      <div class="caja"><strong>${guardado.alertas.filter((a) => a.activa).length}</strong><span>Alertas</span></div>
      <div class="caja"><strong>${pesos(ahorro)}</strong><span>Ahorro</span></div>
    </div>
    <div class="bloque-opciones">
      <button class="opcion" data-opcion="1">
        <span class="op-ico">${ico('lock')}</span>
        <span class="op-txt"><b>Seguridad</b><small>Sesión protegida</small></span>
        ${ico('chevron')}
      </button>
      <button class="opcion" data-opcion="2">
        <span class="op-ico">${ico('wallet')}</span>
        <span class="op-txt"><b>Moneda</b><small>MXN</small></span>
        ${ico('chevron')}
      </button>
      <button class="opcion" data-opcion="3">
        <span class="op-ico">${ico('sliders')}</span>
        <span class="op-txt"><b>Preferencias</b><small>Notificaciones</small></span>
        ${ico('chevron')}
      </button>
      <button class="opcion" id="btn-salir">
        <span class="op-ico">${ico('logout')}</span>
        <span class="op-txt"><b>Cerrar sesión</b><small>Salir</small></span>
        ${ico('chevron')}
      </button>
    </div>
    <p class="version">v1.0.0</p>`;

  $$('[data-opcion]', cont).forEach((el) => el.addEventListener('click', () => aviso('Vista previa')));
  $('#btn-salir').addEventListener('click', () => {
    guardado.usuario = null;
    persistir();
    renderPerfil();
    aviso('Sesión cerrada');
  });
  revelar($$('.caja, .opcion', cont));
}

/* ---------------- ficha ---------------- */
function abrirProducto(id) {
  const p = porId(id);
  if (!p) return;
  const o = ordenadas(p);
  const top = o[0];
  const fav = guardado.favoritos.includes(id);
  const hist = historial(p);
  const min = Math.min(...hist);
  const max = Math.max(...hist);
  const cambio = hist[29] - hist[0];

  const ancho = 300;
  const alto = 106;
  const puntos = hist.map((v, i) => {
    const x = (i / (hist.length - 1)) * ancho;
    const y = alto - ((v - min) / (max - min || 1)) * (alto - 16) - 8;
    return [x, y];
  });
  const linea = puntos.map((pt, i) => (i ? 'L' : 'M') + pt[0].toFixed(1) + ' ' + pt[1].toFixed(1)).join(' ');
  const area = linea + ` L${ancho} ${alto} L0 ${alto} Z`;

  $('#sheet-contenido').innerHTML = `
    <div class="sheet-hero">
      <img src="${p.img}" alt="${p.nombre}" />
      <div class="sheet-acciones">
        <button class="redondo" id="btn-cerrar-sheet" aria-label="Cerrar">${ico('back')}</button>
        <div style="display:flex;gap:8px">
          <button class="redondo" id="btn-compartir" aria-label="Compartir">${ico('share')}</button>
          <button class="redondo ${fav ? 'fav-activo' : ''}" id="btn-fav-sheet" aria-label="Guardar">${ico('heart')}</button>
        </div>
      </div>
    </div>

    <div class="sheet-cuerpo">
      <div class="chips-mini"><span>${p.categoria}</span><span>${p.marca}</span></div>
      <h2>${p.nombre}</h2>
      <p class="sheet-desc">${p.desc}</p>

      <div class="mejor-precio">
        <div class="arriba">
          <span class="mini">MEJOR PRECIO</span>
          <span class="ahorro-mini">−${pesos(precioMax(p) - precioMin(p)).replace('$', '$')}</span>
        </div>
        <div class="monto">
          <strong>${pesos(top.precio)}</strong>
          <span>${TIENDAS[top.t].nombre}</span>
        </div>
        <p class="pie">${top.envio === 0 ? 'Envío gratis' : 'Envío ' + pesos(top.envio)} · ${hace(top.hace)}</p>
      </div>

      <div class="bloque">
        <h3>Tiendas</h3>
        ${o
          .map(
            (of) => `
          <div class="fila-tienda ${of.precio === top.precio ? 'mejor' : ''}">
            <span>${ico(TIENDAS[of.t].icono)}</span>
            <span class="datos">
              <b>${TIENDAS[of.t].nombre}</b>
              <small>${of.envio === 0 ? 'Envío gratis' : 'Envío ' + pesos(of.envio)}</small>
            </span>
            <span class="costo">
              <strong>${pesos(of.precio)}</strong>
              ${of.precio === top.precio ? '<em>MEJOR</em>' : ''}
            </span>
          </div>`
          )
          .join('')}
      </div>

      <div class="bloque">
        <h3>Historial · 30 días</h3>
        <div class="grafica">
          <div class="grafica-cab">
            <strong>${pesos(hist[29])}</strong>
            <span class="${cambio <= 0 ? 'baja' : 'sube'}">${diferencia(cambio)}</span>
          </div>
          <svg viewBox="0 0 300 114" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="grad-${p.id}" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#FFE600" stop-opacity="0.5" />
                <stop offset="100%" stop-color="#FFE600" stop-opacity="0" />
              </linearGradient>
            </defs>
            <path d="${area}" fill="url(#grad-${p.id})"></path>
            <path d="${linea}" fill="none" stroke="#241619" stroke-width="2.2"
                  stroke-linecap="round" stroke-linejoin="round" class="linea-grafica"></path>
            <circle cx="${puntos[29][0]}" cy="${puntos[29][1]}" r="4.2" fill="#FFE600" stroke="#241619" stroke-width="1.8"></circle>
          </svg>
          <div class="leyenda"><span>hace 30 días</span><span>hoy</span></div>
        </div>
      </div>

      <p class="nota-precios">${ico('clock')} Actualizado hace 30 min</p>
    </div>

    <div class="sheet-pie">
      <button class="btn btn-amarillo" id="btn-alerta" style="flex:1">${ico('bell')} Alerta</button>
      <button class="btn btn-fantasma" id="btn-tienda">${ico('bag')} Tienda</button>
    </div>`;

  const sheet = $('#sheet');
  sheet.classList.add('abierto');
  sheet.setAttribute('aria-hidden', 'false');
  document.body.classList.add('sin-scroll');

  animar(() => {
    gsap.fromTo('#sheet-fondo', { opacity: 0 }, { opacity: 1, duration: 0.22 });
    const movil = window.innerWidth < 720;
    gsap.fromTo(
      '#sheet-panel',
      movil ? { y: '100%' } : { opacity: 0, scale: 0.97, y: 10 },
      movil
        ? { y: '0%', duration: 0.36, ease: 'power4.out' }
        : { opacity: 1, scale: 1, y: 0, duration: 0.26, ease: 'power3.out' }
    );
    const lineaEl = $('.linea-grafica');
    const largo = lineaEl.getTotalLength();
    gsap.fromTo(
      lineaEl,
      { strokeDasharray: largo, strokeDashoffset: largo },
      { strokeDashoffset: 0, duration: 0.75, ease: 'power2.out' }
    );
    gsap.fromTo('.fila-tienda', { x: -8, opacity: 0 }, { x: 0, opacity: 1, duration: 0.24, stagger: 0.04, delay: 0.06 });
  });

  $('#btn-cerrar-sheet').addEventListener('click', cerrarSheet);
  $('#sheet-fondo').addEventListener('click', cerrarSheet);
  $('#btn-compartir').addEventListener('click', () => aviso('Enlace copiado'));
  $('#btn-tienda').addEventListener('click', () => aviso('Abriendo ' + TIENDAS[top.t].nombre));
  $('#btn-fav-sheet').addEventListener('click', (ev) => alternarFavorito(p.id, ev.currentTarget));
  $('#btn-alerta').addEventListener('click', () => formularioAlerta(p));
}

function cerrarSheet() {
  const sheet = $('#sheet');
  const terminar = () => {
    sheet.classList.remove('abierto');
    sheet.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('sin-scroll');
  };
  if (!gsapSeguro || reducirMovimiento) return terminar();
  const movil = window.innerWidth < 720;
  gsap.to('#sheet-fondo', { opacity: 0, duration: 0.18 });
  gsap.to(
    '#sheet-panel',
    movil
      ? { y: '100%', duration: 0.26, ease: 'power2.in', onComplete: terminar }
      : { opacity: 0, scale: 0.98, duration: 0.18, onComplete: terminar }
  );
}

function formularioAlerta(p) {
  const sugerido = Math.round((precioMin(p) / 100) * 0.9);
  const cont = $('#sheet-contenido');
  const previo = cont.innerHTML;
  cont.innerHTML = `
    <div class="sheet-cuerpo">
      <div class="alerta-form">
        <h3>${ico('bell')} Avisarme</h3>
        <p>Hoy: <strong>${pesos(precioMin(p))}</strong> · ${TIENDAS[mejor(p).t].nombre}</p>
        <div class="campo">
          <label for="objetivo">PRECIO OBJETIVO (MXN)</label>
          <input id="objetivo" type="number" min="1" value="${sugerido}" inputmode="numeric" />
        </div>
        <button class="btn btn-amarillo btn-bloque" id="btn-crear-alerta" style="margin-top:14px">Activar</button>
        <p class="nota">Aviso al instante cuando baje de ese monto.</p>
      </div>
    </div>`;
  animar(() => gsap.fromTo('.alerta-form', { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.26, ease: 'power3.out' }));

  $('#btn-crear-alerta').addEventListener('click', () => {
    const monto = parseInt($('#objetivo').value, 10);
    if (!monto || monto <= 0) return aviso('Monto inválido');
    const ya = guardado.alertas.some((a) => a.productoId === p.id && a.objetivo === monto * 100);
    if (ya) return aviso('Esa alerta ya existe');
    guardado.alertas.unshift({
      id: 'a' + Date.now(),
      productoId: p.id,
      objetivo: monto * 100,
      activa: true,
      fecha: new Date().toISOString(),
    });
    persistir();
    actualizarBadges();
    cont.innerHTML = previo;
    aviso('Alerta activa · ' + pesos(monto * 100));
  });
}

/* ---------------- favoritos / badges ---------------- */
function alternarFavorito(id, el) {
  const i = guardado.favoritos.indexOf(id);
  if (i >= 0) guardado.favoritos.splice(i, 1);
  else guardado.favoritos.push(id);
  persistir();
  actualizarBadges();
  if (el) {
    const activo = guardado.favoritos.includes(id);
    el.classList.toggle('activo', activo);
    el.classList.toggle('fav-activo', activo);
    animar(() => gsap.fromTo(el, { scale: 0.82 }, { scale: 1, duration: 0.36, ease: 'elastic.out(1,0.45)' }));
  }
  renderInicio();
  renderFavoritos();
  renderPerfil();
}

function actualizarBadges() {
  const favs = guardado.favoritos.length;
  const alertas = guardado.alertas.filter((a) => a.activa).length;
  const bf = $('#badge-fav-real');
  bf.hidden = favs === 0;
  bf.textContent = favs;
  const ba = $('#badge-alertas');
  ba.hidden = alertas === 0;
  ba.textContent = alertas;
  if (alertas) animar(() => gsap.fromTo(ba, { scale: 0.6 }, { scale: 1, duration: 0.26, ease: 'back.out(3)' }));
}

/* ---------------- navegación ---------------- */
function cambiarVista(nueva) {
  if (estado.vista === nueva) return;
  const anterior = $('#vista-' + estado.vista);
  const destino = $('#vista-' + nueva);
  estado.vista = nueva;

  $$('.tab').forEach((t) => t.classList.toggle('activa', t.dataset.vista === nueva));
  moverIndicador();

  const mostrar = () => {
    anterior.classList.remove('activa');
    destino.classList.add('activa');
    animar(() => gsap.fromTo(destino, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.26, ease: 'power3.out' }));
  };

  if (!gsapSeguro || reducirMovimiento) mostrar();
  else gsap.to(anterior, { opacity: 0, y: 6, duration: 0.12, ease: 'power1.in', onComplete: mostrar });

  if (nueva === 'inicio') renderInicio();
  if (nueva === 'favoritos') renderFavoritos();
  if (nueva === 'alertas') renderAlertas();
  if (nueva === 'perfil') renderPerfil();

  window.scrollTo({ top: 0, behavior: 'smooth' });

  animar(() =>
    gsap.fromTo(
      '#barra-progreso',
      { width: '0%', opacity: 1 },
      {
        width: '100%',
        duration: 0.4,
        ease: 'power2.out',
        onComplete: () => gsap.to('#barra-progreso', { opacity: 0, duration: 0.2, onComplete: () => gsap.set('#barra-progreso', { width: '0%' }) }),
      }
    )
  );
}

function moverIndicador() {
  const ind = $('#riel-indicador');
  const activo = $('.tab.activa');
  if (!ind || !activo || !gsapSeguro) return;
  const barra = $('#tabbar').getBoundingClientRect();
  const caja = activo.getBoundingClientRect();
  const vertical = window.matchMedia('(min-width: 980px)').matches;

  if (vertical) {
    gsap.to(ind, {
      top: caja.top - barra.top,
      left: 0,
      width: 3,
      height: caja.height,
      opacity: 1,
      duration: 0.36,
      ease: 'power3.out',
    });
  } else {
    gsap.to(ind, {
      top: 0,
      left: caja.left - barra.left + caja.width / 2 - 14,
      width: 28,
      height: 3,
      opacity: 1,
      duration: 0.36,
      ease: 'power3.out',
    });
  }
}

/* ---------------- aviso ---------------- */
let temporizadorAviso;
function aviso(texto) {
  const t = $('#toast');
  t.textContent = texto;
  t.classList.add('visible');
  animar(() => gsap.fromTo(t, { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.22, ease: 'power3.out' }));
  clearTimeout(temporizadorAviso);
  temporizadorAviso = setTimeout(() => {
    if (gsapSeguro && !reducirMovimiento) {
      gsap.to(t, { y: 8, opacity: 0, duration: 0.2, onComplete: () => t.classList.remove('visible') });
    } else {
      t.classList.remove('visible');
    }
  }, 2400);
}


/* ---------------- login ---------------- */
function abrirAuth(tab) {
  const auth = $('#auth');
  auth.classList.add('abierto');
  auth.setAttribute('aria-hidden', 'false');
  document.body.classList.add('sin-scroll');
  cambiarTabAuth(tab || 'entrar', false);

  animar(() => {
    gsap.fromTo('#auth-bg', { opacity: 0 }, { opacity: 1, duration: 0.28 });
    gsap.fromTo(
      '#auth-card',
      { opacity: 0, y: 22, scale: 0.985 },
      { opacity: 1, y: 0, scale: 1, duration: 0.42, ease: 'power3.out' }
    );
    gsap.fromTo('#auth-art-img', { scale: 1.12 }, { scale: 1, duration: 0.9, ease: 'power2.out' });
    gsap.fromTo(
      '.auth-scroll > *',
      { y: 14, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.32, stagger: 0.045, delay: 0.1, ease: 'power2.out' }
    );
  });
}

function cerrarAuth() {
  const auth = $('#auth');
  sessionStorage.setItem('auth-visto', '1');
  const terminar = () => {
    auth.classList.remove('abierto');
    auth.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('sin-scroll');
  };
  if (!gsapSeguro || reducirMovimiento) return terminar();
  gsap.to('#auth-bg', { opacity: 0, duration: 0.2 });
  gsap.to('#auth-card', { opacity: 0, y: 14, scale: 0.99, duration: 0.22, ease: 'power2.in', onComplete: terminar });
}

function cambiarTabAuth(tab, animado = true) {
  const esCrear = tab === 'crear';
  $$('#auth-tabs button').forEach((b) => b.classList.toggle('on', b.dataset.tab === tab));
  $('#auth-entrar').hidden = esCrear;
  $('#auth-crear').hidden = !esCrear;
  $('#auth-titulo').textContent = esCrear ? 'Crear cuenta' : 'Hola';
  $('#auth-sub').textContent = esCrear
    ? 'Un correo, una contraseña y listo.'
    : 'Entra para guardar ofertas y recibir avisos.';
  $('#auth-err').hidden = true;
  if (animado && gsapSeguro && !reducirMovimiento) {
    gsap.to('#auth-pill', { x: esCrear ? $('#auth-pill').offsetWidth : 0, duration: 0.3, ease: 'power3.out' });
  } else if (gsapSeguro) {
    gsap.set('#auth-pill', { x: esCrear ? $('#auth-pill').offsetWidth : 0 });
  }
}

function errorAuth(texto) {
  const caja = $('#auth-err');
  caja.textContent = texto;
  caja.hidden = false;
  animar(() =>
    gsap.fromTo('#auth-card', { x: -6 }, { x: 0, duration: 0.42, ease: 'elastic.out(1, 0.32)' })
  );
}

function entrarCon(nombre, correo) {
  guardado.usuario = { nombre, correo };
  persistir();
  renderPerfil();
  cerrarAuth();
  aviso('Hola, ' + nombre);
}
/* ---------------- arranque + coreografía ---------------- */
function iniciar() {
  pintarIconos();
  renderChips();
  renderCarrusel();
  renderInicio();
  renderFavoritos();
  renderAlertas();
  renderPerfil();
  actualizarBadges();

  $$('.tab').forEach((t) => t.addEventListener('click', () => cambiarVista(t.dataset.vista)));
  $('#btn-avatar').addEventListener('click', () => {
    if (!guardado.usuario) return abrirAuth('entrar');
    cambiarVista('perfil');
  });

  /* login */
  $('#auth-cerrar').addEventListener('click', cerrarAuth);
  $('#auth-saltar').addEventListener('click', cerrarAuth);
  $('#auth-bg').addEventListener('click', cerrarAuth);
  $('#auth-olvide').addEventListener('click', () => errorAuth('En esta vista previa no se envían correos de recuperación.'));
  $$('#auth-tabs button').forEach((b) =>
    b.addEventListener('click', () => cambiarTabAuth(b.dataset.tab))
  );
  const verPass = (boton, campo) => {
    boton.addEventListener('click', () => {
      const input = $(campo);
      const oculto = input.type === 'password';
      input.type = oculto ? 'text' : 'password';
      boton.textContent = oculto ? 'Ocultar' : 'Ver';
    });
  };
  verPass($('#auth-eye'), '#auth-pass');
  verPass($('#auth-eye-nueva'), '#auth-pass-nueva');

  $('#auth-entrar').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const correo = $('#auth-correo').value.trim();
    const pass = $('#auth-pass').value;
    if (!correo.includes('@')) return errorAuth('Escribe un correo válido.');
    if (pass.length < 6) return errorAuth('La contraseña necesita al menos 6 caracteres.');
    entrarCon(correo.split('@')[0], correo);
  });

  $('#auth-crear').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const nombre = $('#auth-nombre').value.trim();
    const correo = $('#auth-correo-nuevo').value.trim();
    const pass = $('#auth-pass-nueva').value;
    if (!nombre) return errorAuth('Escribe tu nombre.');
    if (!correo.includes('@')) return errorAuth('Escribe un correo válido.');
    if (pass.length < 8) return errorAuth('Usa una contraseña de 8 caracteres o más.');
    entrarCon(nombre, correo);
  });

  const params = new URLSearchParams(location.search);
  if (params.has('producto')) setTimeout(() => abrirProducto(params.get('producto')), 120);
  if (!guardado.usuario && !sessionStorage.getItem('auth-visto') && !params.has('sinlogin')) {
    setTimeout(() => abrirAuth('entrar'), 420);
  }

  const input = $('#input-busqueda');
  input.addEventListener('input', () => {
    estado.consulta = input.value;
    $('#btn-limpiar').hidden = !input.value;
    renderInicio();
  });
  $('#btn-limpiar').addEventListener('click', () => {
    input.value = '';
    estado.consulta = '';
    $('#btn-limpiar').hidden = true;
    renderInicio();
    input.focus();
  });
  /* filtros */
  pintarTiendas();
  renderFiltros();
  $('#btn-filtros').addEventListener('click', abrirFiltros);
  $('#panel-cerrar').addEventListener('click', cerrarFiltros);
  $('#panel-fondo').addEventListener('click', cerrarFiltros);
  $('#filtros-listo').addEventListener('click', cerrarFiltros);
  $('#filtros-limpiar').addEventListener('click', () => {
    estado.precio = 'todos';
    estado.tiendas = [];
    estado.orden = 'relevancia';
    renderFiltros();
    renderInicio();
  });
  $$('.filtro-chip').forEach((c) =>
    c.addEventListener('click', () => {
      estado.orden = estado.orden === c.dataset.orden ? 'relevancia' : c.dataset.orden;
      renderFiltros();
      renderInicio();
    })
  );
  $$('#chips-orden .pchip').forEach((c) =>
    c.addEventListener('click', () => {
      estado.orden = c.dataset.orden;
      renderFiltros();
      renderInicio();
    })
  );
  $$('#chips-precio .pchip').forEach((c) =>
    c.addEventListener('click', () => {
      estado.precio = c.dataset.precio;
      renderFiltros();
      renderInicio();
    })
  );

  $('#btn-reset-filtros').addEventListener('click', () => {
    input.value = '';
    estado.consulta = '';
    estado.categoria = 'Todas';
    estado.precio = 'todos';
    estado.tiendas = [];
    estado.orden = 'relevancia';
    $('#btn-limpiar').hidden = true;
    renderChips();
    renderFiltros();
    renderInicio();
  });

  /* coreografía única de entrada: una idea por momento */
  animar(() => {
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.addLabel('in', 0)
      .from('.topbar', { y: -12, opacity: 0, duration: 0.32 }, 'in')
      .from('.chips .chip', { y: 8, opacity: 0, duration: 0.28, stagger: 0.018 }, 'in+=0.06')
      .from('.seccion-cab', { opacity: 0, y: 8, duration: 0.28, stagger: 0.06 }, 'in+=0.1')
      .from('.tab', { y: 14, opacity: 0, duration: 0.3, stagger: 0.04 }, 'in+=0.12');
  });

  moverIndicador();

  window.addEventListener('resize', moverIndicador);
}

document.addEventListener('keydown', (ev) => {
  if (ev.key !== 'Escape') return;
  if ($('#auth').classList.contains('abierto')) cerrarAuth();
  else if ($('#panel-filtros').classList.contains('abierto')) cerrarFiltros();
  else cerrarSheet();
});
window.addEventListener('load', iniciar);

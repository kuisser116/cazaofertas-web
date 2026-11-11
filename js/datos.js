/* Datos locales de Cazaofertas (12 productos con imágenes reales) */

const IMG = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=700&q=80`;

const TIENDAS = {
  amazon: { nombre: 'Amazon', icono: 'package' },
  liverpool: { nombre: 'Liverpool', icono: 'bag' },
  mercado: { nombre: 'Mercado Libre', icono: 'tag' },
  walmart: { nombre: 'Walmart', icono: 'cart' },
  coppel: { nombre: 'Coppel', icono: 'store' },
  sears: { nombre: 'Sears', icono: 'store' },
};

const PRODUCTOS = [
  {
    id: 'p01',
    nombre: 'Audífonos Soundcore Life Q30',
    marca: 'Anker',
    categoria: 'Audio',
    img: IMG('1505740420928-5e560c06d30e'),
    desc: 'Over-ear con cancelación activa de ruido, 40 horas de batería y modo transparencia. Para estudiar, viajar y no escuchar al de al lado.',
    ofertas: [
      { t: 'amazon', precio: 129900, envio: 0, hace: 25 },
      { t: 'liverpool', precio: 159900, envio: 9900, hace: 90 },
      { t: 'mercado', precio: 118900, envio: 0, hace: 12 },
      { t: 'coppel', precio: 145000, envio: 5000, hace: 300 },
    ],
  },
  {
    id: 'p02',
    nombre: 'Laptop Lenovo IdeaPad 3 15"',
    marca: 'Lenovo',
    categoria: 'Tecnología',
    img: IMG('1496181133206-80ce9b88a853'),
    desc: 'Ryzen 5, 16 GB de RAM, SSD de 512 GB y pantalla Full HD. La configuración más buscada para la escuela.',
    ofertas: [
      { t: 'amazon', precio: 1149900, envio: 0, hace: 40 },
      { t: 'liverpool', precio: 1249900, envio: 9900, hace: 120 },
      { t: 'walmart', precio: 1099900, envio: 4900, hace: 65 },
    ],
  },
  {
    id: 'p03',
    nombre: 'Tenis Nike Revolution 7',
    marca: 'Nike',
    categoria: 'Deporte',
    img: IMG('1542291026-7eec264c27ff'),
    desc: 'Malla transpirable y amortiguación suave para entrenar todos los días sin castigar la rodilla.',
    ofertas: [
      { t: 'liverpool', precio: 129900, envio: 9900, hace: 55 },
      { t: 'mercado', precio: 99900, envio: 0, hace: 18 },
      { t: 'sears', precio: 119900, envio: 0, hace: 240 },
    ],
  },
  {
    id: 'p04',
    nombre: 'Cafetera Oster 12 tazas',
    marca: 'Oster',
    categoria: 'Hogar',
    img: IMG('1517668808822-9ebb02f2a0e6'),
    desc: 'Programable, jarra de vidrio y filtro permanente lavable. Café listo antes de que termines de bañarte.',
    ofertas: [
      { t: 'walmart', precio: 89900, envio: 4900, hace: 32 },
      { t: 'coppel', precio: 95900, envio: 5000, hace: 150 },
      { t: 'amazon', precio: 84900, envio: 0, hace: 8 },
    ],
  },
  {
    id: 'p05',
    nombre: 'Samsung Galaxy A55 5G',
    marca: 'Samsung',
    categoria: 'Tecnología',
    img: IMG('1511707171634-5f897ff02aa9'),
    desc: '128 GB, cámara de 50 MP con estabilización y batería para todo el día.',
    ofertas: [
      { t: 'amazon', precio: 649900, envio: 0, hace: 22 },
      { t: 'liverpool', precio: 699900, envio: 9900, hace: 75 },
      { t: 'mercado', precio: 619900, envio: 0, hace: 5 },
      { t: 'coppel', precio: 679900, envio: 5000, hace: 400 },
    ],
  },
  {
    id: 'p06',
    nombre: 'Monitor LG 24" IPS Full HD',
    marca: 'LG',
    categoria: 'Tecnología',
    img: IMG('1527443224154-c4a3942d3acf'),
    desc: 'Panel IPS de 24 pulgadas, 75 Hz, HDMI y FreeSync para trabajo y juego ligero.',
    ofertas: [
      { t: 'amazon', precio: 249900, envio: 0, hace: 48 },
      { t: 'walmart', precio: 229900, envio: 4900, hace: 130 },
      { t: 'sears', precio: 259900, envio: 0, hace: 310 },
    ],
  },
  {
    id: 'p07',
    nombre: 'Mochila Totto Porte 30L',
    marca: 'Totto',
    categoria: 'Moda',
    img: IMG('1553062407-98eeb64c6a62'),
    desc: 'Impermeable, con compartimiento para laptop de 15" y espalda acolchada.',
    ofertas: [
      { t: 'liverpool', precio: 79900, envio: 9900, hace: 60 },
      { t: 'mercado', precio: 65900, envio: 0, hace: 27 },
      { t: 'coppel', precio: 72900, envio: 5000, hace: 210 },
    ],
  },
  {
    id: 'p08',
    nombre: 'Teclado mecánico Logitech G413',
    marca: 'Logitech',
    categoria: 'Gaming',
    img: IMG('1587829741301-dc798b83add3'),
    desc: 'Switches mecánicos, cuerpo de aluminio e iluminación blanca para sesiones largas.',
    ofertas: [
      { t: 'amazon', precio: 109900, envio: 0, hace: 15 },
      { t: 'mercado', precio: 98900, envio: 0, hace: 42 },
      { t: 'liverpool', precio: 119900, envio: 9900, hace: 95 },
    ],
  },
  {
    id: 'p09',
    nombre: 'Bocina JBL Go 4',
    marca: 'JBL',
    categoria: 'Audio',
    img: IMG('1608043152269-423dbba4e7e1'),
    desc: 'Portátil, resistente al agua, 7 horas de batería y sonido JBL Pro.',
    ofertas: [
      { t: 'amazon', precio: 59900, envio: 0, hace: 10 },
      { t: 'walmart', precio: 64900, envio: 4900, hace: 88 },
      { t: 'mercado', precio: 54900, envio: 0, hace: 33 },
    ],
  },
  {
    id: 'p10',
    nombre: 'Xiaomi Redmi Watch 5',
    marca: 'Xiaomi',
    categoria: 'Tecnología',
    img: IMG('1523275335684-37898b6baf30'),
    desc: 'Pantalla AMOLED, GPS y 20 días de batería. Menos cargador, más entrenamiento.',
    ofertas: [
      { t: 'mercado', precio: 129900, envio: 0, hace: 20 },
      { t: 'amazon', precio: 139900, envio: 0, hace: 58 },
      { t: 'coppel', precio: 149900, envio: 5000, hace: 175 },
    ],
  },
  {
    id: 'p11',
    nombre: 'Licuadora Ninja 700W',
    marca: 'Ninja',
    categoria: 'Hogar',
    img: IMG('1570222094114-d054a817e56b'),
    desc: 'Vaso de 700 ml, cuchillas de acero y motor de 700 W. Smoothie en 40 segundos.',
    ofertas: [
      { t: 'walmart', precio: 139900, envio: 4900, hace: 36 },
      { t: 'amazon', precio: 129900, envio: 0, hace: 70 },
      { t: 'sears', precio: 145900, envio: 0, hace: 260 },
    ],
  },
  {
    id: 'p12',
    nombre: 'Silla gamer Xzeal Pro',
    marca: 'Xzeal',
    categoria: 'Gaming',
    img: IMG('1598300042247-d088f8ab3a91'),
    desc: 'Reclinable, soporte lumbar, reposabrazos ajustables y base de acero.',
    ofertas: [
      { t: 'coppel', precio: 289900, envio: 5000, hace: 100 },
      { t: 'mercado', precio: 259900, envio: 0, hace: 44 },
      { t: 'amazon', precio: 274900, envio: 0, hace: 19 },
    ],
  },
];

const CATEGORIAS = ['Todas', 'Tecnología', 'Audio', 'Hogar', 'Deporte', 'Moda', 'Gaming'];

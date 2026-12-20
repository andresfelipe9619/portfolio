import type { Service } from './services';

/*
 * Written in Spanish only, for clients in Colombia searching in Spanish
 * ("consultor de software Colombia", "auditoría de código Colombia"). Every
 * fact here is one the rest of the site already states: the prices come from
 * src/data/services.ts and the client stories from the home page.
 */

export const COLOMBIA_SEO = {
  title: 'Consultor de software en Colombia: código, AWS e IA',
  description:
    'Consultor independiente en Cali. Audito código, bajo la factura de AWS y llevo la IA a producción para empresas en Colombia. Llamada gratis de 30 minutos.',
};

export const COLOMBIA_COPY = {
  title: 'Consultor de software para empresas en Colombia',
  intro:
    'Soy Andrés Suárez, ingeniero de software en Cali, con más de 9 años de experiencia y clientes en 12 países. Ayudo a fundadores y equipos pequeños cuyo producto se hizo rápido, con una agencia, un freelancer o una IA, a convertirlo en algo en lo que puedan confiar, que puedan operar y que puedan pagar.',
  ctaTitle: 'Empieza con una llamada gratis de 30 minutos',
  ctaBody:
    'Tu situación explicada en palabras simples y 3 recomendaciones honestas, aunque nunca trabajemos juntos.',
  cta: 'Agenda la llamada gratis',
  /** The footer's link to this page, on Spanish pages. */
  footerLink: 'Consultor de software en Colombia',
};

export const CLIENT_WORK = [
  {
    client: 'Klazia',
    body: 'Terminé una migración de Strapi y base de datos en AWS que estaba estancada, y dejé la infraestructura del tamaño de la plataforma que Klazia tenía de verdad.',
  },
  {
    client: 'Factoring Abogados',
    body: 'Un SaaS que vigila unos 500 procesos judiciales: el equipo ya no los revisa a mano, la plataforma le avisa cuando uno cambia, y se entregó a tiempo.',
  },
  {
    client: 'Kuno Digital',
    body: 'Automatizaciones para los clientes de una consultora de transformación digital en Panamá, Ecuador y Colombia, con cada lead rastreable y un equipo que las opera sin mí.',
  },
];

export const HOW_I_WORK = [
  'Primero leo las facturas, los logs y el repositorio; después recomiendo.',
  'Precio fijo y por escrito antes de empezar.',
  'NDA por defecto: nada de tu proyecto aparece en ningún lado sin tu permiso.',
  'En español y en tu mismo horario.',
];

export const COLOMBIA_FAQ = [
  {
    question: '¿Trabajas con empresas fuera de Cali?',
    answer:
      'Sí. Trabajo de forma remota con equipos en Colombia, Estados Unidos, Europa y el resto de Latinoamérica.',
  },
  {
    question: '¿Por dónde empezamos?',
    answer:
      'Con una llamada gratis de 30 minutos: me cuentas la situación y te doy 3 recomendaciones honestas, aunque nunca trabajemos juntos.',
  },
];

/** "desde USD 1.500", the way prices read in Colombia. */
export function priceLabel({ price, offer }: Service): string {
  const amount = String(price).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `desde USD ${amount}${offer === 'embedded' ? ' al mes' : ''}`;
}

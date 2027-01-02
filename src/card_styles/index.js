// Registro central de estilos de cartas.
//
// Cada estilo vive en su propio archivo dentro de src/card_styles/.
// Para agregar o quitar uno:
//   1. Crea o borra su archivo (copia clasico.js o desierto.js como plantilla).
//   2. Importalo y sumalo o quitalo en STYLE_MODULES abajo.
//
// La cache guarda solo las texturas del estilo activo y las libera de GPU al
// cambiar de estilo, manteniendo intacta la optimizacion en moviles.
import { CardColor, CardType, CardData } from '../card_data.js';
import {
  DEFAULT_CARD_COLORS,
  DEFAULT_COLOR_NAMES,
  HL_PAD,
  HL_TEX_W,
  HL_TEX_H,
  blank_card_canvas,
  blank_highlight_canvas,
  draw_highlight_overlay,
  finish_card_texture,
  normalize_highlight,
  card_marks,
} from './_shared.js';
import clasico from './clasico.js';
import tierra from './tierra.js';
import desierto from './desierto.js';
import bosque from './bosque.js';
import artico from './artico.js';
import volcan from './volcan.js';
import espacio from './espacio.js';
import oceano from './oceano.js';
import dulce from './dulce.js';
import ruinas from './ruinas.js';
import alfombra from './alfombra.js';
import cafeteria from './cafeteria.js';
import sala from './sala.js';
import mesa from './mesa.js';
import biblioteca from './biblioteca.js';
import terraza from './terraza.js';
import nave from './nave.js';
import lounge from './lounge.js';
import taberna from './taberna.js';
import zen from './zen.js';
import arcade from './arcade.js';
import observatorio from './observatorio.js';
import alquimia from './alquimia.js';
import casino_noir from './casino_noir.js';
import ciber_tokio from './ciber_tokio.js';
import cristal_hielo from './cristal_hielo.js';
import estudio_synth from './estudio_synth.js';
import invernadero from './invernadero.js';
import museo_egipcio from './museo_egipcio.js';
import pirata_galeon from './pirata_galeon.js';
import steampunk from './steampunk.js';
import templo_sakura from './templo_sakura.js';
import reino_hyrule from './reino_hyrule.js';
import neon from './neon.js';
import dorado from './dorado.js';

const STYLE_MODULES = [
  clasico,
  tierra,
  desierto,
  bosque,
  artico,
  volcan,
  espacio,
  oceano,
  dulce,
  ruinas,
  alfombra,
  cafeteria,
  sala,
  mesa,
  biblioteca,
  terraza,
  nave,
  lounge,
  taberna,
  zen,
  arcade,
  observatorio,
  alquimia,
  casino_noir,
  ciber_tokio,
  cristal_hielo,
  estudio_synth,
  invernadero,
  museo_egipcio,
  pirata_galeon,
  steampunk,
  templo_sakura,
  reino_hyrule,
  neon,
  dorado,
];

export const CARD_STYLES = Object.freeze(
  STYLE_MODULES.map(({ id, cat, scenario, badge, icon, name, subtitle, thumb, colors, colorNames, highlight }) =>
    Object.freeze({
      id, cat, scenario, badge, icon, name, subtitle, thumb, colors,
      colorNames: Object.freeze(colorNames || DEFAULT_COLOR_NAMES),
      highlight: normalize_highlight(highlight),
    }),
  ),
);
export const DEFAULT_CARD_STYLE = STYLE_MODULES[0].id;

const BY_ID = new Map(STYLE_MODULES.map((s) => [s.id, s]));
let activeStyle = STYLE_MODULES[0];

// Objeto vivo con los colores y nombres del estilo activo para aro, rueda y avisos.
export const FACE_HEX = { ...DEFAULT_CARD_COLORS, ...activeStyle.colors };
export const FACE_NAMES = [...(activeStyle.colorNames || DEFAULT_COLOR_NAMES)];

const cache = new Map();

export function get_card_style(id) {
  return BY_ID.get(id) || STYLE_MODULES[0];
}

export function get_active_card_style() {
  return activeStyle;
}

export function clear_card_cache() {
  for (const tex of cache.values()) tex.dispose?.();
  cache.clear();
}

export function set_card_style(id) {
  const next = get_card_style(id);
  if (next.id === activeStyle.id) return next;
  activeStyle = next;
  clear_card_cache();
  for (const k of [CardColor.RED, CardColor.BLUE, CardColor.GREEN, CardColor.YELLOW, CardColor.WILD]) {
    FACE_HEX[k] = (next.colors && next.colors[k]) || DEFAULT_CARD_COLORS[k];
  }
  const names = next.colorNames || DEFAULT_COLOR_NAMES;
  for (let i = 0; i < 4; i++) {
    FACE_NAMES[i] = names[i] || DEFAULT_COLOR_NAMES[i];
  }
  return next;
}

/** El dorso del estilo activo, cacheado una sola vez. */
export function back_texture() {
  const key = `${activeStyle.id}:back`;
  if (cache.has(key)) return cache.get(key);
  const c = blank_card_canvas();
  activeStyle.draw_back(c.getContext('2d'));
  const t = finish_card_texture(c);
  cache.set(key, t);
  return t;
}

/** La cara de una carta concreta en el estilo activo. Se guarda por tipo, no por ejemplar. */
export function front_texture(card) {
  const key = `${activeStyle.id}:${card.color}_${card.type}_${card.value}`;
  if (cache.has(key)) return cache.get(key);
  const c = blank_card_canvas();
  activeStyle.draw_front(c.getContext('2d'), card, card_marks(card));
  const t = finish_card_texture(c);
  cache.set(key, t);
  return t;
}

/** Configuracion de resaltado del estilo activo para cartas jugables. */
export function active_highlight() {
  return normalize_highlight(activeStyle.highlight);
}

/** Textura compartida de resaltado para cartas jugables del estilo activo. */
export function highlight_texture() {
  const key = `${activeStyle.id}:highlight`;
  if (cache.has(key)) return cache.get(key);
  const c = blank_highlight_canvas();
  draw_highlight_overlay(c.getContext('2d'), activeStyle);
  const t = finish_card_texture(c);
  cache.set(key, t);
  return t;
}

let _prewarm_gen = 0;

/**
 * Pre-genera dorso y resaltado al instante y las caras de forma progresiva
 * en ratos libres del navegador para no congelar el arranque ni el cambio de estilo.
 */
export function prewarm_card_textures() {
  const gen = ++_prewarm_gen;
  const styleId = activeStyle.id;
  back_texture();
  highlight_texture();
  const pending = [];
  const colors = [CardColor.RED, CardColor.BLUE, CardColor.GREEN, CardColor.YELLOW];
  for (const col of colors) {
    for (let v = 0; v <= 9; v++) pending.push(new CardData(col, CardType.NUMBER, v, 'pre'));
    for (const t of [CardType.SKIP, CardType.REVERSE, CardType.DRAW_TWO, CardType.DISCARD_ALL, CardType.SKIP_EVERYONE]) {
      pending.push(new CardData(col, t, -1, 'pre'));
    }
  }
  for (const t of [
    CardType.WILD,
    CardType.WILD_DRAW_FOUR,
    CardType.WILD_DRAW_SIX,
    CardType.WILD_DRAW_TEN,
    CardType.WILD_REVERSE_DRAW_FOUR,
    CardType.WILD_COLOR_ROULETTE,
  ]) {
    pending.push(new CardData(CardColor.WILD, t, -1, 'pre'));
  }

  let idx = 0;
  const step = () => {
    if (gen !== _prewarm_gen || activeStyle.id !== styleId) return;
    const end = Math.min(pending.length, idx + 4);
    while (idx < end) {
      front_texture(pending[idx++]);
    }
    if (idx < pending.length) {
      if (typeof requestIdleCallback === 'function') requestIdleCallback(step, { timeout: 250 });
      else setTimeout(step, 16);
    }
  };
  if (typeof requestIdleCallback === 'function') requestIdleCallback(step, { timeout: 250 });
  else if (typeof setTimeout === 'function') setTimeout(step, 16);
}

export { HL_PAD, HL_TEX_W, HL_TEX_H };

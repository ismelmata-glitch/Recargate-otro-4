// Registro central de escenarios 3D.
//
// Cada escenario vive en su propio archivo dentro de src/scenarios/.
// Para agregar o quitar uno sin afectar la optimizacion:
//   1. Crea o borra su archivo (copia clasico.js o alfombra.js como plantilla).
//   2. Importalo y anadelo o quitalo en SCENARIO_MODULES abajo.
//
// Todas las texturas y mallas de cada escenario se construyen solo cuando se
// activa, evitando consumo extra de memoria o GPU al iniciar.
import {
  PLANET_R,
  TABLE_TOP_Y,
  make_sky_tex,
  make_planet_tex,
} from './_shared.js';

import tierra from './tierra.js';
import clasico from './clasico.js';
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
import observatorio from './Observatorio Astral.js';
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

const SCENARIO_MODULES = [
  tierra,
  clasico,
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
];

/** Metadatos: lo que ve quien abre el selector. */
export const SCENARIOS = Object.freeze(
  SCENARIO_MODULES.map(({ id, cat, badge, name, subtitle, thumb, icon }) =>
    Object.freeze({ id, cat, badge, name, subtitle, thumb, icon }),
  ),
);

const BY_ID = new Map(SCENARIO_MODULES.map((m) => [m.id, m]));
const META_BY_ID = new Map(SCENARIOS.map((m) => [m.id, m]));

export const DEFAULT_SCENARIO = SCENARIO_MODULES[0].id;

/** El escenario pedido, o la isla clasica si el nombre no existe. */
export function get_scenario(id) {
  return META_BY_ID.get(id) || SCENARIOS[0];
}

export function is_planet(id) {
  return get_scenario(id).cat === 'planet';
}

export function build_scenario(id, w) {
  const mod = BY_ID.get(id) || SCENARIO_MODULES[0];
  mod.build(w);
  return { meta: get_scenario(mod.id), planet: mod.cat === 'planet' };
}

export { PLANET_R, TABLE_TOP_Y, make_sky_tex, make_planet_tex };

// MusicManager: reproductor de musica de fondo procedural estilizado (Web Audio API).
// 10 composiciones ricas de 64 pasos (secciones A y B), voces expresivas con
// vibrato sutil, panorama estereo, arpegios de arpa, cuerdas y percusion suave.
// La pista predeterminada es «Overworld de Leyenda».

export const MUSIC_TRACKS = Object.freeze([
  Object.freeze({ id: 'zelda_overworld', name: 'Overworld de Leyenda', icon: '🗡️', bpm: 124 }),
  Object.freeze({ id: 'pradera_alba', name: 'Pradera al Alba', icon: '🌄', bpm: 102 }),
  Object.freeze({ id: 'bosque_hada', name: 'Bosque de las Hadas', icon: '🧚', bpm: 88 }),
  Object.freeze({ id: 'jardin_sakura', name: 'Jardín Sakura', icon: '🌸', bpm: 84 }),
  Object.freeze({ id: 'taberna_real', name: 'Taberna Alegre', icon: '🪕', bpm: 128 }),
  Object.freeze({ id: 'templo_astral', name: 'Templo Astral', icon: '🌙', bpm: 72 }),
  Object.freeze({ id: 'costa_dorada', name: 'Costa Dorada', icon: '🌊', bpm: 112 }),
  Object.freeze({ id: 'salon_velvet', name: 'Salón Nocturno', icon: '🎷', bpm: 92 }),
  Object.freeze({ id: 'arcade_hero', name: 'Retro Chiptune', icon: '🕹️', bpm: 136 }),
  Object.freeze({ id: 'tarde_lofi', name: 'Tarde Lo-Fi', icon: '☕', bpm: 84 }),
  Object.freeze({ id: 'off', name: 'Sin música', icon: '🔇', bpm: 0 }),
]);

export const DEFAULT_MUSIC_TRACK = 'zelda_overworld';
const BY_ID = new Map(MUSIC_TRACKS.map((t) => [t.id, t]));

export function get_music_track(id) {
  return BY_ID.get(id) || MUSIC_TRACKS[0];
}

export function clamp_music_vol_pct(v) {
  const n = Number(v);
  if (!Number.isFinite(n)) return 35;
  return Math.max(0, Math.min(100, Math.round(n / 5) * 5));
}

function mtof(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// Helper compacto para armar partituras de 64 pasos (8 compases de corcheas).
function expand(rows) {
  const out = [];
  for (const r of rows) for (const v of r) out.push(v);
  return out;
}

// Cuenta cuantos pasos se sostiene una nota hasta la siguiente nota o limite de frase.
function sustain_steps(arr, idx, maxSteps = 8) {
  let n = 1;
  while (n < maxSteps) {
    const next = arr[(idx + n) % arr.length];
    if (next != null) break;
    n++;
  }
  return n;
}

const SCORES = {
  // 1) Overworld de Leyenda — marcha heroica en Si bemol mayor / menor epica (64 pasos).
  zelda_overworld: {
    stepsPerBeat: 2,
    leadVoice: 'hero_brass',
    counterVoice: 'ocarina',
    arpVoice: 'harp',
    padVoice: 'strings',
    leadGain: 0.30,
    counterGain: 0.13,
    arpGain: 0.13,
    padGain: 0.09,
    perc: 'march',
    lead: expand([
      // Compas 1-2: Llamado heroico clasico (Bb4 -> F4 -> Bb4, Bb C D Eb -> F5)
      [70, null, null, null, null, 65, null, null],
      [70, null, 70, 72, 74, 75, 77, null],
      // Compas 3-4: Ascenso triunfal (F5 -> F Gb Ab -> Bb5!)
      [77, null, null, null, 77, 78, 80, null],
      [82, null, null, null, 82, 80, 78, null],
      // Compas 5-6: Respuesta valiente (Ab Gb F -> Eb Eb F Gb -> F Eb)
      [80, null, 78, null, 77, null, null, null],
      [77, null, 75, null, 75, 77, 78, null],
      // Compas 7-8: Cadencia gloriosa y redoble hacia el inicio
      [77, null, 75, null, 73, null, 73, 75],
      [77, null, 75, null, 72, null, 65, 65],
    ]),
    counter: expand([
      [null, null, 62, null, 65, null, 62, null],
      [null, null, 62, null, 65, null, 70, null],
      [null, null, 65, null, 68, null, 72, null],
      [null, null, 70, null, 73, null, 70, null],
      [null, null, 68, null, 65, null, 68, null],
      [null, null, 63, null, 66, null, 63, null],
      [null, null, 65, null, 61, null, 65, null],
      [null, null, 60, null, 63, null, null, null],
    ]),
    bass: expand([
      [46, null, 46, null, 53, null, 46, null],
      [46, null, 46, null, 53, null, 46, null],
      [44, null, 44, null, 51, null, 44, null],
      [42, null, 42, null, 49, null, 42, null],
      [44, null, 44, null, 49, null, 44, null],
      [43, null, 43, null, 50, null, 43, null],
      [41, null, 41, null, 48, null, 41, null],
      [41, null, 45, null, 48, null, 53, null],
    ]),
    chords: [
      [58, 62, 65, 70], [58, 62, 65, 70],
      [56, 60, 63, 68], [54, 58, 61, 66],
      [56, 61, 65, 68], [55, 58, 63, 66],
      [53, 56, 60, 65], [53, 57, 60, 65],
    ],
    arpPattern: [0, 1, 2, 3, 2, 3, 1, 2],
  },

  // 2) Pradera al Alba — balada luminosa de ocarina y cuerdas (Re mayor / dorico).
  pradera_alba: {
    stepsPerBeat: 2,
    leadVoice: 'ocarina',
    counterVoice: 'celesta',
    arpVoice: 'harp',
    padVoice: 'strings',
    leadGain: 0.29,
    counterGain: 0.11,
    arpGain: 0.14,
    padGain: 0.10,
    perc: 'soft',
    lead: expand([
      [69, null, 62, null, 69, null, 71, 74],
      [76, null, null, 74, 71, null, 69, null],
      [67, null, 69, null, 71, null, 74, null],
      [76, null, 74, null, 69, null, null, null],
      [74, null, 76, null, 78, null, 76, 74],
      [71, null, null, 74, 76, null, null, null],
      [74, null, 71, null, 69, null, 66, null],
      [62, null, null, 66, 69, null, null, null],
    ]),
    counter: expand([
      [null, 74, null, null, null, 78, null, null],
      [null, null, 79, null, null, null, 74, null],
      [null, 71, null, null, null, 76, null, null],
      [null, null, 78, null, null, null, 73, null],
      [null, 78, null, null, null, 81, null, null],
      [null, null, 76, null, null, null, 79, null],
      [null, 76, null, null, null, 74, null, null],
      [null, null, 71, null, null, null, 69, null],
    ]),
    bass: expand([
      [50, null, null, null, 45, null, null, null],
      [48, null, null, null, 43, null, null, null],
      [43, null, null, null, 47, null, null, null],
      [45, null, null, null, 49, null, null, null],
      [47, null, null, null, 42, null, null, null],
      [43, null, null, null, 48, null, null, null],
      [45, null, null, null, 43, null, null, null],
      [50, null, null, null, 45, null, null, null],
    ]),
    chords: [
      [50, 57, 62, 66], [48, 55, 60, 64],
      [43, 50, 55, 59], [45, 52, 57, 61],
      [47, 54, 59, 62], [43, 50, 55, 60],
      [45, 52, 57, 64], [50, 57, 62, 66],
    ],
    arpPattern: [0, 2, 1, 3, 2, 3, 1, 2],
  },

  // 3) Bosque de las Hadas — vals etereo y cristales de arpa (Fa mayor).
  bosque_hada: {
    stepsPerBeat: 2,
    leadVoice: 'celesta',
    counterVoice: 'ocarina',
    arpVoice: 'harp',
    padVoice: 'strings',
    leadGain: 0.28,
    counterGain: 0.14,
    arpGain: 0.16,
    padGain: 0.10,
    perc: 'none',
    lead: expand([
      [72, null, 76, null, 79, null, 77, null],
      [76, null, 72, null, 69, null, null, null],
      [70, null, 74, null, 77, null, 76, null],
      [74, null, 72, null, 67, null, null, null],
      [72, null, 77, null, 81, null, 79, null],
      [77, null, 76, null, 74, null, 72, null],
      [74, null, 72, null, 69, null, 70, null],
      [69, null, 67, null, 65, null, null, null],
    ]),
    counter: expand([
      [null, null, null, null, 65, null, 69, null],
      [72, null, null, null, null, null, 69, null],
      [null, null, null, null, 62, null, 65, null],
      [67, null, null, null, null, null, 64, null],
      [null, null, null, null, 69, null, 72, null],
      [74, null, null, null, 70, null, null, null],
      [null, null, 65, null, 64, null, null, null],
      [60, null, null, null, null, null, null, null],
    ]),
    bass: expand([
      [53, null, null, null, 48, null, null, null],
      [50, null, null, null, 45, null, null, null],
      [46, null, null, null, 53, null, null, null],
      [48, null, null, null, 43, null, null, null],
      [53, null, null, null, 50, null, null, null],
      [46, null, null, null, 48, null, null, null],
      [50, null, null, null, 46, null, null, null],
      [48, null, null, null, 53, null, null, null],
    ]),
    chords: [
      [53, 57, 60, 64], [50, 53, 57, 60],
      [46, 50, 53, 57], [48, 52, 55, 58],
      [53, 57, 60, 64], [46, 50, 53, 58],
      [50, 53, 57, 62], [48, 52, 55, 60],
    ],
    arpPattern: [0, 1, 2, 3, 2, 1, 3, 2],
  },

  // 4) Jardin Sakura — escala pentatonica japonesa con koto y ocarina suave.
  jardin_sakura: {
    stepsPerBeat: 2,
    leadVoice: 'koto',
    counterVoice: 'ocarina',
    arpVoice: 'harp',
    padVoice: 'strings',
    leadGain: 0.28,
    counterGain: 0.14,
    arpGain: 0.12,
    padGain: 0.10,
    perc: 'none',
    lead: expand([
      [69, null, 69, null, 71, null, null, null],
      [69, null, 69, null, 71, null, null, null],
      [69, null, 71, null, 72, null, 71, null],
      [69, null, 71, 69, 64, null, null, null],
      [64, null, 62, null, 64, null, 69, null],
      [71, null, 69, null, 64, null, null, null],
      [69, null, 71, null, 72, null, 76, null],
      [74, null, 71, null, 69, null, null, null],
    ]),
    counter: expand([
      [null, null, null, null, 76, null, null, null],
      [null, null, null, null, 74, null, null, null],
      [null, null, 76, null, null, null, 74, null],
      [null, null, null, null, 71, null, null, null],
      [null, null, 71, null, 69, null, null, null],
      [null, null, 76, null, null, null, 71, null],
      [null, null, null, null, 79, null, 76, null],
      [null, null, 74, null, 71, null, null, null],
    ]),
    bass: expand([
      [45, null, null, null, null, null, null, null],
      [41, null, null, null, null, null, null, null],
      [40, null, null, null, null, null, null, null],
      [45, null, null, null, 40, null, null, null],
      [41, null, null, null, null, null, null, null],
      [40, null, null, null, null, null, null, null],
      [45, null, null, null, 43, null, null, null],
      [41, null, 40, null, 45, null, null, null],
    ]),
    chords: [
      [57, 60, 64, 69], [53, 57, 60, 64],
      [52, 57, 59, 64], [57, 60, 64, 67],
      [53, 57, 62, 64], [52, 57, 59, 64],
      [57, 60, 64, 69], [52, 55, 59, 64],
    ],
    arpPattern: [0, 2, 3, 1, 3, 2, 1, 0],
  },

  // 5) Taberna Alegre — danza medieval celta en Sol mayor con laud y pandero.
  taberna_real: {
    stepsPerBeat: 2,
    leadVoice: 'lute',
    counterVoice: 'ocarina',
    arpVoice: 'harp',
    padVoice: 'strings',
    leadGain: 0.30,
    counterGain: 0.12,
    arpGain: 0.12,
    padGain: 0.06,
    perc: 'folk',
    lead: expand([
      [67, 71, 74, 71, 76, null, 74, 71],
      [72, 69, 71, 67, 69, null, 66, null],
      [67, 71, 74, 76, 79, null, 76, 74],
      [72, 71, 69, 66, 67, null, null, null],
      [74, null, 79, null, 78, 76, 74, 71],
      [72, null, 76, null, 74, 72, 71, 69],
      [67, 71, 74, 79, 76, 74, 72, 71],
      [69, 71, 72, 69, 67, null, null, null],
    ]),
    counter: expand([
      [null, null, 79, null, null, null, 78, null],
      [null, null, 76, null, null, null, 74, null],
      [null, null, 79, null, null, null, 81, null],
      [null, null, 74, null, 71, null, null, null],
      [null, 79, null, 78, null, 74, null, 71],
      [null, 76, null, 72, null, 71, null, 69],
      [null, 74, null, 79, null, 76, null, 74],
      [null, 72, null, 74, 71, null, null, null],
    ]),
    bass: expand([
      [43, null, 50, null, 43, null, 50, null],
      [48, null, 55, null, 50, null, 45, null],
      [43, null, 50, null, 43, null, 50, null],
      [48, null, 50, null, 43, null, 50, null],
      [43, null, 55, null, 47, null, 54, null],
      [48, null, 55, null, 45, null, 52, null],
      [43, null, 50, null, 48, null, 55, null],
      [50, null, 45, null, 43, null, null, null],
    ]),
    chords: [
      [55, 59, 62, 67], [48, 55, 60, 64],
      [55, 59, 62, 67], [50, 54, 57, 62],
      [55, 59, 62, 67], [48, 55, 60, 64],
      [55, 59, 62, 67], [50, 54, 57, 62],
    ],
    arpPattern: [0, 2, 3, 2, 1, 2, 3, 1],
  },

  // 6) Templo Astral — misterio nocturno luminoso en Do menor / La bemol.
  templo_astral: {
    stepsPerBeat: 2,
    leadVoice: 'celesta',
    counterVoice: 'ocarina',
    arpVoice: 'harp',
    padVoice: 'strings',
    leadGain: 0.25,
    counterGain: 0.14,
    arpGain: 0.13,
    padGain: 0.13,
    perc: 'none',
    lead: expand([
      [72, null, null, 75, 74, null, null, null],
      [70, null, null, 72, 67, null, null, null],
      [68, null, null, 72, 75, null, null, null],
      [74, null, 72, null, 70, null, 67, null],
      [75, null, null, 79, 77, null, null, null],
      [74, null, null, 75, 72, null, null, null],
      [70, null, 68, null, 67, null, 68, null],
      [72, null, null, null, null, null, null, null],
    ]),
    counter: expand([
      [60, null, null, null, null, null, 62, null],
      [63, null, null, null, null, null, 60, null],
      [56, null, null, null, null, null, 63, null],
      [62, null, null, null, 58, null, null, null],
      [63, null, null, null, null, null, 65, null],
      [62, null, null, null, 60, null, null, null],
      [58, null, null, null, 55, null, null, null],
      [60, null, null, null, null, null, null, null],
    ]),
    bass: expand([
      [48, null, null, null, null, null, null, null],
      [46, null, null, null, null, null, null, null],
      [44, null, null, null, null, null, null, null],
      [43, null, null, null, null, null, null, null],
      [48, null, null, null, 46, null, null, null],
      [44, null, null, null, 41, null, null, null],
      [43, null, null, null, 46, null, null, null],
      [48, null, null, null, null, null, null, null],
    ]),
    chords: [
      [48, 55, 60, 63], [46, 53, 58, 62],
      [44, 51, 56, 60], [43, 50, 55, 59],
      [48, 55, 60, 63], [44, 51, 56, 60],
      [43, 50, 55, 58], [48, 55, 60, 63],
    ],
    arpPattern: [0, 2, 1, 3, 2, 0, 3, 1],
  },

  // 7) Costa Dorada — brisa marina luminosa con piano electrico y arpegios.
  costa_dorada: {
    stepsPerBeat: 2,
    leadVoice: 'piano',
    counterVoice: 'celesta',
    arpVoice: 'harp',
    padVoice: 'strings',
    leadGain: 0.28,
    counterGain: 0.11,
    arpGain: 0.14,
    padGain: 0.09,
    perc: 'soft',
    lead: expand([
      [76, null, 72, null, 79, null, 76, 74],
      [72, null, 69, null, 72, null, null, null],
      [74, null, 71, null, 77, null, 74, 72],
      [71, null, 67, null, 72, null, null, null],
      [76, null, 79, null, 81, null, 79, 76],
      [74, null, 76, null, 79, null, null, null],
      [76, null, 74, null, 72, null, 69, 71],
      [72, null, null, null, null, null, null, null],
    ]),
    counter: expand([
      [null, null, null, 79, null, null, null, null],
      [null, null, null, 76, null, null, 74, null],
      [null, null, null, 77, null, null, null, null],
      [null, null, null, 74, null, null, 72, null],
      [null, null, null, 84, null, null, null, null],
      [null, null, null, 81, null, null, 79, null],
      [null, null, null, 76, null, null, 74, null],
      [null, null, 79, null, 76, null, null, null],
    ]),
    bass: expand([
      [48, null, null, 55, 48, null, null, null],
      [45, null, null, 52, 45, null, null, null],
      [41, null, null, 48, 43, null, null, null],
      [43, null, null, 50, 48, null, null, null],
      [45, null, null, 52, 45, null, null, null],
      [41, null, null, 48, 41, null, null, null],
      [43, null, null, 50, 43, null, null, null],
      [48, null, null, 55, 48, null, null, null],
    ]),
    chords: [
      [48, 55, 59, 64], [45, 52, 55, 60],
      [41, 48, 52, 57], [43, 50, 55, 59],
      [45, 52, 55, 60], [41, 48, 52, 57],
      [43, 50, 55, 59], [48, 52, 55, 59],
    ],
    arpPattern: [0, 1, 3, 2, 1, 3, 2, 0],
  },

  // 8) Salon Nocturno — jazz lounge aterciopelado (ii-V-I-vi en Re menor/Fa).
  salon_velvet: {
    stepsPerBeat: 2,
    leadVoice: 'keys',
    counterVoice: 'celesta',
    arpVoice: 'harp',
    padVoice: 'strings',
    leadGain: 0.27,
    counterGain: 0.09,
    arpGain: 0.11,
    padGain: 0.10,
    perc: 'lofi',
    lead: expand([
      [74, null, null, 72, null, null, 69, null],
      [70, null, null, 69, null, null, 67, null],
      [69, null, null, 72, null, null, 74, null],
      [76, null, null, 72, null, null, 69, null],
      [77, null, null, 76, null, null, 74, null],
      [72, null, null, 70, null, null, 69, null],
      [67, null, null, 70, null, null, 72, null],
      [69, null, null, null, 65, null, null, null],
    ]),
    counter: expand([
      [null, null, 65, null, null, null, 64, null],
      [null, null, 62, null, null, null, 60, null],
      [null, null, 64, null, null, null, 67, null],
      [null, null, 69, null, null, null, 64, null],
      [null, null, 69, null, null, null, 67, null],
      [null, null, 65, null, null, null, 62, null],
      [null, null, 60, null, null, null, 64, null],
      [null, null, 62, null, null, null, null, null],
    ]),
    bass: expand([
      [50, null, null, null, 45, null, null, null],
      [48, null, null, null, 43, null, null, null],
      [46, null, null, null, 48, null, null, null],
      [53, null, null, null, 48, null, null, null],
      [50, null, null, null, 43, null, null, null],
      [48, null, null, null, 41, null, null, null],
      [46, null, null, null, 48, null, null, null],
      [53, null, null, null, 50, null, null, null],
    ]),
    chords: [
      [50, 53, 57, 60], [48, 52, 55, 58],
      [46, 50, 53, 57], [53, 57, 60, 64],
      [50, 53, 57, 60], [48, 52, 55, 58],
      [46, 50, 53, 57], [53, 57, 60, 64],
    ],
    arpPattern: [0, 3, 2, 1, 2, 3, 1, 2],
  },

  // 9) Retro Chiptune — aventura 8-bit calida y melodica (Do mayor, 64 pasos).
  arcade_hero: {
    stepsPerBeat: 2,
    leadVoice: 'pulse',
    counterVoice: 'chip_arp',
    arpVoice: 'chip_arp',
    padVoice: 'strings',
    leadGain: 0.24,
    counterGain: 0.11,
    arpGain: 0.12,
    padGain: 0.04,
    perc: 'march',
    lead: expand([
      [72, null, 76, 79, 84, null, 79, 76],
      [74, null, 77, 81, 79, null, null, null],
      [76, null, 79, 84, 83, null, 79, 76],
      [74, 72, 71, 74, 72, null, null, null],
      [81, null, 79, 76, 77, null, 74, null],
      [79, null, 76, 72, 74, null, null, null],
      [76, 77, 79, 81, 83, null, 79, 74],
      [72, null, 76, 79, 84, null, null, null],
    ]),
    counter: expand([
      [null, 64, null, 67, null, 72, null, 67],
      [null, 65, null, 69, null, 67, null, 62],
      [null, 64, null, 72, null, 71, null, 67],
      [null, 62, null, 65, null, 64, null, null],
      [null, 69, null, 64, null, 65, null, 62],
      [null, 67, null, 64, null, 62, null, null],
      [null, 64, null, 69, null, 71, null, 67],
      [null, 64, null, 67, null, 72, null, null],
    ]),
    bass: expand([
      [48, null, 48, 55, 48, null, 48, 55],
      [45, null, 45, 52, 43, null, 43, 50],
      [41, null, 41, 48, 43, null, 43, 50],
      [43, null, 43, 50, 48, null, 55, null],
      [45, null, 45, 52, 41, null, 41, 48],
      [48, null, 48, 55, 43, null, 43, 50],
      [41, null, 41, 48, 43, null, 43, 50],
      [48, null, 52, 55, 48, null, null, null],
    ]),
    chords: [
      [48, 52, 55, 60], [45, 48, 52, 57],
      [41, 45, 48, 53], [43, 47, 50, 55],
      [45, 48, 52, 57], [48, 52, 55, 60],
      [41, 45, 48, 53], [43, 47, 50, 55],
    ],
    arpPattern: [0, 1, 2, 3, 2, 1, 2, 3],
  },

  // 10) Tarde Lo-Fi — acordes maj7 nostálgicos, piano suave y escobillas.
  tarde_lofi: {
    stepsPerBeat: 2,
    leadVoice: 'keys',
    counterVoice: 'celesta',
    arpVoice: 'harp',
    padVoice: 'strings',
    leadGain: 0.27,
    counterGain: 0.09,
    arpGain: 0.10,
    padGain: 0.12,
    perc: 'lofi',
    lead: expand([
      [70, null, null, 74, null, null, 75, null],
      [72, null, null, 70, null, null, 67, null],
      [68, null, null, 70, null, null, 72, null],
      [70, null, null, 67, null, null, null, null],
      [75, null, null, 74, null, null, 70, null],
      [72, null, null, 75, null, null, 77, null],
      [74, null, null, 72, null, null, 70, null],
      [67, null, null, 65, null, null, 63, null],
    ]),
    counter: expand([
      [null, null, 62, null, null, null, 67, null],
      [null, null, 60, null, null, null, 63, null],
      [null, null, 60, null, null, null, 65, null],
      [null, null, 62, null, null, null, 58, null],
      [null, null, 67, null, null, null, 65, null],
      [null, null, 63, null, null, null, 67, null],
      [null, null, 65, null, null, null, 62, null],
      [null, null, 58, null, null, null, 55, null],
    ]),
    bass: expand([
      [51, null, null, null, 51, null, null, null],
      [48, null, null, null, 48, null, null, null],
      [44, null, null, null, 44, null, null, null],
      [46, null, null, null, 46, null, null, null],
      [51, null, null, null, 48, null, null, null],
      [44, null, null, null, 46, null, null, null],
      [48, null, null, null, 44, null, null, null],
      [46, null, null, null, 51, null, null, null],
    ]),
    chords: [
      [51, 55, 58, 62], [48, 51, 55, 58],
      [44, 48, 51, 55], [46, 50, 53, 56],
      [51, 55, 58, 62], [44, 48, 51, 55],
      [48, 51, 55, 58], [46, 50, 53, 56],
    ],
    arpPattern: [0, 2, 1, 3, 2, 1, 0, 2],
  },
};

export class MusicManager {
  constructor(audio) {
    this.audio = audio;
    this.track = DEFAULT_MUSIC_TRACK;
    this.volume = 0.35;     // 0..1
    this.bus = null;
    this._timer = null;
    this._step = 0;
    this._nextTime = 0;
    this._playing = false;
    this._baseGain = 0.34;
    this._noiseBuf = null;
  }

  _ensure_bus() {
    const a = this.audio;
    if (!a || !a.ctx || !a.dry) return false;
    if (this.bus && this._busCtx === a.ctx) return true;
    const ctx = a.ctx;
    const bus = ctx.createGain();
    bus.gain.value = this._target_gain();
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 42;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 5400;
    lp.Q.value = 0.6;
    bus.connect(hp);
    hp.connect(lp);
    lp.connect(a.dry);
    if (a.reverb) {
      const send = ctx.createGain();
      send.gain.value = 0.42;
      lp.connect(send);
      send.connect(a.reverb);
    }
    this.bus = bus;
    this._busCtx = ctx;
    this._noiseBuf = a._pink || a._noise || null;
    return true;
  }

  _target_gain() {
    if (!this.audio?.enabled || this.track === 'off') return 0;
    return this.volume * this._baseGain;
  }

  sync_gain(ramp = 0.08) {
    if (!this.bus || !this.audio?.ctx) return;
    const t = this.audio.ctx.currentTime;
    this.bus.gain.cancelScheduledValues(t);
    this.bus.gain.setTargetAtTime(this._target_gain(), t, ramp);
  }

  set_volume(pct) {
    const clamped = clamp_music_vol_pct(pct);
    this.volume = clamped / 100;
    this.sync_gain(0.04);
    return clamped;
  }

  set_track(id) {
    const next = get_music_track(id).id;
    const changed = next !== this.track;
    this.track = next;
    if (next === 'off') {
      this.stop();
      return next;
    }
    if (changed) {
      this._step = 0;
      if (this.audio?.ctx) this._nextTime = this.audio.ctx.currentTime + 0.06;
    }
    this.sync_gain(0.08);
    this.start();
    return next;
  }

  start() {
    if (this.track === 'off') { this.stop(); return; }
    if (!this._ensure_bus()) return;
    if (this._playing) { this.sync_gain(0.08); return; }
    this._playing = true;
    this._nextTime = this.audio.ctx.currentTime + 0.08;
    this._timer = setInterval(() => this._schedule(), 110);
    this.sync_gain(0.18);
  }

  stop() {
    this._playing = false;
    if (this._timer) {
      clearInterval(this._timer);
      this._timer = null;
    }
    this.sync_gain(0.08);
  }

  _schedule() {
    const ctx = this.audio?.ctx;
    if (!ctx || !this.bus || !this._playing || this.track === 'off') return;
    if (ctx.state === 'suspended') return;
    const meta = get_music_track(this.track);
    const score = SCORES[this.track];
    if (!score || !meta.bpm) return;
    const stepDur = 60 / meta.bpm / (score.stepsPerBeat || 2);
    const horizon = ctx.currentTime + 0.28;
    while (this._nextTime < horizon) {
      this._play_step(ctx, score, this._step, this._nextTime, stepDur);
      this._nextTime += stepDur;
      this._step = (this._step + 1) % score.lead.length;
    }
  }

  _pan_node(ctx, pan) {
    if (!pan || !ctx.createStereoPanner) return this.bus;
    const p = ctx.createStereoPanner();
    p.pan.value = Math.max(-0.85, Math.min(0.85, pan));
    p.connect(this.bus);
    return p;
  }

  _play_step(ctx, score, step, t, stepDur) {
    if (!this.audio.enabled || this.volume <= 0) return;
    const leadMidi = score.lead[step];
    if (leadMidi != null) {
      const hold = sustain_steps(score.lead, step, 6);
      this._voice(ctx, score.leadVoice, mtof(leadMidi), t, stepDur * Math.max(1.35, hold * 0.96), score.leadGain || 0.28, -0.05);
    }
    if (score.counter) {
      const cMidi = score.counter[step];
      if (cMidi != null) {
        const hold = sustain_steps(score.counter, step, 4);
        this._voice(ctx, score.counterVoice || 'celesta', mtof(cMidi), t, stepDur * Math.max(1.2, hold * 0.92), score.counterGain || 0.12, 0.34);
      }
    }
    const bassMidi = score.bass[step];
    if (bassMidi != null) {
      const hold = sustain_steps(score.bass, step, 6);
      this._voice(ctx, 'bass', mtof(bassMidi), t, stepDur * Math.max(1.8, hold * 0.92), 0.25, 0);
      if (score.perc === 'march' && step % 8 === 0) {
        this._voice(ctx, 'timpani', mtof(bassMidi - 12), t, stepDur * 2.2, 0.14, -0.18);
      }
    }
    const barIdx = Math.floor(step / 8) % score.chords.length;
    const chord = score.chords[barIdx];
    if (chord) {
      if (step % 8 === 0 && (score.padGain || 0) > 0) {
        for (let i = 0; i < chord.length; i++) {
          const pan = (i - (chord.length - 1) / 2) * 0.28;
          this._voice(ctx, score.padVoice || 'strings', mtof(chord[i]), t, stepDur * 7.8, score.padGain * 0.62, pan);
        }
      }
      if ((score.arpGain || 0) > 0 && score.arpPattern && score.arpPattern.length) {
        const idx = score.arpPattern[step % score.arpPattern.length] % chord.length;
        const octave = (step % 16 >= 8 && chord[idx] < 60) ? 12 : 0;
        const pan = ((step % 4) - 1.5) * 0.18;
        this._voice(ctx, score.arpVoice || 'harp', mtof(chord[idx] + octave), t, stepDur * 1.9, score.arpGain, pan);
      }
    }
    this._play_perc(ctx, score.perc, step, t, stepDur);
  }

  _play_perc(ctx, kind, step, t, stepDur) {
    if (!kind || kind === 'none') return;
    const noise = this._noiseBuf || this.audio?._pink || this.audio?._noise;
    if (kind === 'march') {
      if (step % 8 === 0 || step % 8 === 4) {
        this._noise_hit(ctx, noise, t, 1750, 0.055, step % 8 === 0 ? 0.065 : 0.04, 'bandpass', 0.12);
      } else if (step % 8 === 6 || step % 8 === 7) {
        this._noise_hit(ctx, noise, t, 2400, 0.032, step % 8 === 7 ? 0.038 : 0.025, 'highpass', 0.16);
      }
      if (step % 8 === 0) {
        this._kick(ctx, t, stepDur * 0.42, 0.12);
      }
      return;
    }
    if (kind === 'folk') {
      if (step % 4 === 0) this._kick(ctx, t, 0.09, 0.09);
      if (step % 4 === 2) this._noise_hit(ctx, noise, t, 3100, 0.055, 0.058, 'highpass', -0.2);
      if (step % 2 === 1) this._noise_hit(ctx, noise, t, 4600, 0.026, 0.022, 'highpass', 0.22);
      return;
    }
    if (kind === 'lofi') {
      if (step % 8 === 0 || step % 8 === 5) this._kick(ctx, t, 0.11, 0.085);
      if (step % 8 === 2 || step % 8 === 6) this._noise_hit(ctx, noise, t, 2100, 0.055, 0.042, 'bandpass', 0.08);
      if (step % 2 === 1) this._noise_hit(ctx, noise, t, 5200, 0.024, 0.016, 'highpass', -0.15);
      return;
    }
    if (kind === 'soft' && step % 4 === 2) {
      this._noise_hit(ctx, noise, t, 4100, 0.042, 0.026, 'highpass', 0.24);
    }
  }

  _kick(ctx, t, dur, gain) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(118, t);
    osc.frequency.exponentialRampToValueAtTime(46, t + Math.min(0.11, dur));
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.08, dur));
    osc.connect(g);
    g.connect(this.bus);
    osc.start(t);
    osc.stop(t + Math.max(0.1, dur) + 0.03);
  }

  _noise_hit(ctx, buf, t, freq, dur, gain, type = 'highpass', pan = 0) {
    if (!buf) return;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.setValueAtTime(freq, t);
    f.Q.value = type === 'bandpass' ? 1.4 : 0.7;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f);
    f.connect(g);
    g.connect(this._pan_node(ctx, pan));
    src.start(t, Math.random() * 0.5, dur + 0.02);
  }

  _vibrato(ctx, param, rate, depth, t, dur) {
    if (dur < 0.22) return;
    const lfo = ctx.createOscillator();
    const lg = ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.value = rate;
    lg.gain.setValueAtTime(0, t);
    lg.gain.linearRampToValueAtTime(depth, t + Math.min(0.18, dur * 0.45));
    lfo.connect(lg);
    lg.connect(param);
    lfo.start(t);
    lfo.stop(t + dur + 0.08);
  }

  _voice(ctx, kind, freq, t, dur, gain, pan = 0) {
    const out = this._pan_node(ctx, pan);
    const g = ctx.createGain();
    g.connect(out);
    const stopAt = t + dur + 0.09;

    switch (kind) {
      case 'hero_brass': {
        // Dos osciladores suavemente desafinados -> timbre heroico calido tipo trompa/corneta.
        const o1 = ctx.createOscillator();
        const o2 = ctx.createOscillator();
        const f = ctx.createBiquadFilter();
        o1.type = 'sawtooth';
        o2.type = 'triangle';
        o1.frequency.setValueAtTime(freq, t);
        o2.frequency.setValueAtTime(freq * 1.0035, t);
        f.type = 'lowpass';
        f.Q.value = 1.2;
        f.frequency.setValueAtTime(Math.min(3400, freq * 3.8), t);
        f.frequency.exponentialRampToValueAtTime(Math.max(750, freq * 1.8), t + dur * 0.9);
        const subG = ctx.createGain();
        subG.gain.value = 0.58;
        o1.connect(subG);
        subG.connect(f);
        o2.connect(f);
        f.connect(g);
        this._vibrato(ctx, o1.frequency, 5.2, freq * 0.0045, t, dur);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(gain, t + 0.022);
        g.gain.setTargetAtTime(gain * 0.72, t + 0.055, 0.08);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.05);
        o1.start(t); o2.start(t);
        o1.stop(stopAt); o2.stop(stopAt);
        return;
      }
      case 'ocarina': {
        const osc = ctx.createOscillator();
        const f = ctx.createBiquadFilter();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq * 0.992, t);
        osc.frequency.exponentialRampToValueAtTime(freq, t + 0.026);
        f.type = 'lowpass';
        f.frequency.value = Math.max(1200, freq * 3.2);
        osc.connect(f);
        f.connect(g);
        this._vibrato(ctx, osc.frequency, 5.6, freq * 0.0065, t, dur);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(gain, t + 0.036);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.06);
        osc.start(t); osc.stop(stopAt);
        return;
      }
      case 'strings': {
        const osc = ctx.createOscillator();
        const f = ctx.createBiquadFilter();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, t);
        f.type = 'lowpass';
        f.frequency.setValueAtTime(860, t);
        f.frequency.linearRampToValueAtTime(1180, t + Math.min(0.45, dur * 0.4));
        f.frequency.linearRampToValueAtTime(720, t + dur);
        osc.connect(f);
        f.connect(g);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(gain * 0.85, t + Math.min(0.22, dur * 0.32));
        g.gain.setTargetAtTime(gain * 0.72, t + dur * 0.45, 0.2);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.06);
        osc.start(t); osc.stop(stopAt);
        return;
      }
      case 'harp':
      case 'lute':
      case 'koto': {
        const osc = ctx.createOscillator();
        const f = ctx.createBiquadFilter();
        osc.type = kind === 'koto' ? 'sawtooth' : 'triangle';
        osc.frequency.setValueAtTime(kind === 'koto' ? freq * 1.006 : freq, t);
        if (kind === 'koto') osc.frequency.exponentialRampToValueAtTime(freq, t + 0.025);
        f.type = 'lowpass';
        f.Q.value = kind === 'koto' ? 2.4 : 0.9;
        f.frequency.setValueAtTime(kind === 'koto' ? 3200 : (kind === 'lute' ? 2600 : 3000), t);
        f.frequency.exponentialRampToValueAtTime(640, t + dur);
        osc.connect(f);
        f.connect(g);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(gain * (kind === 'koto' ? 0.65 : 1), t + 0.007);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.05);
        osc.start(t); osc.stop(stopAt);
        return;
      }
      case 'celesta': {
        const o1 = ctx.createOscillator();
        const o2 = ctx.createOscillator();
        o1.type = 'sine';
        o2.type = 'sine';
        o1.frequency.setValueAtTime(freq, t);
        o2.frequency.setValueAtTime(freq * 2, t);
        const hg = ctx.createGain();
        hg.gain.setValueAtTime(gain * 0.22, t);
        hg.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.45);
        o1.connect(g);
        o2.connect(hg);
        hg.connect(out);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(gain * 0.92, t + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur * 1.15);
        o1.start(t); o2.start(t);
        o1.stop(stopAt + dur * 0.2); o2.stop(stopAt);
        return;
      }
      case 'piano':
      case 'keys': {
        const osc = ctx.createOscillator();
        const f = ctx.createBiquadFilter();
        osc.type = kind === 'piano' ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, t);
        f.type = 'lowpass';
        f.frequency.setValueAtTime(kind === 'piano' ? 2400 : 1550, t);
        f.frequency.exponentialRampToValueAtTime(720, t + dur);
        osc.connect(f);
        f.connect(g);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(gain * 0.92, t + (kind === 'piano' ? 0.008 : 0.014));
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur * 1.12);
        osc.start(t); osc.stop(stopAt + 0.08);
        return;
      }
      case 'pulse':
      case 'chip_arp': {
        const osc = ctx.createOscillator();
        const f = ctx.createBiquadFilter();
        osc.type = kind === 'pulse' ? 'square' : 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        f.type = 'lowpass';
        f.frequency.setValueAtTime(kind === 'pulse' ? 1750 : 2300, t);
        osc.connect(f);
        f.connect(g);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(gain * (kind === 'pulse' ? 0.42 : 0.7), t + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.92);
        osc.start(t); osc.stop(stopAt);
        return;
      }
      case 'timpani': {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq * 1.16, t);
        osc.frequency.exponentialRampToValueAtTime(freq, t + 0.08);
        osc.connect(g);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(gain, t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        osc.start(t); osc.stop(stopAt);
        return;
      }
      case 'bass':
      default: {
        const osc = ctx.createOscillator();
        const f = ctx.createBiquadFilter();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        f.type = 'lowpass';
        f.frequency.value = 380;
        osc.connect(f);
        f.connect(g);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(gain, t + 0.016);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        osc.start(t); osc.stop(stopAt);
        return;
      }
    }
  }
}

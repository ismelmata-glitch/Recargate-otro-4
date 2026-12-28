// Estilo de cartas: Biblioteca Antigua (escenario biblioteca).
// Tinta de archivo, cuero esmeralda oscuro y 4 colores de imprenta (Borgoña, Índigo, Turquesa, Terracota).
import { CardColor } from '../card_data.js';
import { create_themed_style, rounded_rect } from './_shared.js';

export default create_themed_style({
  id: 'biblioteca',
  cat: 'interior',
  scenario: 'biblioteca',
  badge: 'Sala',
  icon: '📚',
  name: 'Biblioteca Antigua',
  subtitle: 'Tintas clásicas (Borgoña, Índigo, Turquesa, Terracota)',
  thumb: 'linear-gradient(145deg,#9f1239 0%,#3730a3 42%,#0d9488 74%,#ea580c 100%)',
  colors: {
    [CardColor.RED]: '#be123c',
    [CardColor.BLUE]: '#4338ca',
    [CardColor.GREEN]: '#0d9488',
    [CardColor.YELLOW]: '#ea580c',
    [CardColor.WILD]: '#0f2922',
  },
  colorNames: ['Borgoña', 'Índigo', 'Turquesa', 'Terracota'],
  highlight: { mode: 'archive_seal', color: '#0d9488', accent: '#fde047', lift: 0.20, pulseSpeed: 3.6 },
  outerBg: '#ffffff',
  backBg: '#0b2922',
  rimStroke: '#0f766e',
  ovalFill: '#ffffff',
  ovalStroke: '#0f766e',
  ovalStrokeWidth: 8,
  backOvalFill: '#3730a3',
  backOvalStroke: '#5eead4',
  backOvalWidth: 12,
  backUnoFill: '#ffffff',
  backUnoStroke: '#0b2922',
  discardCardFill: '#ffffff',
  discardCardStroke: '#0f2922',
  discardOvalStroke: '#99f6e4',

  draw_bg(g, { W, H, isBack }) {
    // Doble filete editorial de encuadernación
    g.save();
    g.strokeStyle = isBack ? 'rgba(94,234,212,0.4)' : 'rgba(255,255,255,0.48)';
    g.lineWidth = 3.5;
    rounded_rect(g, 36, 36, W - 72, H - 72, 24);
    g.stroke();
    rounded_rect(g, 48, 48, W - 96, H - 96, 18);
    g.stroke();
    g.restore();
  },

  draw_back_art(g, { W, H }) {
    // Ex-libris en rombo y nervios plateados
    g.save();
    g.strokeStyle = 'rgba(94,234,212,0.3)';
    g.lineWidth = 6;
    for (const y of [110, H - 110]) {
      g.beginPath(); g.moveTo(64, y); g.lineTo(W - 64, y); g.stroke();
    }
    g.restore();
  },

  draw_frame(g, { W, H, isBack }) {
    // Cantoneras geométricas limpias
    g.save();
    g.fillStyle = isBack ? 'rgba(94,234,212,0.5)' : 'rgba(255,255,255,0.65)';
    for (const [cx, cy, sx, sy] of [
      [34, 34, 1, 1],
      [W - 34, 34, -1, 1],
      [34, H - 34, 1, -1],
      [W - 34, H - 34, -1, -1],
    ]) {
      g.beginPath();
      g.moveTo(cx, cy);
      g.lineTo(cx + sx * 32, cy);
      g.lineTo(cx, cy + sy * 32);
      g.closePath();
      g.fill();
    }
    g.restore();
  },
});

// Estilo de cartas: Ruinas Mayas (escenario ruinas).
// Piedra fría tallada, grecas escalonadas bien visibles y paleta templo (Granate, Cobalto, Jade, Dorado).
import { CardColor } from '../card_data.js';
import { create_themed_style } from './_shared.js';

export default create_themed_style({
  id: 'ruinas',
  cat: 'planet',
  scenario: 'ruinas',
  badge: 'Planeta',
  icon: '🗿',
  name: 'Ruinas Mayas',
  subtitle: 'Grecas mayas en tonos intensos',
  thumb: 'linear-gradient(145deg,#d92626 0%,#1d63dc 36%,#159c44 68%,#f5c200 100%)',
  colors: {
    [CardColor.RED]: '#e52222',
    [CardColor.BLUE]: '#1864e8',
    [CardColor.GREEN]: '#159c44',
    [CardColor.YELLOW]: '#f5c200',
    [CardColor.WILD]: '#1c2422',
  },
  colorNames: ['Rojo', 'Azul', 'Verde', 'Amarillo'],
  highlight: { mode: 'jade_glyphs', color: '#34d399', accent: '#fde047', lift: 0.18, pulseSpeed: 3.8 },
  outerBg: '#ffffff',
  backBg: '#1c2422',
  rimStroke: '#059669',
  ovalFill: '#ffffff',
  ovalStroke: '#059669',
  ovalStrokeWidth: 9,
  backOvalFill: '#0f766e',
  backOvalStroke: '#34d399',
  backOvalWidth: 12,
  backUnoFill: '#ffffff',
  backUnoStroke: '#1c2422',

  draw_bg(g, { W, H, isBack }) {
    // Sillería de bloques de piedra maya tallada con relieve y juntas limpias
    g.save();
    const rowH = 72;
    const brickW = 128;
    const rows = Math.ceil(H / rowH);
    for (let r = 0; r < rows; r++) {
      const y = r * rowH;
      const offset = (r % 2) * (brickW / 2);
      for (let x = -brickW; x < W + brickW; x += brickW) {
        const bx = x + offset;
        // Variación muy sutil de relieve entre bloques
        const shade = ((r * 7 + Math.round(x / brickW) * 3) % 3);
        if (shade === 0) {
          g.fillStyle = isBack ? 'rgba(52,211,153,0.06)' : 'rgba(255,255,255,0.07)';
          g.fillRect(bx + 3, y + 3, brickW - 6, rowH - 6);
        } else if (shade === 1) {
          g.fillStyle = isBack ? 'rgba(0,0,0,0.12)' : 'rgba(0,0,0,0.06)';
          g.fillRect(bx + 3, y + 3, brickW - 6, rowH - 6);
        }
        // Bisel superior claro para efecto 3D de bloque tallado
        g.strokeStyle = isBack ? 'rgba(52,211,153,0.16)' : 'rgba(255,255,255,0.18)';
        g.lineWidth = 2.5;
        g.beginPath();
        g.moveTo(bx + 4, y + rowH - 6);
        g.lineTo(bx + 4, y + 4);
        g.lineTo(bx + brickW - 6, y + 4);
        g.stroke();
      }
      // Junta horizontal profunda
      g.strokeStyle = isBack ? 'rgba(0,0,0,0.34)' : 'rgba(0,0,0,0.16)';
      g.lineWidth = 4;
      g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke();
      // Juntas verticales alternadas
      for (let x = -brickW; x < W + brickW; x += brickW) {
        const bx = x + offset;
        g.beginPath(); g.moveTo(bx, y); g.lineTo(bx, y + rowH); g.stroke();
      }
    }
    g.restore();
  },

  draw_back_art(g, { W, H }) {
    g.save();
    g.translate(W / 2, H / 2);
    g.strokeStyle = 'rgba(52,211,153,0.48)';
    g.lineWidth = 9;
    g.beginPath(); g.arc(0, 0, 210, 0, Math.PI * 2); g.stroke();
    g.lineWidth = 5;
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8;
      g.beginPath();
      g.moveTo(Math.cos(a) * 184, Math.sin(a) * 184);
      g.lineTo(Math.cos(a) * 224, Math.sin(a) * 224);
      g.stroke();
    }
    g.restore();
  },

  draw_frame(g, { W, H, isBack }) {
    // Grecas escalonadas mayas nítidas en las esquinas
    g.save();
    g.strokeStyle = isBack ? 'rgba(52,211,153,0.86)' : 'rgba(255,255,255,0.9)';
    g.lineWidth = 7;
    for (const [cx, cy, sx, sy] of [
      [34, 34, 1, 1],
      [W - 34, 34, -1, 1],
      [34, H - 34, 1, -1],
      [W - 34, H - 34, -1, -1],
    ]) {
      g.beginPath();
      g.moveTo(cx, cy + sy * 62);
      g.lineTo(cx + sx * 18, cy + sy * 62);
      g.lineTo(cx + sx * 18, cy + sy * 36);
      g.lineTo(cx + sx * 36, cy + sy * 36);
      g.lineTo(cx + sx * 36, cy + sy * 18);
      g.lineTo(cx + sx * 62, cy + sy * 18);
      g.lineTo(cx + sx * 62, cy);
      g.stroke();
    }
    g.restore();
  },
});

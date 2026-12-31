// Estilo de cartas: Santuario del Faraón (escenario museo_egipcio).
import { CardColor } from '../card_data.js';
import { create_themed_style, rounded_rect } from './_shared.js';

export default create_themed_style({
  id: 'museo_egipcio',
  cat: 'interior',
  scenario: 'museo_egipcio',
  badge: 'Tumba',
  icon: '𓂀',
  name: 'Santuario del Faraón',
  subtitle: 'Arenisca sagrada, lapislázuli y oro',
  thumb: 'linear-gradient(145deg,#dc2626 0%,#1d5fd9 36%,#169c43 68%,#facc15 100%)',
  colors: {
    [CardColor.RED]: '#dc2626',
    [CardColor.BLUE]: '#1d5fd9',
    [CardColor.GREEN]: '#169c43',
    [CardColor.YELLOW]: '#facc15',
    [CardColor.WILD]: '#161006',
  },
  colorNames: ['Rojo', 'Azul', 'Verde', 'Amarillo'],
  highlight: { mode: 'pyramid_crest', color: '#fde047', accent: '#f59e0b', lift: 0.2, pulseSpeed: 4.0 },
  outerBg: '#ffffff',
  backBg: '#102145',
  rimStroke: '#cbd5e1',
  ovalFill: '#ffffff',
  ovalStroke: '#ffffff',
  ovalStrokeWidth: 8,
  backOvalFill: '#1d4ed8',
  backOvalStroke: '#ffffff',
  backOvalWidth: 12,
  backUnoFill: '#ffffff',
  backUnoStroke: '#091124',

  draw_bg(g, { W, H, isBack }) {
    g.save();
    // Bandas de friso egipcio (zig-zag de templo) arriba y abajo en blanco translúcido limpio
    g.strokeStyle = isBack ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.26)';
    g.lineWidth = 3.5;
    for (const y of [134, H - 134]) {
      g.beginPath();
      for (let x = 36; x <= W - 36; x += 28) {
        const yy = y + (Math.round((x - 36) / 28) % 2 === 0 ? -12 : 12);
        if (x === 36) g.moveTo(x, yy); else g.lineTo(x, yy);
      }
      g.stroke();
    }

    // Columnas de loto de santuario egipcio en los laterales
    g.fillStyle = isBack ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.14)';
    g.fillRect(42, 166, 20, H - 332);
    g.fillRect(W - 62, 166, 20, H - 332);
    // Capiteles de papiro/loto
    for (const cx of [52, W - 52]) {
      g.beginPath();
      g.moveTo(cx - 10, 166);
      g.lineTo(cx - 22, 146);
      g.lineTo(cx + 22, 146);
      g.lineTo(cx + 10, 166);
      g.closePath();
      g.fill();
    }

    // Silueta de pirámides gemelas del santuario en la base
    g.fillStyle = isBack ? 'rgba(253,224,71,0.18)' : 'rgba(255,255,255,0.16)';
    g.beginPath();
    g.moveTo(W * 0.14, H - 36); g.lineTo(W * 0.36, H - 122); g.lineTo(W * 0.58, H - 36); g.closePath();
    g.fill();
    g.beginPath();
    g.moveTo(W * 0.44, H - 36); g.lineTo(W * 0.68, H - 144); g.lineTo(W * 0.9, H - 36); g.closePath();
    g.fill();

    // Marco interior limpio
    g.strokeStyle = isBack ? 'rgba(253,224,71,0.52)' : 'rgba(255,255,255,0.44)';
    g.lineWidth = 5;
    rounded_rect(g, 32, 32, W - 64, H - 64, 20);
    g.stroke();
    g.restore();
  },

  draw_frame(g, { W, H }) {
    // Emblema Ankh sagrado nítido en las esquinas libres
    g.save();
    g.strokeStyle = '#ffffff';
    g.lineWidth = 4.5;
    g.lineCap = 'round';
    for (const [cx, cy] of [[W - 74, 76], [74, H - 76]]) {
      g.beginPath(); g.ellipse(cx, cy - 10, 8, 10, 0, 0, Math.PI * 2); g.stroke();
      g.beginPath();
      g.moveTo(cx, cy); g.lineTo(cx, cy + 20);
      g.moveTo(cx - 12, cy + 6); g.lineTo(cx + 12, cy + 6);
      g.stroke();
    }
    g.restore();
  },
});

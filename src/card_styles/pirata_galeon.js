// Estilo de cartas: Cubierta del Galeón (escenario pirata_galeon).
import { CardColor } from '../card_data.js';
import { create_themed_style, rounded_rect } from './_shared.js';

function draw_ship_wheel(g, cx, cy, r, col, alpha) {
  g.save();
  g.translate(cx, cy);
  g.globalAlpha = alpha;
  g.strokeStyle = col;
  g.fillStyle = col;

  // Anillos exteriores e interiores del timón
  g.lineWidth = r * 0.1;
  g.beginPath(); g.arc(0, 0, r * 0.78, 0, Math.PI * 2); g.stroke();
  g.lineWidth = r * 0.05;
  g.beginPath(); g.arc(0, 0, r * 0.24, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.arc(0, 0, r * 0.09, 0, Math.PI * 2); g.fill();

  // 8 radios con empuñaduras torneadas
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    g.save();
    g.rotate(a);
    g.lineWidth = r * 0.065;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(0, -r * 0.22);
    g.lineTo(0, -r * 1.02);
    g.stroke();
    g.beginPath();
    g.arc(0, -r * 1.04, r * 0.065, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
  g.restore();
}

function draw_anchor(g, cx, cy, s, col, alpha) {
  g.save();
  g.translate(cx, cy);
  g.scale(s, s);
  g.globalAlpha = alpha;
  g.strokeStyle = col;
  g.fillStyle = col;
  g.lineCap = 'round';
  g.lineJoin = 'round';

  // Argolla superior
  g.lineWidth = 4.5;
  g.beginPath(); g.arc(0, -22, 6, 0, Math.PI * 2); g.stroke();

  // Caña y cepo
  g.lineWidth = 5.5;
  g.beginPath();
  g.moveTo(0, -16); g.lineTo(0, 22);
  g.moveTo(-13, -7); g.lineTo(13, -7);
  g.stroke();

  // Brazos curvos y uñas
  g.beginPath();
  g.arc(0, 7, 17, 0.22, Math.PI - 0.22);
  g.stroke();
  g.beginPath();
  g.moveTo(-18, 9); g.lineTo(-22, 18); g.lineTo(-12, 16); g.closePath();
  g.moveTo(18, 9); g.lineTo(22, 18); g.lineTo(12, 16); g.closePath();
  g.fill();
  g.restore();
}

export default create_themed_style({
  id: 'pirata_galeon',
  cat: 'interior',
  scenario: 'pirata_galeon',
  badge: 'Navío',
  icon: '⚓',
  name: 'Cubierta del Galeón',
  subtitle: 'Timón, olas y anclas de altamar',
  thumb: 'linear-gradient(145deg,#e0242d 0%,#0078d4 36%,#149f46 68%,#f5c400 100%)',
  colors: {
    [CardColor.RED]: '#e0242d',
    [CardColor.BLUE]: '#0078d4',
    [CardColor.GREEN]: '#149f46',
    [CardColor.YELLOW]: '#f5c400',
    [CardColor.WILD]: '#0a1f36',
  },
  colorNames: ['Rojo', 'Azul', 'Verde', 'Amarillo'],
  highlight: { mode: 'archive_seal', color: '#38bdf8', accent: '#ffffff', lift: 0.2, pulseSpeed: 4.0 },
  outerBg: '#ffffff',
  backOuterBg: '#08182a',
  backBg: '#0a1f36',
  rimStroke: '#cbd5e1',
  backRimStroke: '#e2e8f0',
  darkOval: true,
  ovalFill: 'rgba(10,31,54,0.9)',
  ovalStroke: '#ffffff',
  ovalStrokeWidth: 11,
  wildCenterTint: 'rgba(10,31,54,0.48)',
  wildOvalStroke: '#ffffff',
  textStroke: '#050c16',
  cornerStroke: '#050c16',
  backOvalFill: '#0e3558',
  backOvalStroke: '#ffffff',
  backOvalWidth: 12,
  backUnoFill: '#ffffff',
  backUnoStroke: '#050c16',

  draw_bg(g, { wild, W, H, isBack }) {
    const dark = isBack || wild;
    const ink = dark ? '#7dd3fc' : '#ffffff';

    g.save();
    // Sin recubrimiento grisáceo: brillo cenital limpio muy sutil en caras de color
    if (dark) {
      const bg = g.createRadialGradient(W / 2, H / 2, 24, W / 2, H / 2, 430);
      bg.addColorStop(0, '#12365c');
      bg.addColorStop(1, '#071628');
      g.fillStyle = bg;
      g.fillRect(0, 0, W, H);
    }

    // Cabos / jarcias de vela en las esquinas superiores
    g.strokeStyle = ink;
    g.globalAlpha = dark ? 0.16 : 0.18;
    g.lineWidth = 2.5;
    for (let i = 0; i < 4; i++) {
      g.beginPath(); g.moveTo(0, 120 + i * 38); g.lineTo(190 + i * 26, 0); g.stroke();
      g.beginPath(); g.moveTo(W, 120 + i * 38); g.lineTo(W - 190 - i * 26, 0); g.stroke();
    }

    // Timón de galeón característico en el fondo
    draw_ship_wheel(g, W / 2, H / 2, 232, ink, dark ? 0.24 : 0.22);

    // Olas estilizadas en la parte inferior
    g.globalAlpha = dark ? 0.2 : 0.24;
    g.strokeStyle = ink;
    g.lineWidth = 5;
    g.lineCap = 'round';
    for (const [oy, amp, freq] of [[H - 118, 12, 0.028], [H - 84, 15, 0.024], [H - 52, 10, 0.032]]) {
      g.beginPath();
      for (let x = 24; x <= W - 24; x += 12) {
        const y = oy + Math.sin(x * freq + oy) * amp;
        if (x === 24) g.moveTo(x, y); else g.lineTo(x, y);
      }
      g.stroke();
    }

    // Doble marco marinero limpio
    g.globalAlpha = dark ? 0.72 : 0.42;
    g.strokeStyle = ink;
    g.lineWidth = 6;
    rounded_rect(g, 32, 32, W - 64, H - 64, 24);
    g.stroke();
    g.globalAlpha = dark ? 0.42 : 0.24;
    g.lineWidth = 2.5;
    g.setLineDash([14, 10]);
    rounded_rect(g, 46, 46, W - 92, H - 92, 18);
    g.stroke();
    g.setLineDash([]);
    g.restore();
  },

  draw_frame(g, { wild, W, H, isBack }) {
    const col = isBack || wild ? '#bae6fd' : '#ffffff';
    draw_anchor(g, W - 82, 82, 1.0, col, 0.9);
    draw_anchor(g, 82, H - 82, 1.0, col, 0.9);
  },
});

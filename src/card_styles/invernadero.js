// Estilo de cartas: Invernadero Botánico (escenario invernadero).
import { CardColor } from '../card_data.js';
import { create_themed_style, rounded_rect } from './_shared.js';

export default create_themed_style({
  id: 'invernadero',
  cat: 'interior',
  scenario: 'invernadero',
  badge: 'Jardín',
  icon: '🌿',
  name: 'Invernadero Botánico',
  subtitle: 'Hierro forjado, jade y rocío solar',
  thumb: 'linear-gradient(145deg,#dc2626 0%,#0284c7 36%,#16a34a 68%,#f7cb00 100%)',
  colors: {
    [CardColor.RED]: '#dc2626',
    [CardColor.BLUE]: '#0284c7',
    [CardColor.GREEN]: '#16a34a',
    [CardColor.YELLOW]: '#f7cb00',
    [CardColor.WILD]: '#091914',
  },
  colorNames: ['Rojo', 'Azul', 'Verde', 'Amarillo'],
  highlight: { mode: 'fairy_lights', color: '#86efac', accent: '#fde047', lift: 0.2, pulseSpeed: 3.8 },
  outerBg: '#ffffff',
  backBg: '#0c241b',
  rimStroke: '#cbd5e1',
  ovalFill: '#ffffff',
  ovalStroke: '#ffffff',
  ovalStrokeWidth: 8,
  backOvalFill: '#15803d',
  backOvalStroke: '#ffffff',
  backOvalWidth: 12,
  backUnoFill: '#ffffff',
  backUnoStroke: '#052e16',

  draw_bg(g, { W, H, isBack }) {
    g.save();
    // Ventanal victoriano de invernadero de cristal (arcos y travesaños limpios)
    g.strokeStyle = isBack ? 'rgba(134,239,172,0.28)' : 'rgba(255,255,255,0.28)';
    g.lineWidth = 4;
    g.beginPath();
    g.arc(W / 2, 230, 210, Math.PI, 0);
    g.stroke();
    g.beginPath();
    g.moveTo(W / 2 - 210, 230); g.lineTo(W / 2 - 210, H - 36);
    g.moveTo(W / 2 + 210, 230); g.lineTo(W / 2 + 210, H - 36);
    g.moveTo(W / 2, 20); g.lineTo(W / 2, H - 36);
    g.moveTo(46, 230); g.lineTo(W - 46, 230);
    g.moveTo(46, H - 180); g.lineTo(W - 46, H - 180);
    g.stroke();

    // Hojas botánicas estilizadas en los costados inferiores
    const drawLeaf = (x, y, ang, scale) => {
      g.save();
      g.translate(x, y);
      g.rotate(ang);
      g.scale(scale, scale);
      g.fillStyle = isBack ? 'rgba(134,239,172,0.28)' : 'rgba(255,255,255,0.24)';
      g.beginPath();
      g.moveTo(0, 0);
      g.quadraticCurveTo(26, -34, 0, -76);
      g.quadraticCurveTo(-26, -34, 0, 0);
      g.closePath();
      g.fill();
      g.strokeStyle = isBack ? 'rgba(255,255,255,0.26)' : 'rgba(255,255,255,0.42)';
      g.lineWidth = 2;
      g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -64); g.stroke();
      g.restore();
    };
    drawLeaf(76, H - 40, -0.5, 1.0);
    drawLeaf(132, H - 30, -0.18, 0.85);
    drawLeaf(W - 76, H - 40, 0.5, 1.0);
    drawLeaf(W - 132, H - 30, 0.18, 0.85);
    drawLeaf(72, 180, -2.55, 0.72);
    drawLeaf(W - 72, 180, 2.55, 0.72);

    // Marco interior limpio
    g.strokeStyle = isBack ? 'rgba(134,239,172,0.46)' : 'rgba(255,255,255,0.45)';
    g.lineWidth = 4.5;
    rounded_rect(g, 32, 32, W - 64, H - 64, 26);
    g.stroke();
    g.restore();
  },

  draw_frame(g, { W, H }) {
    // Pequeños brotes de dos hojas en las esquinas libres
    g.save();
    for (const [cx, cy] of [[W - 74, 74], [74, H - 74]]) {
      g.fillStyle = '#ffffff';
      g.beginPath(); g.ellipse(cx - 8, cy, 10, 6, -0.55, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(cx + 8, cy, 10, 6, 0.55, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#15803d';
      g.lineWidth = 2.5;
      g.beginPath(); g.moveTo(cx, cy + 14); g.lineTo(cx, cy - 2); g.stroke();
    }
    g.restore();
  },
});

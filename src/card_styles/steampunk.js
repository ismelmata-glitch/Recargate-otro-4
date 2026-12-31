// Estilo de cartas: Taller Steampunk (escenario steampunk).
import { CardColor } from '../card_data.js';
import { create_themed_style, rounded_rect } from './_shared.js';

function draw_gear(g, cx, cy, outerR, teeth, col, alpha, rot = 0) {
  const innerR = outerR * 0.78;
  const step = (Math.PI * 2) / teeth;

  g.save();
  g.translate(cx, cy);
  g.rotate(rot);
  g.globalAlpha = alpha;
  g.fillStyle = col;
  g.strokeStyle = col;

  g.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.22;
    const a2 = a0 + step * 0.3;
    const a3 = a0 + step * 0.7;
    const a4 = a0 + step * 0.78;
    if (i === 0) g.moveTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
    else g.lineTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
    g.lineTo(Math.cos(a1) * innerR, Math.sin(a1) * innerR);
    g.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
    g.lineTo(Math.cos(a3) * outerR, Math.sin(a3) * outerR);
    g.lineTo(Math.cos(a4) * innerR, Math.sin(a4) * innerR);
  }
  g.closePath();
  // Hueco central del engranaje
  g.moveTo(outerR * 0.44, 0);
  g.arc(0, 0, outerR * 0.44, 0, Math.PI * 2, true);
  g.fill('evenodd');

  // Radios del engranaje
  g.lineWidth = Math.max(4, outerR * 0.1);
  for (let s = 0; s < 4; s++) {
    const a = (s * Math.PI) / 2;
    g.beginPath();
    g.moveTo(Math.cos(a) * outerR * 0.18, Math.sin(a) * outerR * 0.18);
    g.lineTo(Math.cos(a) * outerR * 0.52, Math.sin(a) * outerR * 0.52);
    g.stroke();
  }
  g.beginPath(); g.arc(0, 0, outerR * 0.2, 0, Math.PI * 2); g.fill();
  g.restore();
}

function draw_rivet_plate(g, x, y, col, alpha) {
  g.save();
  g.translate(x, y);
  g.globalAlpha = alpha;
  g.fillStyle = col;
  g.strokeStyle = col;
  g.beginPath();
  g.arc(0, 0, 12, 0, Math.PI * 2);
  g.fill();
  g.lineWidth = 3;
  g.strokeStyle = 'rgba(0,0,0,0.45)';
  g.beginPath();
  g.moveTo(-6, -4); g.lineTo(6, 4);
  g.stroke();
  g.restore();
}

export default create_themed_style({
  id: 'steampunk',
  cat: 'interior',
  scenario: 'steampunk',
  badge: 'Forja',
  icon: '⚙️',
  name: 'Taller Steampunk',
  subtitle: 'Engranajes entrelazados y remaches',
  thumb: 'linear-gradient(145deg,#dc2626 0%,#0277d6 36%,#149f46 68%,#f5c400 100%)',
  colors: {
    [CardColor.RED]: '#dc2626',
    [CardColor.BLUE]: '#0277d6',
    [CardColor.GREEN]: '#149f46',
    [CardColor.YELLOW]: '#f5c400',
    [CardColor.WILD]: '#171310',
  },
  colorNames: ['Rojo', 'Azul', 'Verde', 'Amarillo'],
  highlight: { mode: 'steel_sparks', color: '#f59e0b', accent: '#ffffff', lift: 0.2, pulseSpeed: 4.0 },
  outerBg: '#ffffff',
  backOuterBg: '#1c1510',
  backBg: '#171310',
  rimStroke: '#cbd5e1',
  backRimStroke: '#e2e8f0',
  darkOval: true,
  ovalFill: 'rgba(20,16,13,0.9)',
  ovalStroke: '#ffffff',
  ovalStrokeWidth: 11,
  wildCenterTint: 'rgba(20,16,13,0.48)',
  wildOvalStroke: '#ffffff',
  textStroke: '#070504',
  cornerStroke: '#070504',
  backOvalFill: '#3b2416',
  backOvalStroke: '#f1f5f9',
  backOvalWidth: 12,
  backUnoFill: '#ffffff',
  backUnoStroke: '#070504',

  draw_bg(g, { wild, W, H, isBack }) {
    const dark = isBack || wild;
    const gearCol = dark ? '#e5c07b' : '#ffffff';

    g.save();
    // Sin recubrimiento amarillento en las caras de color
    if (dark) {
      const bg = g.createRadialGradient(W / 2, H / 2, 24, W / 2, H / 2, 430);
      bg.addColorStop(0, '#3a2618');
      bg.addColorStop(1, '#120d0a');
      g.fillStyle = bg;
      g.fillRect(0, 0, W, H);
    }

    // Arcos de compás mecánico / planos de taller en blanco limpio
    g.strokeStyle = gearCol;
    g.globalAlpha = dark ? 0.16 : 0.16;
    g.lineWidth = 2.5;
    g.setLineDash([12, 10]);
    g.beginPath(); g.arc(W * 0.2, H * 0.22, 190, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.arc(W * 0.82, H * 0.78, 175, 0, Math.PI * 2); g.stroke();
    g.setLineDash([]);

    // Engranajes dentados entrelazados característicos
    draw_gear(g, 130, 176, 108, 12, gearCol, dark ? 0.24 : 0.22, 0.15);
    draw_gear(g, 268, 108, 66, 8, gearCol, dark ? 0.2 : 0.19, 0.42);
    draw_gear(g, W - 122, H - 178, 118, 14, gearCol, dark ? 0.24 : 0.22, 0.08);
    draw_gear(g, W - 266, H - 108, 68, 9, gearCol, dark ? 0.2 : 0.19, 0.35);
    draw_gear(g, 92, H - 126, 62, 8, gearCol, dark ? 0.18 : 0.17, 0.2);
    draw_gear(g, W - 92, 148, 56, 8, gearCol, dark ? 0.18 : 0.17, 0.5);

    // Doble marco mecánico con esquinas remachadas
    g.globalAlpha = dark ? 0.68 : 0.4;
    g.strokeStyle = gearCol;
    g.lineWidth = 6.5;
    rounded_rect(g, 32, 32, W - 64, H - 64, 20);
    g.stroke();
    g.globalAlpha = dark ? 0.35 : 0.22;
    g.lineWidth = 2.5;
    rounded_rect(g, 48, 48, W - 96, H - 96, 14);
    g.stroke();
    g.restore();
  },

  draw_frame(g, { wild, W, H, isBack }) {
    const col = isBack || wild ? '#f1f5f9' : '#ffffff';
    draw_rivet_plate(g, 66, 66, col, 0.72);
    draw_rivet_plate(g, W - 66, 66, col, 0.9);
    draw_rivet_plate(g, 66, H - 66, col, 0.9);
    draw_rivet_plate(g, W - 66, H - 66, col, 0.72);
  },
});

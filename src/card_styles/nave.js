// Estilo de cartas: Nave Espacial (escenario nave).
// Cabina espacial de titanio con visor HUD oscuro y paleta plasma (Láser, Cian, Radar, Plasma).
import { CardColor } from '../card_data.js';
import { create_themed_style, rounded_rect } from './_shared.js';

export default create_themed_style({
  id: 'nave',
  cat: 'interior',
  scenario: 'nave',
  badge: 'Nave',
  icon: '🚀',
  name: 'Nave Espacial',
  subtitle: 'Visor HUD espacial (Láser, Cian, Radar, Plasma)',
  thumb: 'linear-gradient(145deg,#ff2e54 0%,#00e5ff 38%,#10e89b 70%,#a855f7 100%)',
  colors: {
    [CardColor.RED]: '#ff2e54',
    [CardColor.BLUE]: '#00e5ff',
    [CardColor.GREEN]: '#10e89b',
    [CardColor.YELLOW]: '#a855f7',
    [CardColor.WILD]: '#09152a',
  },
  colorNames: ['Láser', 'Cian', 'Radar', 'Plasma'],
  highlight: { mode: 'hud_lock', color: '#00e5ff', accent: '#a5f3fc', lift: 0.2, pulseSpeed: 4.8 },
  outerBg: '#e2e8f0',
  backBg: '#0b1930',
  rimStroke: '#38bdf8',
  darkOval: true,
  ovalFill: 'rgba(10,24,48,0.76)',
  ovalStroke: (hex) => hex,
  ovalStrokeWidth: 14,
  wildCenterTint: 'rgba(10,24,48,0.44)',
  wildOvalStroke: '#e0f2fe',
  textStroke: '#050c1a',
  cornerStroke: '#050c1a',
  backOvalFill: '#0e7490',
  backOvalStroke: '#67e8f9',
  backOvalWidth: 12,
  backUnoFill: '#ecfeff',
  backUnoStroke: '#081426',
  discardCardFill: '#162b4d',
  discardCardStroke: '#e0f2fe',
  discardArrowColor: '#67e8f9',
  discardOvalStroke: '#e0f2fe',

  draw_bg(g, { hex, wild, W, H, isBack }) {
    const gr = g.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, 360);
    gr.addColorStop(0, isBack || wild ? '#102446' : 'rgba(186,230,253,0.12)');
    gr.addColorStop(1, isBack || wild ? '#091429' : 'rgba(9,18,36,0.18)');
    g.fillStyle = gr;
    g.fillRect(0, 0, W, H);

    g.save();
    g.strokeStyle = isBack || wild ? '#38bdf8' : hex;
    g.lineWidth = 10;
    rounded_rect(g, 34, 34, W - 68, H - 68, 28);
    g.stroke();

    // Ticks de telemetría laterales bien marcados
    g.strokeStyle = isBack || wild ? 'rgba(103,232,249,0.7)' : 'rgba(255,255,255,0.65)';
    g.lineWidth = 5;
    for (let y = 210; y <= H - 210; y += 54) {
      g.beginPath();
      g.moveTo(34, y); g.lineTo(60, y);
      g.moveTo(W - 34, y); g.lineTo(W - 60, y);
      g.stroke();
    }
    g.restore();
  },

  draw_back_art(g, { W, H }) {
    g.save();
    g.translate(W / 2, H / 2);
    g.strokeStyle = 'rgba(103,232,249,0.42)';
    g.lineWidth = 6;
    g.beginPath(); g.arc(0, 0, 212, 0, Math.PI * 2); g.stroke();
    g.beginPath();
    g.moveTo(-235, 0); g.lineTo(-175, 0);
    g.moveTo(175, 0); g.lineTo(235, 0);
    g.stroke();
    g.restore();
  },

  draw_frame(g, { W, H }) {
    // Remaches metálicos y miras HUD visibles en esquinas libres
    g.save();
    g.fillStyle = '#e2e8f0';
    for (const [rx, ry] of [[48, 48], [W - 48, 48], [48, H - 48], [W - 48, H - 48]]) {
      g.beginPath(); g.arc(rx, ry, 5.5, 0, Math.PI * 2); g.fill();
    }
    g.strokeStyle = 'rgba(103,232,249,0.8)';
    g.lineWidth = 4;
    for (const [cx, cy] of [[W - 74, 74], [74, H - 74]]) {
      g.beginPath();
      g.arc(cx, cy, 16, 0, Math.PI * 2);
      g.moveTo(cx - 24, cy); g.lineTo(cx - 10, cy);
      g.moveTo(cx + 10, cy); g.lineTo(cx + 24, cy);
      g.moveTo(cx, cy - 24); g.lineTo(cx, cy - 10);
      g.moveTo(cx, cy + 10); g.lineTo(cx, cy + 24);
      g.stroke();
    }
    g.restore();
  },
});

// Estilo de cartas: Reino Volcánico (escenario volcán).
// Obsidiana oscura con grietas de magma nítidas y brasas ardientes.
import { CardColor } from '../card_data.js';
import { create_themed_style, rounded_rect } from './_shared.js';

export default create_themed_style({
  id: 'volcan',
  cat: 'planet',
  scenario: 'volcan',
  badge: 'Planeta',
  icon: '🌋',
  name: 'Reino Volcánico',
  subtitle: 'Magma y obsidiana en colores vivos',
  thumb: 'linear-gradient(145deg,#ef2323 0%,#0088d6 36%,#1eb54b 68%,#ffd000 100%)',
  colors: {
    [CardColor.RED]: '#ef2323',
    [CardColor.BLUE]: '#0088d6',
    [CardColor.GREEN]: '#1eb54b',
    [CardColor.YELLOW]: '#ffd000',
    [CardColor.WILD]: '#180d0a',
  },
  colorNames: ['Rojo', 'Azul', 'Verde', 'Amarillo'],
  highlight: { mode: 'ember_blaze', color: '#fb923c', accent: '#fde047', lift: 0.2, pulseSpeed: 4.8 },
  outerBg: '#1c0e0b',
  backBg: '#160906',
  rimStroke: '#f97316',
  darkOval: true,
  ovalFill: 'rgba(18,9,7,0.82)',
  ovalStroke: (hex) => hex,
  ovalStrokeWidth: 14,
  wildCenterTint: 'rgba(18,9,7,0.48)',
  wildOvalStroke: '#ffffff',
  textStroke: '#0d0604',
  cornerStroke: '#0d0604',
  backOvalFill: '#b91c1c',
  backOvalStroke: '#fb923c',
  backOvalWidth: 14,
  backUnoFill: '#ffffff',
  backUnoStroke: '#1a0a06',

  draw_bg(g, { hex, wild, W, H, isBack }) {
    if (isBack || wild) {
      const gr = g.createRadialGradient(W / 2, H * 0.72, 24, W / 2, H / 2, 420);
      gr.addColorStop(0, '#7c2d12');
      gr.addColorStop(0.55, '#2b0e08');
      gr.addColorStop(1, '#140705');
      g.fillStyle = gr;
      g.fillRect(0, 0, W, H);
    }

    g.save();
    // Silueta de volcán en erupción con cráter de magma en la base
    g.fillStyle = isBack || wild ? 'rgba(10,4,3,0.72)' : 'rgba(20,8,5,0.22)';
    g.beginPath();
    g.moveTo(0, H);
    g.lineTo(W * 0.16, H * 0.78);
    g.lineTo(W * 0.36, H * 0.68);
    g.lineTo(W * 0.44, H * 0.72);
    g.lineTo(W * 0.56, H * 0.72);
    g.lineTo(W * 0.64, H * 0.68);
    g.lineTo(W * 0.84, H * 0.78);
    g.lineTo(W, H);
    g.closePath();
    g.fill();

    // Ríos de lava bajando por la ladera
    g.strokeStyle = isBack || wild ? '#fb923c' : 'rgba(255,255,255,0.48)';
    g.lineWidth = 6;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(W * 0.48, H * 0.72); g.quadraticCurveTo(W * 0.41, H * 0.83, W * 0.35, H * 0.94);
    g.moveTo(W * 0.53, H * 0.72); g.quadraticCurveTo(W * 0.6, H * 0.84, W * 0.67, H * 0.95);
    g.stroke();

    // Grietas volcánicas de obsidiana en los costados
    g.strokeStyle = isBack || wild ? '#f97316' : 'rgba(20,8,5,0.34)';
    g.lineWidth = 6.5;
    g.beginPath();
    g.moveTo(24, 150); g.lineTo(86, 206); g.lineTo(54, 286); g.lineTo(118, 344);
    g.moveTo(W - 24, 180); g.lineTo(W - 92, 240); g.lineTo(W - 58, 316);
    g.stroke();

    // Marco interior volcánico limpio
    g.strokeStyle = isBack || wild ? '#f97316' : 'rgba(255,255,255,0.46)';
    g.lineWidth = 7;
    rounded_rect(g, 32, 32, W - 64, H - 64, 28);
    g.stroke();

    // Brasas flotando hacia arriba
    g.fillStyle = isBack || wild ? '#fde047' : 'rgba(255,255,255,0.68)';
    for (const [x, y, r] of [[92, 134, 5], [148, 222, 4], [412, 168, 6], [382, 560, 6], [108, 594, 5], [254, 118, 4.5]]) {
      g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    }
    g.restore();
  },

  draw_back_art(g, { W, H }) {
    // Volcán icónico con columna de magma detrás del óvalo
    g.save();
    const rg = g.createRadialGradient(W / 2, H * 0.65, 20, W / 2, H / 2, 260);
    rg.addColorStop(0, 'rgba(251,146,60,0.62)');
    rg.addColorStop(1, 'rgba(251,146,60,0)');
    g.fillStyle = rg;
    g.fillRect(0, 0, W, H);
    g.restore();
  },

  draw_frame(g, { W, H }) {
    // Llamas dobles estilizadas en las esquinas libres
    g.save();
    for (const [cx, cy] of [[W - 74, 78], [74, H - 72]]) {
      g.fillStyle = '#f97316';
      g.beginPath();
      g.moveTo(cx, cy - 26);
      g.quadraticCurveTo(cx + 22, cy + 4, cx, cy + 18);
      g.quadraticCurveTo(cx - 22, cy + 4, cx, cy - 26);
      g.fill();
      g.fillStyle = '#fef08a';
      g.beginPath();
      g.moveTo(cx, cy - 12);
      g.quadraticCurveTo(cx + 11, cy + 6, cx, cy + 13);
      g.quadraticCurveTo(cx - 11, cy + 6, cx, cy - 12);
      g.fill();
    }
    g.restore();
  },
});

// Estilo de cartas: Cafetería Europea (escenario cafetería).
// Mármol Carrara frío, azul bistró parisino y pastelería (Cereza, Azul, Pistacho, Ciruela).
import { CardColor } from '../card_data.js';
import { create_themed_style } from './_shared.js';

export default create_themed_style({
  id: 'cafeteria',
  cat: 'interior',
  scenario: 'cafeteria',
  badge: 'Café',
  icon: '🥐',
  name: 'Cafetería Europea',
  subtitle: 'Mármol Carrara (Cereza, Azul, Pistacho, Ciruela)',
  thumb: 'linear-gradient(145deg,#e11d48 0%,#2563eb 38%,#22c55e 70%,#a21caf 100%)',
  colors: {
    [CardColor.RED]: '#e11d48',
    [CardColor.BLUE]: '#2563eb',
    [CardColor.GREEN]: '#22c55e',
    [CardColor.YELLOW]: '#a21caf',
    [CardColor.WILD]: '#172554',
  },
  colorNames: ['Cereza', 'Azul', 'Pistacho', 'Ciruela'],
  highlight: { mode: 'bistro_frame', color: '#2563eb', accent: '#fde047', lift: 0.20, pulseSpeed: 3.7 },
  outerBg: '#ffffff',
  backBg: '#172554',
  rimStroke: '#3b82f6',
  ovalFill: '#ffffff',
  ovalStroke: '#93c5fd',
  ovalStrokeWidth: 8,
  backOvalFill: '#e11d48',
  backOvalStroke: '#ffffff',
  backOvalWidth: 12,
  backUnoFill: '#ffffff',
  backUnoStroke: '#172554',
  discardCardFill: '#ffffff',
  discardCardStroke: '#172554',
  discardOvalStroke: '#dbeafe',

  draw_bg(g, { W, H, isBack }) {
    // Vetas de mármol Carrara y toldo rayado azul/blanco parisino
    g.save();
    g.strokeStyle = isBack ? 'rgba(191,219,254,0.14)' : 'rgba(255,255,255,0.22)';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(0, H * 0.28);
    g.bezierCurveTo(W * 0.3, H * 0.2, W * 0.65, H * 0.38, W, H * 0.3);
    g.moveTo(0, H * 0.72);
    g.bezierCurveTo(W * 0.4, H * 0.64, W * 0.7, H * 0.82, W, H * 0.74);
    g.stroke();

    // Toldo superior bistró
    for (let i = 0; i < 8; i++) {
      g.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.28)' : 'rgba(15,23,42,0.10)';
      g.fillRect(i * (W / 8), 0, W / 8, 56);
    }
    g.restore();
  },

  draw_back_art(g, { W, H }) {
    // Aro plateado y volutas de vapor
    g.save();
    g.strokeStyle = 'rgba(191,219,254,0.34)';
    g.lineWidth = 8;
    g.beginPath();
    g.arc(W / 2, H / 2, 206, 0, Math.PI * 2);
    g.stroke();
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(W / 2 - 40, 128);
    g.quadraticCurveTo(W / 2 - 62, 96, W / 2 - 34, 66);
    g.moveTo(W / 2 + 34, 128);
    g.quadraticCurveTo(W / 2 + 12, 96, W / 2 + 40, 66);
    g.stroke();
    g.restore();
  },
});

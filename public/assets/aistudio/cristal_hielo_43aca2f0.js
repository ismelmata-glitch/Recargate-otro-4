// Estilo de cartas: Palacio de Escarcha (sincronizado con scenarios/cristal_hielo.js)
function rr(g, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  g.beginPath();
  g.moveTo(x + rad, y);
  g.arcTo(x + w, y, x + w, y + h, rad);
  g.arcTo(x + w, y + h, x, y + h, rad);
  g.arcTo(x, y + h, x, y, rad);
  g.arcTo(x, y, x + w, y, rad);
  g.closePath();
}

export default {
  id: 'cristal_hielo',
  name: 'Palacio de Escarcha',
  subtitle: 'Cuarzo glacial y aurora boreal',
  cat: 'fantasia',
  badge: 'Cámara',
  icon: '❄️',
  thumb: 'linear-gradient(180deg,#04101d 0%,#0284c7 52%,#6ee7b7 100%)',
  palette: {"bg": "#04101d", "surface": "#0c2842", "primary": "#0284c7", "secondary": "#6ee7b7", "accent": "#e0f2fe", "text": "#f0f9ff"},
  back: {
    bg1: '#0284c7', bg2: '#04101d', grad: 'radial',
    accent: '#e0f2fe', pattern: 'hexagonos',
    frameStyle: 'double', frameWidth: 7,
    doubleBorder: true, cornerOrnament: 'estrella',
    emblem: 'cristal', cornerRadius: 16,
  },
  front: {
    bg: '#f0f9ff', border: '#0284c7',
    suitBlack: '#0c4a6e', suitRed: '#0d9488',
    font: 'sans', centerStyle: 'medalla',
  },
  drawBack(g, w, h) {
    g.save();
    rr(g, 0, 0, w, h, 16);
    g.clip();
    const gr = g.createRadialGradient(w / 2, h / 2, 12, w / 2, h / 2, h * 0.65);
    gr.addColorStop(0, '#0284c7');
    gr.addColorStop(1, '#04101d');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);

    g.strokeStyle = '#e0f2fe';
    g.fillStyle = '#e0f2fe';
    g.globalAlpha = 0.2;
    g.lineWidth = 1.5;
    for (let y = 0; y < h + 30; y += 28) {
      for (let x = 0; x < w + 30; x += 32) {
        const ox = (Math.round(y / 28) % 2) * 16;
        g.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = (k * Math.PI) / 3;
          const px = x + ox + Math.cos(a) * 11, py = y + Math.sin(a) * 11;
          if (k === 0) g.moveTo(px, py); else g.lineTo(px, py);
        }
        g.closePath(); g.stroke();
      }
    }
    g.globalAlpha = 1;

    g.shadowColor = '#e0f2fe'; g.shadowBlur = 14;
    g.strokeStyle = '#e0f2fe';
    g.lineWidth = 7;
    rr(g, 14, 14, w - 28, h - 28, 10);
    g.stroke();
    g.shadowBlur = 0;
    g.lineWidth = 2;
    rr(g, 24, 24, w - 48, h - 48, 6);
    g.stroke();
    g.fillStyle = '#e0f2fe';
    for (const [cx, cy] of [[34, 34], [w - 34, 34], [34, h - 34], [w - 34, h - 34]]) {
      g.font = '16px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('✦', cx, cy);
    }
    g.strokeStyle = '#e0f2fe';
    g.fillStyle = '#e0f2fe';
    g.beginPath(); g.moveTo(w / 2, h / 2 - 52); g.lineTo(w / 2 + 32, h / 2);
    g.lineTo(w / 2, h / 2 + 52); g.lineTo(w / 2 - 32, h / 2); g.closePath(); g.fill();
    const fg = g.createLinearGradient(0, 0, w, h);
    fg.addColorStop(0, 'rgba(255,255,255,0)');
    fg.addColorStop(0.45, 'rgba(255,255,255,0.16)');
    fg.addColorStop(0.55, 'rgba(34,211,238,0.14)');
    fg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = fg; g.fillRect(0, 0, w, h);
    g.restore();
  },
  drawFront(g, w, h, card = { rank: 'A', suit: '♠' }) {
    const rank = card.rank === 'Joker' ? 'J' : String(card.rank);
    const suit = card.rank === 'Joker' ? '★' : String(card.suit);
    const isRed = suit === '♥' || suit === '♦';
    const col = isRed ? '#0d9488' : '#0c4a6e';
    const ff = "Inter, system-ui, sans-serif";

    g.save();
    rr(g, 0, 0, w, h, 16);
    g.clip();
    g.fillStyle = '#f0f9ff';
    g.fillRect(0, 0, w, h);

    g.shadowColor = '#0284c7'; g.shadowBlur = 12;
    g.strokeStyle = '#0284c7';
    g.lineWidth = 6;
    rr(g, 6, 6, w - 12, h - 12, 12);
    g.stroke();
    g.shadowBlur = 0;
    g.strokeStyle = '#0284c7'; g.globalAlpha = 0.25; g.lineWidth = 3;
    g.beginPath(); g.arc(w / 2, h / 2, 68, 0, Math.PI * 2); g.stroke();
    g.globalAlpha = 1;

    g.fillStyle = col;
    g.textAlign = 'center';
    g.textBaseline = 'top';
    g.font = `700 32px ${ff}`;
    g.fillText(rank, 28, 18);
    g.font = '26px sans-serif';
    g.fillText(suit, 28, 52);

    g.save();
    g.translate(w, h);
    g.rotate(Math.PI);
    g.font = `700 32px ${ff}`;
    g.fillText(rank, 28, 18);
    g.font = '26px sans-serif';
    g.fillText(suit, 28, 52);
    g.restore();

    g.textBaseline = 'middle';
    g.font = '86px sans-serif';
    g.fillText(suit, w / 2, h / 2 - 4);
    if (card.rank === 'Joker') {
      g.font = `700 22px ${ff}`;
      g.fillText('JOKER', w / 2, h / 2 + 56);
    }
    const fg = g.createLinearGradient(0, 0, w, h);
    fg.addColorStop(0, 'rgba(255,255,255,0)');
    fg.addColorStop(0.5, 'rgba(255,255,255,0.2)');
    fg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = fg; g.fillRect(0, 0, w, h);
    g.restore();
  },
};

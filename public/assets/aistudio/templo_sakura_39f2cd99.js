// Estilo de cartas: Templo Sakura (sincronizado con scenarios/templo_sakura.js)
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
  id: 'templo_sakura',
  name: 'Templo Sakura',
  subtitle: 'Torii carmesí y pétalos flotantes',
  cat: 'exterior',
  badge: 'Santuario',
  icon: '🌸',
  thumb: 'linear-gradient(180deg,#1a0d1f 0%,#9f1239 52%,#fda4af 100%)',
  palette: {"bg": "#1a0d1f", "surface": "#3b1630", "primary": "#9f1239", "secondary": "#fda4af", "accent": "#fbbf24", "text": "#fff1f2"},
  back: {
    bg1: '#9f1239', bg2: '#1a0d1f', grad: 'radial',
    accent: '#fda4af', pattern: 'ondas',
    frameStyle: 'ornate', frameWidth: 8,
    doubleBorder: true, cornerOrnament: 'flor',
    emblem: 'luna', cornerRadius: 16,
  },
  front: {
    bg: '#fff5f7', border: '#be123c',
    suitBlack: '#1e1033', suitRed: '#be123c',
    font: 'serif', centerStyle: 'medalla',
  },
  drawBack(g, w, h) {
    g.save();
    rr(g, 0, 0, w, h, 16);
    g.clip();
    const gr = g.createRadialGradient(w / 2, h / 2, 12, w / 2, h / 2, h * 0.65);
    gr.addColorStop(0, '#9f1239');
    gr.addColorStop(1, '#1a0d1f');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);

    g.strokeStyle = '#fda4af';
    g.fillStyle = '#fda4af';
    g.globalAlpha = 0.2;
    g.lineWidth = 1.5;
    for (let y = 20; y < h; y += 24) {
      g.beginPath();
      for (let x = 0; x <= w; x += 12) {
        const yy = y + Math.sin(x * 0.08 + y * 0.05) * 6;
        if (x === 0) g.moveTo(x, yy); else g.lineTo(x, yy);
      }
      g.stroke();
    }
    g.globalAlpha = 1;


    g.strokeStyle = '#fda4af';
    g.lineWidth = 8;
    rr(g, 14, 14, w - 28, h - 28, 10);
    g.stroke();

    g.lineWidth = 2;
    rr(g, 24, 24, w - 48, h - 48, 6);
    g.stroke();
    g.fillStyle = '#fda4af';
    for (const [cx, cy] of [[34, 34], [w - 34, 34], [34, h - 34], [w - 34, h - 34]]) {
      g.font = '15px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('✿', cx, cy);
    }
    g.strokeStyle = '#fda4af';
    g.fillStyle = '#fda4af';
    g.beginPath(); g.arc(w / 2, h / 2, 36, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#9f1239'; g.beginPath(); g.arc(w / 2 + 14, h / 2 - 8, 30, 0, Math.PI * 2); g.fill();
    const fg = g.createLinearGradient(0, 0, w, h);
    fg.addColorStop(0, 'rgba(255,255,255,0)');
    fg.addColorStop(0.45, 'rgba(255,255,255,0.16)');
    fg.addColorStop(0.55, 'rgba(34,211,238,0.14)');
    fg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = fg; g.fillRect(0, 0, w, h);
    const vg = g.createRadialGradient(w / 2, h / 2, w * 0.25, w / 2, h / 2, h * 0.7);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.5)');
    g.fillStyle = vg; g.fillRect(0, 0, w, h);
    g.restore();
  },
  drawFront(g, w, h, card = { rank: 'A', suit: '♠' }) {
    const rank = card.rank === 'Joker' ? 'J' : String(card.rank);
    const suit = card.rank === 'Joker' ? '★' : String(card.suit);
    const isRed = suit === '♥' || suit === '♦';
    const col = isRed ? '#be123c' : '#1e1033';
    const ff = "Georgia, serif";

    g.save();
    rr(g, 0, 0, w, h, 16);
    g.clip();
    g.fillStyle = '#fff5f7';
    g.fillRect(0, 0, w, h);


    g.strokeStyle = '#be123c';
    g.lineWidth = 6;
    rr(g, 6, 6, w - 12, h - 12, 12);
    g.stroke();

    g.strokeStyle = '#be123c'; g.globalAlpha = 0.25; g.lineWidth = 3;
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

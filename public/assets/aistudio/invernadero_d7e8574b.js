// Estilo de cartas: Invernadero Botánico (sincronizado con scenarios/invernadero.js)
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
  id: 'invernadero',
  name: 'Invernadero Botánico',
  subtitle: 'Hierro forjado, jade y rocío solar',
  cat: 'interior',
  badge: 'Jardín',
  icon: '🌿',
  thumb: 'linear-gradient(180deg,#091914 0%,#0f766e 52%,#fde047 100%)',
  palette: {"bg": "#091914", "surface": "#15332a", "primary": "#0f766e", "secondary": "#86efac", "accent": "#fde047", "text": "#ecfdf5"},
  back: {
    bg1: '#0f766e', bg2: '#091914', grad: 'radial',
    accent: '#fde047', pattern: 'circulos',
    frameStyle: 'ornate', frameWidth: 7,
    doubleBorder: true, cornerOrnament: 'flor',
    emblem: 'cristal', cornerRadius: 16,
  },
  front: {
    bg: '#f6fbf7', border: '#0f766e',
    suitBlack: '#0a211b', suitRed: '#b91c1c',
    font: 'serif', centerStyle: 'medalla',
  },
  drawBack(g, w, h) {
    g.save();
    rr(g, 0, 0, w, h, 16);
    g.clip();
    const gr = g.createRadialGradient(w / 2, h / 2, 12, w / 2, h / 2, h * 0.65);
    gr.addColorStop(0, '#0f766e');
    gr.addColorStop(1, '#091914');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);

    g.strokeStyle = '#fde047';
    g.fillStyle = '#fde047';
    g.globalAlpha = 0.2;
    g.lineWidth = 1.5;
    for (let r = 24; r < h * 0.7; r += 22) {
      g.beginPath(); g.arc(w / 2, h / 2, r, 0, Math.PI * 2); g.stroke();
    }
    g.globalAlpha = 1;


    g.strokeStyle = '#fde047';
    g.lineWidth = 7;
    rr(g, 14, 14, w - 28, h - 28, 10);
    g.stroke();

    g.lineWidth = 2;
    rr(g, 24, 24, w - 48, h - 48, 6);
    g.stroke();
    g.fillStyle = '#fde047';
    for (const [cx, cy] of [[34, 34], [w - 34, 34], [34, h - 34], [w - 34, h - 34]]) {
      g.font = '15px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('✿', cx, cy);
    }
    g.strokeStyle = '#fde047';
    g.fillStyle = '#fde047';
    g.beginPath(); g.moveTo(w / 2, h / 2 - 52); g.lineTo(w / 2 + 32, h / 2);
    g.lineTo(w / 2, h / 2 + 52); g.lineTo(w / 2 - 32, h / 2); g.closePath(); g.fill();
    const vg = g.createRadialGradient(w / 2, h / 2, w * 0.25, w / 2, h / 2, h * 0.7);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.5)');
    g.fillStyle = vg; g.fillRect(0, 0, w, h);
    g.restore();
  },
  drawFront(g, w, h, card = { rank: 'A', suit: '♠' }) {
    const rank = card.rank === 'Joker' ? 'J' : String(card.rank);
    const suit = card.rank === 'Joker' ? '★' : String(card.suit);
    const isRed = suit === '♥' || suit === '♦';
    const col = isRed ? '#b91c1c' : '#0a211b';
    const ff = "Georgia, serif";

    g.save();
    rr(g, 0, 0, w, h, 16);
    g.clip();
    g.fillStyle = '#f6fbf7';
    g.fillRect(0, 0, w, h);


    g.strokeStyle = '#0f766e';
    g.lineWidth = 6;
    rr(g, 6, 6, w - 12, h - 12, 12);
    g.stroke();

    g.strokeStyle = '#0f766e'; g.globalAlpha = 0.25; g.lineWidth = 3;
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

    g.restore();
  },
};

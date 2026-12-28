// Estilo de cartas: Ciber Tokio 2099 (sincronizado con scenarios/ciber_tokio.js)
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
  id: 'ciber_tokio',
  name: 'Ciber Tokio 2099',
  subtitle: 'Lluvia holográfica y neón cian',
  cat: 'scifi',
  badge: 'Ciudad',
  icon: '🏙️',
  thumb: 'linear-gradient(180deg,#030712 0%,#0ea5e9 52%,#f43f5e 100%)',
  palette: {"bg": "#030712", "surface": "#0f172a", "primary": "#0ea5e9", "secondary": "#f43f5e", "accent": "#a3e635", "text": "#ecfeff"},
  back: {
    bg1: '#0ea5e9', bg2: '#030712', grad: 'linear',
    accent: '#a3e635', pattern: 'hexagonos',
    frameStyle: 'neon', frameWidth: 7,
    doubleBorder: true, cornerOrnament: 'chip',
    emblem: 'planeta', cornerRadius: 12,
  },
  front: {
    bg: '#090d16', border: '#22d3ee',
    suitBlack: '#22d3ee', suitRed: '#f43f5e',
    font: 'mono', centerStyle: 'marco',
  },
  drawBack(g, w, h) {
    g.save();
    rr(g, 0, 0, w, h, 12);
    g.clip();
    const gr = g.createLinearGradient(0, 0, w, h);
    gr.addColorStop(0, '#0ea5e9');
    gr.addColorStop(1, '#030712');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);

    g.strokeStyle = '#a3e635';
    g.fillStyle = '#a3e635';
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

    g.shadowColor = '#a3e635'; g.shadowBlur = 14;
    g.strokeStyle = '#a3e635';
    g.lineWidth = 7;
    rr(g, 14, 14, w - 28, h - 28, 6);
    g.stroke();
    g.shadowBlur = 0;
    g.lineWidth = 2;
    rr(g, 24, 24, w - 48, h - 48, 2);
    g.stroke();
    g.fillStyle = '#a3e635';
    for (const [cx, cy] of [[34, 34], [w - 34, 34], [34, h - 34], [w - 34, h - 34]]) {
      g.fillRect(cx - 6, cy - 6, 12, 12);
    }
    g.strokeStyle = '#a3e635';
    g.fillStyle = '#a3e635';
    g.beginPath(); g.arc(w / 2, h / 2, 28, 0, Math.PI * 2); g.fill();
    g.lineWidth = 4; g.beginPath(); g.ellipse(w / 2, h / 2, 52, 16, -0.35, 0, Math.PI * 2); g.stroke();
    g.fillStyle = 'rgba(0,0,0,0.22)';
    for (let y = 0; y < h; y += 4) g.fillRect(0, y, w, 2);
    const vg = g.createRadialGradient(w / 2, h / 2, w * 0.25, w / 2, h / 2, h * 0.7);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.5)');
    g.fillStyle = vg; g.fillRect(0, 0, w, h);
    g.restore();
  },
  drawFront(g, w, h, card = { rank: 'A', suit: '♠' }) {
    const rank = card.rank === 'Joker' ? 'J' : String(card.rank);
    const suit = card.rank === 'Joker' ? '★' : String(card.suit);
    const isRed = suit === '♥' || suit === '♦';
    const col = isRed ? '#f43f5e' : '#22d3ee';
    const ff = "'JetBrains Mono', ui-monospace, monospace";

    g.save();
    rr(g, 0, 0, w, h, 12);
    g.clip();
    g.fillStyle = '#090d16';
    g.fillRect(0, 0, w, h);

    g.shadowColor = '#22d3ee'; g.shadowBlur = 12;
    g.strokeStyle = '#22d3ee';
    g.lineWidth = 6;
    rr(g, 6, 6, w - 12, h - 12, 8);
    g.stroke();
    g.shadowBlur = 0;
    g.strokeStyle = '#22d3ee'; g.globalAlpha = 0.35; g.lineWidth = 2;
    rr(g, 42, 62, w - 84, h - 124, 10); g.stroke();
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
    g.fillStyle = 'rgba(0,0,0,0.12)';
    for (let y = 0; y < h; y += 4) g.fillRect(0, y, w, 1.5);
    g.restore();
  },
};

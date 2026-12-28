// Estilo de cartas: Atardecer Synthwave (sincronizado con scenarios/estudio_synth.js)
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
  id: 'estudio_synth',
  name: 'Atardecer Synthwave',
  subtitle: 'Sol ochentero y autopista magenta',
  cat: 'scifi',
  badge: 'Horizonte',
  icon: '🌅',
  thumb: 'linear-gradient(180deg,#120428 0%,#c026d3 52%,#fb923c 100%)',
  palette: {"bg": "#120428", "surface": "#3b0764", "primary": "#c026d3", "secondary": "#fb923c", "accent": "#22d3ee", "text": "#fdf4ff"},
  back: {
    bg1: '#c026d3', bg2: '#120428', grad: 'linear',
    accent: '#22d3ee', pattern: 'rejilla',
    frameStyle: 'neon', frameWidth: 8,
    doubleBorder: true, cornerOrnament: 'chip',
    emblem: 'planeta', cornerRadius: 14,
  },
  front: {
    bg: '#13072e', border: '#fb923c',
    suitBlack: '#22d3ee', suitRed: '#fb7185',
    font: 'mono', centerStyle: 'marco',
  },
  drawBack(g, w, h) {
    g.save();
    rr(g, 0, 0, w, h, 14);
    g.clip();
    const gr = g.createLinearGradient(0, 0, w, h);
    gr.addColorStop(0, '#c026d3');
    gr.addColorStop(1, '#120428');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);

    g.strokeStyle = '#22d3ee';
    g.fillStyle = '#22d3ee';
    g.globalAlpha = 0.2;
    g.lineWidth = 1.5;
    for (let x = 0; x < w; x += 24) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    for (let y = 0; y < h; y += 24) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    g.globalAlpha = 1;

    g.shadowColor = '#22d3ee'; g.shadowBlur = 14;
    g.strokeStyle = '#22d3ee';
    g.lineWidth = 8;
    rr(g, 14, 14, w - 28, h - 28, 8);
    g.stroke();
    g.shadowBlur = 0;
    g.lineWidth = 2;
    rr(g, 24, 24, w - 48, h - 48, 4);
    g.stroke();
    g.fillStyle = '#22d3ee';
    for (const [cx, cy] of [[34, 34], [w - 34, 34], [34, h - 34], [w - 34, h - 34]]) {
      g.fillRect(cx - 6, cy - 6, 12, 12);
    }
    g.strokeStyle = '#22d3ee';
    g.fillStyle = '#22d3ee';
    g.beginPath(); g.arc(w / 2, h / 2, 28, 0, Math.PI * 2); g.fill();
    g.lineWidth = 4; g.beginPath(); g.ellipse(w / 2, h / 2, 52, 16, -0.35, 0, Math.PI * 2); g.stroke();
    const fg = g.createLinearGradient(0, 0, w, h);
    fg.addColorStop(0, 'rgba(255,255,255,0)');
    fg.addColorStop(0.45, 'rgba(255,255,255,0.16)');
    fg.addColorStop(0.55, 'rgba(34,211,238,0.14)');
    fg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = fg; g.fillRect(0, 0, w, h);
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
    const col = isRed ? '#fb7185' : '#22d3ee';
    const ff = "'JetBrains Mono', ui-monospace, monospace";

    g.save();
    rr(g, 0, 0, w, h, 14);
    g.clip();
    g.fillStyle = '#13072e';
    g.fillRect(0, 0, w, h);

    g.shadowColor = '#fb923c'; g.shadowBlur = 12;
    g.strokeStyle = '#fb923c';
    g.lineWidth = 6;
    rr(g, 6, 6, w - 12, h - 12, 10);
    g.stroke();
    g.shadowBlur = 0;
    g.strokeStyle = '#fb923c'; g.globalAlpha = 0.35; g.lineWidth = 2;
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
    const fg = g.createLinearGradient(0, 0, w, h);
    fg.addColorStop(0, 'rgba(255,255,255,0)');
    fg.addColorStop(0.5, 'rgba(255,255,255,0.2)');
    fg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = fg; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(0,0,0,0.12)';
    for (let y = 0; y < h; y += 4) g.fillRect(0, y, w, 1.5);
    g.restore();
  },
};

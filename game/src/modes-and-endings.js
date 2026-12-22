// modes-and-endings.js — the three ways to play Meridian Vault (round 3) and
// the three graded endings. Pure logic (no DOM) so tools/selftest.mjs can
// prove the grading; the start-overlay drawing lives here too because the
// overlay IS the mode picker.

export const MODES = {
  story: {
    id: 'story', name: 'STORY', badge: 'STORY MODE',
    blurb: 'No countdown. Take your time, read every clue.',
    detail: 'Hints allowed · graded on hints used',
  },
  timed: {
    id: 'timed', name: 'TIMED', badge: 'TIMED · 10:00',
    blurb: 'Ten minutes to dawn. Beat the clock for a time bonus.',
    detail: 'Hints allowed (+30s) · graded on time left',
  },
  purist: {
    id: 'purist', name: 'PURIST', badge: 'PURIST · NO HINTS',
    blurb: 'The hint ladder is nailed shut. Just you and the vault.',
    detail: 'No hints at all · best ending lives here',
  },
};
export const MODE_ORDER = ['story', 'timed', 'purist'];
export const TIMED_LIMIT_SECONDS = 600;

export function isValidMode(id) { return Object.prototype.hasOwnProperty.call(MODES, id); }

export function formatClock(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

// Three graded endings. The top grade demands a clean run: no hints and
// either Purist, a healthy Timed margin, or a fast Story escape. Scraping
// out is what heavy hint use (or an expired Timed clock) earns.
export function gradeEnding({ mode, hintsUsed, elapsedSeconds, timeLeftSeconds }) {
  const clean = hintsUsed === 0;
  const fastStory = mode === 'story' && elapsedSeconds <= 360;
  const strongTimed = mode === 'timed' && timeLeftSeconds >= 120;
  if (clean && (mode === 'purist' || fastStory || strongTimed)) {
    return {
      id: 'eclipse-master', title: 'ECLIPSE MASTER', stars: 3,
      line: 'No hints, no forcing — you read the chart, wound the silver key, and the moons obeyed.',
    };
  }
  if (hintsUsed <= 2 && !(mode === 'timed' && timeLeftSeconds <= 0)) {
    return {
      id: 'vault-escaped', title: 'VAULT ESCAPED', stars: 2,
      line: 'The great door swings wide and dawn pours in. The astronomer would approve.',
    };
  }
  return {
    id: 'scraped-out', title: 'SCRAPED OUT', stars: 1,
    line: 'Out is out. The vault keeps its secrets; you keep the sunrise.',
  };
}

export function starRatingFor(ending) { return ending.stars; }

// --- start overlay: title + three mode cards (click targets in main.js) ---

export const MODE_CARD_RECTS = MODE_ORDER.map((id, i) => ({
  id, x: 190 + i * 310, y: 360, w: 280, h: 190,
}));

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawStartOverlay(ctx, hoverId, t) {
  ctx.save();
  ctx.fillStyle = 'rgba(4, 12, 20, 0.88)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText('MERIDIAN VAULT', 640, 150);
  ctx.fillStyle = '#e8f2f8';
  ctx.font = 'bold 27px Georgia, serif';
  ctx.fillText('Escape the astronomer\u2019s vault before dawn', 640, 196);
  ctx.font = '21px Georgia, serif';
  ctx.fillStyle = '#b9d2de';
  ctx.fillText('One room \u00b7 3 chained locks \u00b7 an eclipse finale \u00b7 22 hotspots \u00b7 10 items', 640, 234);
  ctx.fillText('The door clicks shut behind you. Choose how you play:', 640, 282);
  for (const card of MODE_CARD_RECTS) {
    const mode = MODES[card.id];
    const hover = hoverId === card.id;
    const lift = hover ? -6 : 0;
    ctx.fillStyle = hover ? '#1d4258' : '#122c3d';
    ctx.strokeStyle = hover ? '#ffd98a' : '#4d7d94';
    ctx.lineWidth = hover ? 4 : 2;
    roundRect(ctx, card.x, card.y + lift, card.w, card.h, 16);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffd98a';
    ctx.font = 'bold 36px Georgia, serif';
    ctx.fillText(mode.name, card.x + card.w / 2, card.y + lift + 58);
    ctx.fillStyle = '#e8f2f8';
    ctx.font = '19px Georgia, serif';
    wrapText(ctx, mode.blurb, card.x + card.w / 2, card.y + lift + 96, card.w - 36, 24);
    ctx.fillStyle = '#9fc3d4';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText(mode.detail, card.x + card.w / 2, card.y + lift + card.h - 22);
  }
  ctx.fillStyle = '#8fb2c2';
  ctx.font = '18px Georgia, serif';
  ctx.fillText('Click hotspots \u00b7 hold an inventory item, then click where to use it \u00b7 H hint \u00b7 J journal', 640, 620);
  // A slow eclipse glyph over the title: the whole game in one symbol.
  const cx = 640, cy = 66, r = 26;
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  const off = 14 + Math.sin(t * 0.6) * 10;
  ctx.fillStyle = '#0a1c28';
  ctx.beginPath(); ctx.arc(cx + off, cy - 4, r - 3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function wrapText(ctx, text, cx, y, maxWidth, lineHeight) {
  const words = String(text).split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      ctx.fillText(line, cx, yy);
      line = word; yy += lineHeight;
    } else line = trial;
  }
  if (line) ctx.fillText(line, cx, yy);
  return yy;
}

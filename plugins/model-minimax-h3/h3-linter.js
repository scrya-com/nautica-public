// Pure ES-module Model Adapter linter & Scrya Pack formatter for MiniMax H3.
// Executes without DOM or network access.

export const DESCRIPTION = 'integrated_multimodal_description';
export const SOUNDSCAPE = 'overall_soundscape';
export const MUSIC = 'non_diegetic_music';
const HEADERS = [DESCRIPTION, SOUNDSCAPE, MUSIC];
const HEADER_RE = new RegExp(`(^|\\n)[ \\t]*(${HEADERS.join('|')})[ \\t]*:`, 'g');

export function effectiveFrames(seconds) {
  const f = Math.max(5, Math.round(seconds * 24));
  return f + (((5 - (f % 17)) % 17) + 17) % 17;
}

export function effectiveSeconds(seconds) {
  return effectiveFrames(seconds) / 24;
}

export function parsePrompt(text) {
  const out = { description: '', soundscape: '', music: '', leftover: '', structured: false };
  const marks = [];
  HEADER_RE.lastIndex = 0;
  for (let m = HEADER_RE.exec(text); m; m = HEADER_RE.exec(text)) {
    marks.push({ header: m[2], start: m.index + m[1].length, bodyStart: m.index + m[0].length });
  }
  if (!marks.length) {
    out.leftover = text.trim();
    return out;
  }
  out.structured = true;
  out.leftover = text.slice(0, marks[0].start).trim();
  const buckets = { [DESCRIPTION]: [], [SOUNDSCAPE]: [], [MUSIC]: [] };
  marks.forEach((mk, i) => {
    const end = i + 1 < marks.length ? marks[i + 1].start : text.length;
    const body = text.slice(mk.bodyStart, end).trim();
    if (body) buckets[mk.header].push(body);
  });
  out.description = buckets[DESCRIPTION].join('\n\n');
  out.soundscape = buckets[SOUNDSCAPE].join('\n\n');
  out.music = buckets[MUSIC].join('\n\n');
  return out;
}

export function lintPrompt(text, { imageCount = 0, videoCount = 0 } = {}) {
  const issues = [];
  for (const m of text.matchAll(/<Picture\s+(\d+)>/g)) {
    const idx = Number(m[1]);
    if (idx < 1 || idx > imageCount) {
      issues.push({ level: 'warn', code: 'OUT_OF_RANGE_PICTURE', detail: `<Picture ${idx}> > ${imageCount}` });
    }
  }
  for (const m of text.matchAll(/<Video\s+(\d+)>/g)) {
    const idx = Number(m[1]);
    if (idx < 1 || idx > videoCount) {
      issues.push({ level: 'warn', code: 'OUT_OF_RANGE_VIDEO', detail: `<Video ${idx}> > ${videoCount}` });
    }
  }
  return issues;
}

/** Format a portable scrya-pack/v1 item into H3 dialect with an optional active slot tag. */
export function formatPackItem(packItem, activeTag = '<Picture 1>') {
  const override = packItem?.prompt?.byModel?.['scrya/model-minimax-h3'];
  if (override) return override;
  const canonical = String(packItem?.prompt?.canonical || '').trim();
  if (!canonical) return '';
  return `${DESCRIPTION}: [Shot 1] Apply the pose/direction from ${activeTag}: ${canonical}`;
}

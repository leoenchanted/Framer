export const emptyArtwork = { poses: {}, texts: [] };
const emptyHistory = { present: emptyArtwork, past: [], future: [], group: null };

export function changeArtwork(history = emptyHistory, edit, group) {
  const present = edit(history.present);
  if (present === history.present) return history;
  const past =
    group && group === history.group ? history.past : [...history.past.slice(-39), history.present];
  return { present, past, future: [], group };
}

export function stepArtwork(history = emptyHistory, redo) {
  const from = redo ? history.future : history.past;
  if (!from.length) return history;
  const rest = from.slice(0, -1);
  return {
    present: from.at(-1),
    group: null,
    past: redo ? [...history.past, history.present] : rest,
    future: redo ? rest : [...history.future, history.present],
  };
}

export const fonts = {
  sans: 'Arial, "Helvetica Neue", "PingFang SC", "Microsoft YaHei", sans-serif',
  serif: 'Georgia, "Times New Roman", "Songti SC", SimSun, serif',
};
export const textDefaults = {
  value: '',
  family: 'sans',
  size: 96,
  color: '#20211c',
  align: 'left',
};
let measure;
const measuredBlocks = new WeakMap();
const segments =
  typeof Intl.Segmenter === 'function'
    ? new Intl.Segmenter(undefined, { granularity: 'grapheme' })
    : null;

// Keep explicit paragraph breaks. Break long words and CJK strings at grapheme boundaries.
export function textBlock(text, maxWidth) {
  const last = measuredBlocks.get(text);
  if (last?.maxWidth === maxWidth) return last.block;
  measure ??= document.createElement('canvas').getContext('2d');
  const font = fonts[text.family] || fonts.sans;
  const fontSize = text.size;
  measure.font = '400 ' + fontSize + 'px ' + font;
  const lines = [];
  for (const paragraph of text.value.split(/\r?\n/)) {
    let line = '';
    for (const token of paragraph.match(/\s+|\S+/gu) || []) {
      if (line && measure.measureText(line + token).width > maxWidth) {
        lines.push(line.trimEnd());
        line = '';
        if (!token.trim()) continue;
      }
      if (measure.measureText(token).width <= maxWidth) {
        line += token;
        continue;
      }
      const glyphs = segments
        ? Array.from(segments.segment(token), item => item.segment)
        : Array.from(token);
      for (const glyph of glyphs) {
        if (line && measure.measureText(line + glyph).width > maxWidth) {
          lines.push(line);
          line = '';
        }
        line += glyph;
      }
    }
    lines.push(line);
  }
  const metrics = measure.measureText('Hg国');
  const ascent = metrics.fontBoundingBoxAscent ?? fontSize * 0.87;
  const descent = metrics.fontBoundingBoxDescent ?? fontSize * 0.24;
  const lineHeight = Math.ceil(Math.max(fontSize * 1.24, ascent + descent));
  const padding = Math.ceil(fontSize * 0.08);
  const w =
    Math.ceil(Math.max(1, ...lines.map(line => measure.measureText(line).width))) + padding * 2;
  const block = {
    font,
    fontSize,
    lines,
    lineHeight,
    padding,
    baseline: (lineHeight - ascent - descent) / 2 + ascent,
    w,
    h: lines.length * lineHeight + padding * 2,
    align: text.align,
    color: text.color,
  };
  measuredBlocks.set(text, { maxWidth, block });
  return block;
}

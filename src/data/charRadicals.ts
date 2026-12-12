import { RADICAL_META, type RadicalMeta } from './radicalMeta';
import { CHAR_RADICALS_PART_1 } from './charRadicalsPart1';
import { CHAR_RADICALS_PART_2 } from './charRadicalsPart2';

export interface CharRadicalAnalysis {
  char: string;
  radical: string;
  radicalMeta: RadicalMeta;
  parts: string;
  note: string;
}

const ALL_CHAR_RADICALS = {
  ...CHAR_RADICALS_PART_1,
  ...CHAR_RADICALS_PART_2,
};

const FALLBACK_META: RadicalMeta = {
  symbol: '汉',
  name: 'Hán tự',
  meaning: 'Chữ Hán cơ bản',
};

export function analyzeWordRadicals(hanzi: string): CharRadicalAnalysis[] {
  const result: CharRadicalAnalysis[] = [];

  for (const ch of Array.from(hanzi)) {
    if (!/[\u4e00-\u9fff]/.test(ch)) continue;
    const entry = ALL_CHAR_RADICALS[ch];
    if (!entry) {
      result.push({
        char: ch,
        radical: ch,
        radicalMeta: FALLBACK_META,
        parts: ch,
        note: 'Chữ Hán độc thể cơ bản',
      });
      continue;
    }

    const [radical, parts, note] = entry;
    result.push({
      char: ch,
      radical,
      radicalMeta: RADICAL_META[radical] ?? {
        symbol: radical,
        name: radical,
        meaning: 'Bộ thủ chính',
      },
      parts,
      note,
    });
  }

  return result;
}

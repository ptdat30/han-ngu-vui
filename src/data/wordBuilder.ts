import type { TopicId, VocabWord } from '../types/chinese';

// Step-by-step plan:
// 1. Provide a compact tuple type for authoring large Boya lesson vocabularies cleanly.
// 2. Automatically compute pinyinPlain (stripped tone marks) and per-character tones (1-5) from accented Pinyin.
// 3. Generate valid VocabWord objects with consistent IDs and lesson metadata.

export type RawWordTuple = readonly [
  hanzi: string,
  pinyin: string,
  vietnamese: string,
  hanViet: string,
  exHanzi: string,
  exPinyin: string,
  exVietnamese: string,
];

const TONE_MAP: Record<string, { plain: string; tone: number }> = {
  ā: { plain: 'a', tone: 1 },
  á: { plain: 'a', tone: 2 },
  ǎ: { plain: 'a', tone: 3 },
  à: { plain: 'a', tone: 4 },
  ē: { plain: 'e', tone: 1 },
  é: { plain: 'e', tone: 2 },
  ě: { plain: 'e', tone: 3 },
  è: { plain: 'e', tone: 4 },
  ī: { plain: 'i', tone: 1 },
  í: { plain: 'i', tone: 2 },
  ǐ: { plain: 'i', tone: 3 },
  ì: { plain: 'i', tone: 4 },
  ō: { plain: 'o', tone: 1 },
  ó: { plain: 'o', tone: 2 },
  ǒ: { plain: 'o', tone: 3 },
  ò: { plain: 'o', tone: 4 },
  ū: { plain: 'u', tone: 1 },
  ú: { plain: 'u', tone: 2 },
  ǔ: { plain: 'u', tone: 3 },
  ù: { plain: 'u', tone: 4 },
  ǖ: { plain: 'v', tone: 1 },
  ǘ: { plain: 'v', tone: 2 },
  ǚ: { plain: 'v', tone: 3 },
  ǜ: { plain: 'v', tone: 4 },
  ü: { plain: 'v', tone: 5 },
};

function stripPinyinTones(pinyin: string): string {
  return Array.from(pinyin.toLowerCase())
    .map((ch) => TONE_MAP[ch]?.plain ?? ch)
    .join('')
    .replace(/[’']/g, '');
}

function extractTones(hanzi: string, pinyin: string): number[] {
  const charCount = Array.from(hanzi).length;
  const detected: number[] = [];

  for (const ch of Array.from(pinyin.toLowerCase())) {
    const info = TONE_MAP[ch];
    if (info && info.tone <= 4) {
      detected.push(info.tone);
    }
  }

  const result: number[] = [];
  for (let i = 0; i < charCount; i += 1) {
    result.push(detected[i] ?? 5);
  }
  return result;
}

export function buildLessonWords(
  lessonNumber: number,
  rows: readonly RawWordTuple[]
): VocabWord[] {
  const category = `lesson${lessonNumber}` as TopicId;

  return rows.map((row, idx) => {
    const [hanzi, pinyin, vietnamese, hanViet, exHanzi, exPinyin, exVietnamese] = row;
    return {
      id: `b${lessonNumber}_${idx + 1}`,
      hanzi,
      pinyin,
      pinyinPlain: stripPinyinTones(pinyin),
      tones: extractTones(hanzi, pinyin),
      vietnamese,
      hanViet,
      category,
      lessonNumber,
      example: {
        hanzi: exHanzi,
        pinyin: exPinyin,
        vietnamese: exVietnamese,
      },
    };
  });
}

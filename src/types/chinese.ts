export type TopicId =
  | 'lesson1'
  | 'lesson2'
  | 'lesson3'
  | 'lesson4'
  | 'lesson5'
  | 'lesson6'
  | 'lesson7'
  | 'lesson8'
  | 'lesson9'
  | 'lesson10'
  | 'lesson11'
  | 'lesson12'
  | 'lesson13'
  | 'lesson14'
  | 'lesson15';

export type GameModeId =
  | 'dashboard'
  | 'flashcards'
  | 'quiz'
  | 'match'
  | 'tones'
  | 'sentence'
  | 'writing'
  | 'dictionary';

export interface ExampleSentence {
  hanzi: string;
  pinyin: string;
  vietnamese: string;
}

export interface VocabWord {
  id: string;
  hanzi: string;
  pinyin: string;
  pinyinPlain: string;
  /** Tone numbers (1-4, 5 for neutral) per Hanzi character */
  tones: number[];
  vietnamese: string;
  hanViet: string;
  category: TopicId;
  lessonNumber: number;
  example: ExampleSentence;
}

export interface TopicMeta {
  id: TopicId;
  lessonNumber: number;
  shortName: string;
  name: string;
  hanzi: string;
  pinyin: string;
  description: string;
  unit: 1 | 2 | 3;
  badgeClass: string;
}

export interface SentenceChallenge {
  id: string;
  category: TopicId;
  lessonNumber: number;
  vietnamese: string;
  hanziTokens: string[];
  pinyinTokens: string[];
  fullHanzi: string;
  fullPinyin: string;
}

export interface ToneQuestion {
  id: string;
  hanzi: string;
  basePinyin: string;
  correctPinyin: string;
  correctTone: 1 | 2 | 3 | 4;
  vietnamese: string;
  hanViet: string;
}

export type TopicId =
  | 'greetings'
  | 'numbers'
  | 'family'
  | 'food'
  | 'travel'
  | 'verbs'
  | 'adjectives';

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
  /** Primary tone number (1-4, 5 for neutral) of the first/key syllable */
  tones: number[];
  vietnamese: string;
  hanViet: string;
  category: TopicId;
  hskLevel: 1 | 2;
  example: ExampleSentence;
}

export interface TopicMeta {
  id: TopicId;
  name: string;
  hanzi: string;
  pinyin: string;
  description: string;
  colorClass: string;
  badgeClass: string;
}

export interface SentenceChallenge {
  id: string;
  category: TopicId;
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

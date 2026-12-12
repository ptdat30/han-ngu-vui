import { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  RotateCw,
  Shuffle,
  CheckCircle2,
  Eye,
  EyeOff,
  Sparkles,
} from 'lucide-react';
import { VOCABULARY } from '../../data/vocabulary';
import { useLearningStore } from '../../store/useLearningStore';
import { AudioButton } from '../common/AudioButton';
import { HanziDisplay } from '../common/HanziDisplay';
import { TopicFilterBar } from '../common/TopicFilterBar';
import { speakChinese } from '../../utils/speech';

// Step-by-step plan:
// 1. Filter vocabulary by selectedTopic and support optional shuffle.
// 2. Render a 3D flip card: front shows Hanzi + optional Pinyin + Audio; back shows Vietnamese, Han-Viet, Pinyin, and Example.
// 3. Support keyboard navigation (Space/Enter to flip, ArrowLeft/ArrowRight to move) and XP gain on mastering words.

export function FlashcardsGame() {
  const selectedTopic = useLearningStore((s) => s.selectedTopic);
  const masteredIds = useLearningStore((s) => s.masteredIds);
  const toggleMastered = useLearningStore((s) => s.toggleMastered);
  const markMastered = useLearningStore((s) => s.markMastered);
  const addXp = useLearningStore((s) => s.addXp);
  const colorizeTones = useLearningStore((s) => s.colorizeTones);
  const showPinyin = useLearningStore((s) => s.showPinyin);
  const toggleShowPinyin = useLearningStore((s) => s.toggleShowPinyin);

  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const deck = useMemo(() => {
    const filtered =
      selectedTopic === 'all'
        ? VOCABULARY
        : VOCABULARY.filter((w) => w.category === selectedTopic);

    if (shuffleSeed === 0) return filtered;

    const copy = [...filtered];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }, [selectedTopic, shuffleSeed]);

  const safeIndex = deck.length > 0 ? currentIndex % deck.length : 0;
  const currentWord = deck[safeIndex];

  useEffect(() => {
    setCurrentIndex(0);
    setIsFlipped(false);
  }, [selectedTopic, shuffleSeed]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        setIsFlipped((prev) => !prev);
      } else if (e.code === 'ArrowRight') {
        setIsFlipped(false);
        setCurrentIndex((prev) => (prev + 1) % deck.length);
      } else if (e.code === 'ArrowLeft') {
        setIsFlipped(false);
        setCurrentIndex((prev) => (prev - 1 + deck.length) % deck.length);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [deck.length]);

  if (!currentWord) return null;

  const isMastered = masteredIds.includes(currentWord.id);

  const handleNext = () => {
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev + 1) % deck.length);
  };

  const handlePrev = () => {
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev - 1 + deck.length) % deck.length);
  };

  const handleMarkKnown = () => {
    if (!isMastered) {
      markMastered(currentWord.id);
      addXp(10);
    }
    handleNext();
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-12">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">
            Thẻ Ghi Nhớ 3D <span className="font-hanzi text-red-700">闪卡记忆</span>
          </h1>
          <p className="text-sm text-stone-500">
            Nhấn vào thẻ hoặc phím <kbd className="rounded bg-stone-200 px-1.5 py-0.5 text-xs">Space</kbd> để lật xem nghĩa Tiếng Việt & ví dụ.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleShowPinyin}
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50 cursor-pointer"
          >
            {showPinyin ? <Eye size={15} strokeWidth={1.5} /> : <EyeOff size={15} strokeWidth={1.5} />}
            <span>Pinyin mặt trước: {showPinyin ? 'Hiện' : 'Ẩn'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShuffleSeed((s) => s + 1)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50 cursor-pointer"
          >
            <Shuffle size={15} strokeWidth={1.5} />
            <span>Xáo trộn</span>
          </button>
        </div>
      </div>

      <TopicFilterBar />

      {/* Progress bar */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs font-medium text-stone-500">
          <span>
            Thẻ <strong className="text-stone-900">{safeIndex + 1}</strong> / {deck.length}
          </span>
          <span className="inline-flex items-center gap-1 text-teal-700">
            <CheckCircle2 size={14} strokeWidth={1.5} />
            Đã thuộc {deck.filter((w) => masteredIds.includes(w.id)).length}/{deck.length} từ trong bộ này
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-stone-200/80">
          <div
            className="h-full rounded-full bg-red-700 transition-all duration-300"
            style={{ width: `${((safeIndex + 1) / deck.length) * 100}%` }}
          />
        </div>
      </div>

      {/* 3D Flip Card */}
      <div className="perspective-1000 mx-auto max-w-2xl">
        <div
          onClick={() => setIsFlipped((prev) => !prev)}
          className={`relative h-[380px] sm:h-[400px] w-full cursor-pointer transition-transform duration-500 transform-style-3d ${
            isFlipped ? 'rotate-y-180' : ''
          }`}
        >
          {/* FRONT FACE */}
          <div className="absolute inset-0 flex flex-col items-center justify-between rounded-3xl border border-stone-200 bg-white p-6 sm:p-8 shadow-sm backface-hidden">
            <div className="flex w-full items-center justify-between">
              <span className="rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold text-stone-600">
                HSK {currentWord.hskLevel}
              </span>
              <AudioButton text={currentWord.hanzi} showSlowOption label="Nghe" />
            </div>

            <div className="flex flex-col items-center text-center space-y-4">
              <HanziDisplay
                hanzi={currentWord.hanzi}
                tones={currentWord.tones}
                colorize={colorizeTones}
                className="text-6xl sm:text-7xl"
              />
              {showPinyin ? (
                <p className="text-2xl font-semibold text-red-700 tracking-wide">
                  {currentWord.pinyin}
                </p>
              ) : (
                <p className="text-xs italic text-stone-400">
                  (Pinyin đang ẩn để thử trí nhớ)
                </p>
              )}
            </div>

            <div className="flex items-center gap-2 text-xs font-medium text-stone-400">
              <RotateCw size={14} strokeWidth={1.5} />
              <span>Nhấn vào thẻ để xem nghĩa Tiếng Việt & ví dụ</span>
            </div>
          </div>

          {/* BACK FACE */}
          <div className="absolute inset-0 flex flex-col justify-between rounded-3xl border border-red-200 bg-[#FFFDF9] p-6 sm:p-8 shadow-sm backface-hidden rotate-y-180">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-baseline gap-2.5">
                  <HanziDisplay
                    hanzi={currentWord.hanzi}
                    tones={currentWord.tones}
                    colorize={colorizeTones}
                    className="text-3xl"
                  />
                  <span className="text-lg font-bold text-red-700">
                    {currentWord.pinyin}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-stone-500">
                  Âm Hán Việt: <strong className="text-stone-700">{currentWord.hanViet}</strong>
                </p>
              </div>
              <AudioButton text={currentWord.hanzi} size="sm" />
            </div>

            <div className="text-center py-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-stone-400">
                Nghĩa Tiếng Việt
              </p>
              <h2 className="mt-1 text-3xl sm:text-4xl font-extrabold text-stone-900">
                {currentWord.vietnamese}
              </h2>
            </div>

            <div
              onClick={(e) => {
                e.stopPropagation();
                speakChinese(currentWord.example.hanzi, false);
              }}
              className="rounded-2xl border border-stone-200/80 bg-white p-4 space-y-1 transition-colors hover:border-red-200"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-400">
                  Câu ví dụ (Nhấn để nghe)
                </span>
                <AudioButton text={currentWord.example.hanzi} size="sm" />
              </div>
              <p className="font-hanzi text-base sm:text-lg font-semibold text-stone-900">
                {currentWord.example.hanzi}
              </p>
              <p className="text-xs sm:text-sm text-red-700">{currentWord.example.pinyin}</p>
              <p className="text-xs sm:text-sm text-stone-600">{currentWord.example.vietnamese}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="mx-auto flex max-w-2xl flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={handlePrev}
          className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm font-semibold text-stone-700 hover:bg-stone-50 cursor-pointer"
        >
          <ChevronLeft size={18} strokeWidth={1.5} />
          <span>Thẻ trước</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => toggleMastered(currentWord.id)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors cursor-pointer ${
              isMastered
                ? 'border-teal-300 bg-teal-50 text-teal-800'
                : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-50'
            }`}
          >
            <CheckCircle2 size={17} strokeWidth={1.5} />
            <span>{isMastered ? 'Đã thuộc' : 'Cần ôn thêm'}</span>
          </button>

          <button
            type="button"
            onClick={handleMarkKnown}
            className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-all hover:bg-teal-800 active:scale-95 cursor-pointer"
          >
            <Sparkles size={16} strokeWidth={1.5} />
            <span>Đã nhớ (+10 XP)</span>
          </button>
        </div>

        <button
          type="button"
          onClick={handleNext}
          className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm font-semibold text-stone-700 hover:bg-stone-50 cursor-pointer"
        >
          <span>Thẻ sau</span>
          <ChevronRight size={18} strokeWidth={1.5} />
        </button>
      </div>
    </div>
  );
}

import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  RotateCw,
  Shuffle,
  CheckCircle2,
  Sparkles,
  ArrowLeftRight,
  BookOpenCheck,
} from 'lucide-react';
import { VOCABULARY } from '../../data/vocabulary';
import { useLearningStore } from '../../store/useLearningStore';
import { AudioButton } from '../common/AudioButton';
import { HanziDisplay } from '../common/HanziDisplay';
import { TopicFilterBar } from '../common/TopicFilterBar';
import { RadicalBreakdownPanel } from './RadicalBreakdownPanel';
import { speakChinese } from '../../utils/speech';

type FlashcardDirection = 'zh-to-vi' | 'vi-to-zh';

export function FlashcardsGame() {
  const selectedTopic = useLearningStore((s) => s.selectedTopic);
  const masteredIds = useLearningStore((s) => s.masteredIds);
  const toggleMastered = useLearningStore((s) => s.toggleMastered);
  const markMastered = useLearningStore((s) => s.markMastered);
  const addXp = useLearningStore((s) => s.addXp);
  const colorizeTones = useLearningStore((s) => s.colorizeTones);

  const [direction, setDirection] = useState<FlashcardDirection>('zh-to-vi');
  const [showRadicals, setShowRadicals] = useState(true);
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

  const handleFlip = () => {
    setIsFlipped((prev) => {
      const next = !prev;
      if (next && direction === 'vi-to-zh' && currentWord) {
        speakChinese(currentWord.hanzi, false);
      }
      return next;
    });
  };

  const handleChangeDirection = (nextDir: FlashcardDirection) => {
    setDirection(nextDir);
    setIsFlipped(false);
  };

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
    <div className="mx-auto max-w-4xl space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[var(--text-main)]">
            Thẻ Ghi Nhớ 3D <span className="font-hanzi text-[var(--accent)]">闪卡记忆</span>
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-muted)]">
            Chạm thẻ để lật 3D · Chọn chế độ Trung→Việt hoặc Việt→Trung kèm Bộ thủ.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-full border border-[var(--border-card)] bg-[var(--bg-card)] p-1 shadow-2xs">
            <button
              type="button"
              onClick={() => handleChangeDirection('zh-to-vi')}
              className={`rounded-full px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                direction === 'zh-to-vi'
                  ? 'bg-[var(--accent)] text-white shadow-xs'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
              }`}
            >
              Trung → Việt
            </button>
            <button
              type="button"
              onClick={() => handleChangeDirection('vi-to-zh')}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                direction === 'vi-to-zh'
                  ? 'bg-gradient-to-r from-pink-500 to-fuchsia-500 text-white shadow-xs'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
              }`}
            >
              <ArrowLeftRight size={12} strokeWidth={2} />
              <span>Việt → Trung</span>
            </button>
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={() => setShowRadicals((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
              showRadicals
                ? 'border-[var(--border-strong)] bg-[var(--accent-soft)] text-[var(--accent-text)]'
                : 'border-[var(--border-card)] bg-[var(--bg-card)] text-[var(--text-muted)]'
            }`}
          >
            <BookOpenCheck size={14} strokeWidth={1.75} />
            <span>Bộ thủ: {showRadicals ? 'Bật' : 'Tắt'}</span>
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={() => setShuffleSeed((s) => s + 1)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-card)] bg-[var(--bg-card)] px-3 py-1.5 text-xs font-bold text-[var(--text-muted)] hover:border-[var(--border-strong)] hover:text-[var(--text-main)] cursor-pointer"
          >
            <Shuffle size={14} strokeWidth={1.75} />
            <span>Xáo trộn</span>
          </motion.button>
        </div>
      </div>

      <TopicFilterBar />

      {/* Progress Bar */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-muted)]">
          <span>
            Thẻ <strong className="text-[var(--text-main)]">{safeIndex + 1}</strong> / {deck.length}
          </span>
          <span className="inline-flex items-center gap-1 text-[var(--accent-text)]">
            <CheckCircle2 size={14} strokeWidth={1.75} />
            Đã thuộc {deck.filter((w) => masteredIds.includes(w.id)).length}/{deck.length} từ
          </span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-card)] border border-[var(--border-card)] p-0.5">
          <div
            className="h-full rounded-full bg-gradient-to-r from-pink-500 to-fuchsia-500 transition-all duration-300"
            style={{ width: `${Math.max(3, ((safeIndex + 1) / deck.length) * 100)}%` }}
          />
        </div>
      </div>

      {/* 3D Flip Card */}
      <div className="perspective-1000 mx-auto max-w-2xl">
        <div
          onClick={handleFlip}
          className={`relative h-[350px] sm:h-[390px] w-full cursor-pointer transition-transform duration-500 ease-out transform-style-3d ${
            isFlipped ? 'rotate-y-180' : ''
          }`}
        >
          {/* FRONT FACE */}
          <div className="absolute inset-0 flex flex-col items-center justify-between rounded-[2rem] kawaii-card p-5 sm:p-8 backface-hidden">
            <div className="flex w-full items-center justify-between">
              <span className="rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-bold text-[var(--accent-text)]">
                Boya 1 · Bài {currentWord.lessonNumber}
              </span>
              {direction === 'zh-to-vi' ? (
                <AudioButton text={currentWord.hanzi} showSlowOption label="Nghe" />
              ) : (
                <span className="rounded-full border border-[var(--border-strong)] bg-[var(--accent-soft)] px-3 py-1 text-xs font-bold text-[var(--accent-text)]">
                  Việt → Trung
                </span>
              )}
            </div>

            {direction === 'zh-to-vi' ? (
              <div className="flex flex-col items-center text-center">
                <HanziDisplay
                  hanzi={currentWord.hanzi}
                  tones={currentWord.tones}
                  colorize={colorizeTones}
                  className="text-6xl sm:text-7xl"
                />
              </div>
            ) : (
              <div className="flex flex-col items-center text-center space-y-2 px-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Nghĩ sang tiếng Trung
                </p>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-[var(--text-main)] leading-snug">
                  {currentWord.vietnamese}
                </h2>
              </div>
            )}

            <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-muted)]">
              <RotateCw size={14} strokeWidth={1.75} className="text-[var(--accent)]" />
              <span>
                {direction === 'zh-to-vi'
                  ? 'Chạm thẻ để xem Pinyin, Tiếng Việt & ví dụ'
                  : 'Chạm thẻ để xem Hán tự, Pinyin & nghe phát âm'}
              </span>
            </div>
          </div>

          {/* BACK FACE */}
          <div className="absolute inset-0 flex flex-col justify-between rounded-[2rem] kawaii-card border-[var(--border-strong)] p-5 sm:p-8 backface-hidden rotate-y-180">
            {direction === 'zh-to-vi' ? (
              <>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-baseline gap-2.5">
                      <HanziDisplay
                        hanzi={currentWord.hanzi}
                        tones={currentWord.tones}
                        colorize={colorizeTones}
                        className="text-3xl"
                      />
                      <span className="text-lg font-extrabold text-[var(--accent)]">
                        {currentWord.pinyin}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                      Hán Việt: <strong className="text-[var(--text-main)]">{currentWord.hanViet}</strong>
                    </p>
                  </div>
                  <AudioButton text={currentWord.hanzi} size="sm" />
                </div>

                <div className="text-center py-1">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    Nghĩa Tiếng Việt
                  </p>
                  <h2 className="mt-1 text-2xl sm:text-4xl font-extrabold text-[var(--text-main)]">
                    {currentWord.vietnamese}
                  </h2>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[var(--text-muted)] truncate">
                    {currentWord.vietnamese}
                  </span>
                  <AudioButton text={currentWord.hanzi} size="sm" showSlowOption label="Nghe" />
                </div>

                <div className="flex flex-col items-center text-center py-1 space-y-1">
                  <HanziDisplay
                    hanzi={currentWord.hanzi}
                    tones={currentWord.tones}
                    colorize={colorizeTones}
                    className="text-5xl sm:text-6xl"
                  />
                  <p className="text-xl sm:text-2xl font-extrabold text-[var(--accent)]">
                    {currentWord.pinyin}
                  </p>
                  <p className="text-xs text-[var(--text-muted)]">
                    Hán Việt: <strong className="text-[var(--text-main)]">{currentWord.hanViet}</strong>
                  </p>
                </div>
              </>
            )}

            <div
              onClick={(e) => {
                e.stopPropagation();
                speakChinese(currentWord.example.hanzi, false);
              }}
              className="rounded-2xl kawaii-soft p-3.5 space-y-0.5 transition-colors hover:border-[var(--border-strong)]"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Ví dụ (Chạm để nghe)
                </span>
                <AudioButton text={currentWord.example.hanzi} size="sm" />
              </div>
              <p className="font-hanzi text-sm sm:text-base font-bold text-[var(--text-main)]">
                {currentWord.example.hanzi}
              </p>
              <p className="text-xs text-[var(--accent)] font-medium">{currentWord.example.pinyin}</p>
              <p className="text-xs text-[var(--text-muted)]">{currentWord.example.vietnamese}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="mx-auto grid max-w-2xl grid-cols-2 gap-2 sm:flex sm:items-center sm:justify-between">
        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          onClick={handlePrev}
          className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-[var(--border-card)] bg-[var(--bg-card)] px-4 py-3 text-xs sm:text-sm font-bold text-[var(--text-main)] hover:border-[var(--border-strong)] cursor-pointer"
        >
          <ChevronLeft size={17} strokeWidth={2} />
          <span>Thẻ trước</span>
        </motion.button>

        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          onClick={handleNext}
          className="sm:order-3 inline-flex items-center justify-center gap-1.5 rounded-2xl border border-[var(--border-card)] bg-[var(--bg-card)] px-4 py-3 text-xs sm:text-sm font-bold text-[var(--text-main)] hover:border-[var(--border-strong)] cursor-pointer"
        >
          <span>Thẻ sau</span>
          <ChevronRight size={17} strokeWidth={2} />
        </motion.button>

        <div className="col-span-2 sm:order-2 flex items-center justify-center gap-2">
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={() => toggleMastered(currentWord.id)}
            className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-2xl border px-4 py-3 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
              isMastered
                ? 'border-[var(--border-strong)] bg-[var(--accent-soft)] text-[var(--accent-text)]'
                : 'border-[var(--border-card)] bg-[var(--bg-card)] text-[var(--text-muted)]'
            }`}
          >
            <CheckCircle2 size={16} strokeWidth={1.75} />
            <span>{isMastered ? 'Đã thuộc' : 'Ôn thêm'}</span>
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={handleMarkKnown}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-2xl bg-gradient-to-r from-pink-500 to-fuchsia-500 px-5 py-3 text-xs sm:text-sm font-bold text-white shadow-md shadow-pink-500/25 cursor-pointer"
          >
            <Sparkles size={16} strokeWidth={1.75} />
            <span>Đã nhớ (+10 XP)</span>
          </motion.button>
        </div>
      </div>

      {/* Radical Breakdown Panel */}
      {showRadicals ? (
        <RadicalBreakdownPanel
          hanzi={currentWord.hanzi}
          locked={direction === 'vi-to-zh' && !isFlipped}
        />
      ) : null}
    </div>
  );
}

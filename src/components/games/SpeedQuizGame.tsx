import { useCallback, useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Flame,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Trophy,
  Headphones,
  Languages,
  BookA,
  ArrowRight,
} from 'lucide-react';
import { VOCABULARY } from '../../data/vocabulary';
import { useLearningStore } from '../../store/useLearningStore';
import { AudioButton } from '../common/AudioButton';
import { HanziDisplay } from '../common/HanziDisplay';
import { TopicFilterBar } from '../common/TopicFilterBar';
import { speakChinese } from '../../utils/speech';
import type { VocabWord } from '../../types/chinese';

type QuizSubMode = 'hanzi-to-vi' | 'vi-to-hanzi' | 'listen-to-hanzi';

interface QuizQuestion {
  target: VocabWord;
  options: VocabWord[];
}

const TOTAL_QUESTIONS = 10;

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildQuestions(pool: VocabWord[]): QuizQuestion[] {
  const source = pool.length >= 4 ? pool : VOCABULARY;
  const targets = shuffleArray(source).slice(0, Math.min(TOTAL_QUESTIONS, source.length));

  return targets.map((target) => {
    const distractors = shuffleArray(
      VOCABULARY.filter((w) => w.id !== target.id)
    ).slice(0, 3);
    return {
      target,
      options: shuffleArray([target, ...distractors]),
    };
  });
}

export function SpeedQuizGame() {
  const selectedTopic = useLearningStore((s) => s.selectedTopic);
  const colorizeTones = useLearningStore((s) => s.colorizeTones);
  const addXp = useLearningStore((s) => s.addXp);
  const updateBestQuizScore = useLearningStore((s) => s.updateBestQuizScore);

  const [subMode, setSubMode] = useState<QuizSubMode>('hanzi-to-vi');
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);

  const topicPool = useMemo(
    () =>
      selectedTopic === 'all'
        ? VOCABULARY
        : VOCABULARY.filter((w) => w.category === selectedTopic),
    [selectedTopic]
  );

  const startNewRound = useCallback(() => {
    setQuestions(buildQuestions(topicPool));
    setCurrentIdx(0);
    setSelectedId(null);
    setScore(0);
    setCombo(0);
    setCorrectCount(0);
    setFinished(false);
  }, [topicPool]);

  useEffect(() => {
    startNewRound();
  }, [startNewRound, subMode]);

  const currentQuestion = questions[currentIdx];

  useEffect(() => {
    if (currentQuestion && subMode === 'listen-to-hanzi' && !finished) {
      speakChinese(currentQuestion.target.hanzi, false);
    }
  }, [currentQuestion, subMode, finished]);

  const handleSelectOption = (option: VocabWord) => {
    if (selectedId !== null || !currentQuestion) return;

    setSelectedId(option.id);
    const isCorrect = option.id === currentQuestion.target.id;

    if (isCorrect) {
      const nextCombo = combo + 1;
      const multiplier = nextCombo >= 5 ? 3 : nextCombo >= 3 ? 2 : 1;
      const points = 10 * multiplier;
      setCombo(nextCombo);
      setScore((prev) => prev + points);
      setCorrectCount((prev) => prev + 1);
      speakChinese(currentQuestion.target.hanzi, false);
    } else {
      setCombo(0);
    }
  };

  const handleNext = () => {
    if (currentIdx + 1 >= questions.length) {
      setFinished(true);
      addXp(Math.max(15, Math.round(score / 2)));
      updateBestQuizScore(score);
      return;
    }
    setCurrentIdx((prev) => prev + 1);
    setSelectedId(null);
  };

  if (finished) {
    const accuracy = Math.round((correctCount / Math.max(1, questions.length)) * 100);
    const earnedXp = Math.max(15, Math.round(score / 2));

    return (
      <div className="mx-auto max-w-xl rounded-[2rem] kawaii-card p-7 text-center space-y-6">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-pink-500 to-fuchsia-500 text-white shadow-md">
          <Trophy size={30} strokeWidth={1.75} />
        </div>
        <div>
          <p className="font-hanzi text-lg font-bold text-[var(--accent)]">太棒了！</p>
          <h2 className="mt-1 text-2xl font-extrabold text-[var(--text-main)]">
            Hoàn thành vòng Trắc Nghiệm!
          </h2>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Bạn đã trả lời đúng {correctCount}/{questions.length} câu ({accuracy}%).
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          <div className="rounded-2xl kawaii-soft p-3.5">
            <p className="text-2xl font-extrabold text-[var(--text-main)]">{score}</p>
            <p className="text-[11px] font-semibold text-[var(--text-muted)]">Tổng điểm</p>
          </div>
          <div className="rounded-2xl kawaii-soft p-3.5">
            <p className="text-2xl font-extrabold text-emerald-500">{accuracy}%</p>
            <p className="text-[11px] font-semibold text-[var(--text-muted)]">Chính xác</p>
          </div>
          <div className="rounded-2xl kawaii-soft p-3.5">
            <p className="text-2xl font-extrabold text-[var(--accent)]">+{earnedXp}</p>
            <p className="text-[11px] font-semibold text-[var(--text-muted)]">XP thưởng</p>
          </div>
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.95 }}
          onClick={startNewRound}
          className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-pink-500 to-fuchsia-500 px-6 py-3 text-sm font-bold text-white shadow-md cursor-pointer"
        >
          <RotateCcw size={17} strokeWidth={1.75} />
          <span>Chơi vòng mới</span>
        </motion.button>
      </div>
    );
  }

  if (!currentQuestion) return null;

  const { target, options } = currentQuestion;
  const multiplier = combo >= 5 ? 3 : combo >= 3 ? 2 : 1;

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[var(--text-main)]">
            Trắc Nghiệm Tốc Độ <span className="font-hanzi text-[var(--accent)]">极速测验</span>
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-muted)]">
            Trả lời đúng liên tiếp để kích hoạt Combo x2 và x3 điểm thưởng!
          </p>
        </div>

        <div className="inline-flex rounded-full border border-[var(--border-card)] bg-[var(--bg-card)] p-1 self-start sm:self-auto">
          {(
            [
              { id: 'hanzi-to-vi', label: 'Hán → Việt', icon: BookA },
              { id: 'vi-to-hanzi', label: 'Việt → Hán', icon: Languages },
              { id: 'listen-to-hanzi', label: 'Nghe → Hán', icon: Headphones },
            ] as const
          ).map((mode) => {
            const Icon = mode.icon;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => setSubMode(mode.id)}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                  subMode === mode.id
                    ? 'bg-[var(--accent)] text-white shadow-xs'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                }`}
              >
                <Icon size={13} strokeWidth={1.75} />
                <span>{mode.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <TopicFilterBar />

      {/* Score & Combo HUD */}
      <div className="flex items-center justify-between rounded-2xl kawaii-card px-4 py-3">
        <div className="flex items-center gap-4 text-xs sm:text-sm font-bold">
          <span className="text-[var(--text-muted)]">
            Câu <strong className="text-[var(--text-main)]">{currentIdx + 1}</strong>/{questions.length}
          </span>
          <span className="text-[var(--accent)]">Điểm: {score}</span>
        </div>

        <div
          className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-extrabold ${
            combo >= 3
              ? 'bg-gradient-to-r from-pink-500 to-fuchsia-500 text-white'
              : 'bg-[var(--accent-soft)] text-[var(--accent-text)]'
          }`}
        >
          <Flame size={14} strokeWidth={1.75} />
          <span>Combo {combo} (x{multiplier})</span>
        </div>
      </div>

      {/* Question Card */}
      <div className="mx-auto max-w-2xl rounded-[2rem] kawaii-card p-5 sm:p-8 space-y-5">
        <div className="flex flex-col items-center text-center space-y-2.5 py-1">
          {subMode === 'hanzi-to-vi' && (
            <>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Chọn nghĩa Tiếng Việt đúng
              </span>
              <HanziDisplay
                hanzi={target.hanzi}
                tones={target.tones}
                colorize={colorizeTones}
                className="text-6xl"
              />
              <p className="text-xl font-extrabold text-[var(--accent)]">{target.pinyin}</p>
              <AudioButton text={target.hanzi} showSlowOption label="Nghe phát âm" />
            </>
          )}

          {subMode === 'vi-to-hanzi' && (
            <>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Chọn Hán tự & Pinyin tương ứng
              </span>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-[var(--text-main)]">
                {target.vietnamese}
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Gợi ý Hán Việt: <strong className="text-[var(--text-main)]">{target.hanViet}</strong>
              </p>
            </>
          )}

          {subMode === 'listen-to-hanzi' && (
            <>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Nghe âm thanh và chọn từ đúng
              </span>
              <div className="py-2">
                <AudioButton text={target.hanzi} size="lg" showSlowOption label="Phát lại âm thanh" />
              </div>
              <p className="text-xs text-[var(--text-muted)]">
                Gợi ý nghĩa: <strong className="text-[var(--text-main)]">{target.vietnamese}</strong>
              </p>
            </>
          )}
        </div>

        {/* Options */}
        <div className="grid gap-2.5 sm:grid-cols-2">
          {options.map((opt) => {
            const isSelected = selectedId === opt.id;
            const isTarget = opt.id === target.id;
            const revealed = selectedId !== null;

            let cardStyle =
              'border-[var(--border-card)] bg-[var(--bg-soft)] hover:border-[var(--border-strong)]';
            if (revealed) {
              if (isTarget) {
                cardStyle = 'border-emerald-500 bg-emerald-500/15 ring-1 ring-emerald-500';
              } else if (isSelected && !isTarget) {
                cardStyle = 'border-rose-500 bg-rose-500/15';
              } else {
                cardStyle = 'border-[var(--border-card)] bg-[var(--bg-soft)] opacity-50';
              }
            }

            return (
              <motion.button
                key={opt.id}
                type="button"
                whileTap={revealed ? undefined : { scale: 0.97 }}
                disabled={revealed}
                onClick={() => handleSelectOption(opt)}
                className={`flex items-center justify-between rounded-2xl border-2 p-4 text-left transition-all cursor-pointer disabled:cursor-default ${cardStyle}`}
              >
                <div>
                  {subMode === 'hanzi-to-vi' ? (
                    <>
                      <p className="text-sm sm:text-base font-extrabold text-[var(--text-main)]">{opt.vietnamese}</p>
                      <p className="text-xs text-[var(--text-muted)]">Hán Việt: {opt.hanViet}</p>
                    </>
                  ) : (
                    <>
                      <p className="font-hanzi text-2xl font-bold text-[var(--text-main)]">
                        {opt.hanzi}
                      </p>
                      <p className="text-xs font-bold text-[var(--accent)]">{opt.pinyin}</p>
                    </>
                  )}
                </div>

                {revealed && isTarget ? (
                  <CheckCircle2 size={20} strokeWidth={2} className="shrink-0 text-emerald-500" />
                ) : null}
                {revealed && isSelected && !isTarget ? (
                  <XCircle size={20} strokeWidth={2} className="shrink-0 text-rose-500" />
                ) : null}
              </motion.button>
            );
          })}
        </div>

        {selectedId !== null ? (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-pink-500 to-fuchsia-500 px-5 py-3.5 text-white shadow-md">
            <div className="text-xs sm:text-sm font-medium">
              <span className="font-hanzi font-extrabold text-white mr-2 text-base">{target.hanzi}</span>
              <span className="text-pink-100 mr-2">({target.pinyin})</span>
              <span className="font-bold">= {target.vietnamese}</span>
            </div>
            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={handleNext}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs sm:text-sm font-extrabold text-pink-600 hover:bg-pink-50 cursor-pointer"
            >
              <span>{currentIdx + 1 >= questions.length ? 'Xem kết quả' : 'Câu tiếp'}</span>
              <ArrowRight size={15} strokeWidth={2} />
            </motion.button>
          </div>
        ) : null}
      </div>
    </div>
  );
}

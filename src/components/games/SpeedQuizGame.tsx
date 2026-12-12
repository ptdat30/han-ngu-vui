import { useCallback, useEffect, useMemo, useState } from 'react';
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

// Step-by-step plan:
// 1. Build 10 randomized questions from selectedTopic (fallback to full pool for distractors if needed).
// 2. Support 3 sub-modes: Hanzi->Vietnamese, Vietnamese->Hanzi, and Audio->Hanzi.
// 3. Track combo multiplier, score, accuracy, and update Zustand XP & bestQuizScore upon completion.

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
      <div className="mx-auto max-w-xl rounded-3xl border border-stone-200 bg-white p-8 text-center shadow-xs space-y-6">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
          <Trophy size={32} strokeWidth={1.5} />
        </div>
        <div>
          <p className="font-hanzi text-lg font-bold text-red-700">太棒了！</p>
          <h2 className="mt-1 text-2xl font-extrabold text-stone-900">
            Hoàn thành vòng Trắc Nghiệm!
          </h2>
          <p className="mt-1 text-sm text-stone-500">
            Bạn đã trả lời đúng {correctCount}/{questions.length} câu ({accuracy}%).
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-2xl bg-[#FAF7F2] p-4">
            <p className="text-2xl font-extrabold text-stone-900">{score}</p>
            <p className="text-xs text-stone-500">Tổng điểm</p>
          </div>
          <div className="rounded-2xl bg-[#FAF7F2] p-4">
            <p className="text-2xl font-extrabold text-teal-700">{accuracy}%</p>
            <p className="text-xs text-stone-500">Độ chính xác</p>
          </div>
          <div className="rounded-2xl bg-amber-50 p-4">
            <p className="text-2xl font-extrabold text-amber-700">+{earnedXp}</p>
            <p className="text-xs text-amber-800">XP thưởng</p>
          </div>
        </div>

        <button
          type="button"
          onClick={startNewRound}
          className="inline-flex items-center gap-2 rounded-xl bg-red-700 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-red-800 cursor-pointer"
        >
          <RotateCcw size={17} strokeWidth={1.5} />
          <span>Chơi vòng mới</span>
        </button>
      </div>
    );
  }

  if (!currentQuestion) return null;

  const { target, options } = currentQuestion;
  const multiplier = combo >= 5 ? 3 : combo >= 3 ? 2 : 1;

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-12">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">
            Trắc Nghiệm Tốc Độ <span className="font-hanzi text-red-700">极速测验</span>
          </h1>
          <p className="text-sm text-stone-500">
            Trả lời liên tiếp đúng để kích hoạt chuỗi Combo x2 và x3 điểm thưởng!
          </p>
        </div>

        {/* Sub-mode switcher */}
        <div className="inline-flex rounded-xl border border-stone-200 bg-white p-1">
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
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  subMode === mode.id
                    ? 'bg-stone-900 text-white'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <Icon size={14} strokeWidth={1.5} />
                <span>{mode.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <TopicFilterBar />

      {/* Score & Progress HUD */}
      <div className="flex items-center justify-between rounded-2xl border border-stone-200 bg-white px-5 py-3">
        <div className="flex items-center gap-4 text-sm">
          <span className="font-semibold text-stone-600">
            Câu <strong className="text-stone-900">{currentIdx + 1}</strong>/{questions.length}
          </span>
          <span className="font-bold text-red-700">Điểm: {score}</span>
        </div>

        <div className="flex items-center gap-2">
          <div
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${
              combo >= 3
                ? 'bg-amber-100 text-amber-800'
                : 'bg-stone-100 text-stone-600'
            }`}
          >
            <Flame size={14} strokeWidth={1.5} className={combo >= 3 ? 'text-amber-600' : ''} />
            <span>Combo {combo} (x{multiplier})</span>
          </div>
        </div>
      </div>

      {/* Question Card */}
      <div className="mx-auto max-w-2xl rounded-3xl border border-stone-200 bg-white p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex flex-col items-center text-center space-y-3 py-2">
          {subMode === 'hanzi-to-vi' && (
            <>
              <span className="text-xs font-semibold uppercase tracking-wider text-stone-400">
                Chọn nghĩa Tiếng Việt đúng
              </span>
              <HanziDisplay
                hanzi={target.hanzi}
                tones={target.tones}
                colorize={colorizeTones}
                className="text-6xl"
              />
              <p className="text-xl font-semibold text-red-700">{target.pinyin}</p>
              <AudioButton text={target.hanzi} showSlowOption label="Nghe phát âm" />
            </>
          )}

          {subMode === 'vi-to-hanzi' && (
            <>
              <span className="text-xs font-semibold uppercase tracking-wider text-stone-400">
                Chọn Hán tự & Pinyin tương ứng
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-stone-900">
                {target.vietnamese}
              </h2>
              <p className="text-xs text-stone-500">
                Gợi ý âm Hán Việt: <strong className="text-stone-700">{target.hanViet}</strong>
              </p>
            </>
          )}

          {subMode === 'listen-to-hanzi' && (
            <>
              <span className="text-xs font-semibold uppercase tracking-wider text-stone-400">
                Nghe âm thanh và chọn từ đúng
              </span>
              <div className="py-3">
                <AudioButton text={target.hanzi} size="lg" showSlowOption label="Phát lại âm thanh" />
              </div>
              <p className="text-xs text-stone-500">
                Gợi ý nghĩa: <strong className="text-stone-700">{target.vietnamese}</strong>
              </p>
            </>
          )}
        </div>

        {/* 4 Options */}
        <div className="grid gap-3 sm:grid-cols-2">
          {options.map((opt) => {
            const isSelected = selectedId === opt.id;
            const isTarget = opt.id === target.id;
            const revealed = selectedId !== null;

            let cardStyle =
              'border-stone-200 bg-[#FAF7F2]/60 hover:border-red-300 hover:bg-white';
            if (revealed) {
              if (isTarget) {
                cardStyle = 'border-teal-500 bg-teal-50 text-teal-900 ring-1 ring-teal-500';
              } else if (isSelected && !isTarget) {
                cardStyle = 'border-red-400 bg-red-50 text-red-900';
              } else {
                cardStyle = 'border-stone-200 bg-stone-50 opacity-55';
              }
            }

            return (
              <button
                key={opt.id}
                type="button"
                disabled={revealed}
                onClick={() => handleSelectOption(opt)}
                className={`flex items-center justify-between rounded-2xl border p-4 text-left transition-all cursor-pointer disabled:cursor-default ${cardStyle}`}
              >
                <div>
                  {subMode === 'hanzi-to-vi' ? (
                    <>
                      <p className="text-base font-bold text-stone-900">{opt.vietnamese}</p>
                      <p className="text-xs text-stone-500">Hán Việt: {opt.hanViet}</p>
                    </>
                  ) : (
                    <>
                      <p className="font-hanzi text-2xl font-bold text-stone-900">
                        {opt.hanzi}
                      </p>
                      <p className="text-xs font-semibold text-red-700">{opt.pinyin}</p>
                    </>
                  )}
                </div>

                {revealed && isTarget ? (
                  <CheckCircle2 size={20} strokeWidth={1.5} className="shrink-0 text-teal-600" />
                ) : null}
                {revealed && isSelected && !isTarget ? (
                  <XCircle size={20} strokeWidth={1.5} className="shrink-0 text-red-600" />
                ) : null}
              </button>
            );
          })}
        </div>

        {/* Feedback & Next */}
        {selectedId !== null ? (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl bg-stone-900 px-5 py-3.5 text-white">
            <div className="text-xs sm:text-sm">
              <span className="font-hanzi font-bold text-amber-300 mr-2">{target.hanzi}</span>
              <span className="text-stone-300 mr-2">({target.pinyin})</span>
              <span className="font-semibold">= {target.vietnamese}</span>
            </div>
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-red-500 cursor-pointer"
            >
              <span>{currentIdx + 1 >= questions.length ? 'Xem kết quả' : 'Câu tiếp theo'}</span>
              <ArrowRight size={16} strokeWidth={1.5} />
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}

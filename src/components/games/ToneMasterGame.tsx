import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, XCircle, RotateCcw, Trophy } from 'lucide-react';
import { TONE_QUESTIONS } from '../../data/challenges';
import { useLearningStore } from '../../store/useLearningStore';
import { TONE_STYLES } from '../../utils/toneColors';
import { AudioButton } from '../common/AudioButton';
import { speakChinese } from '../../utils/speech';

const ROUND_LENGTH = 10;

function pickToneRound() {
  return [...TONE_QUESTIONS]
    .sort(() => Math.random() - 0.5)
    .slice(0, ROUND_LENGTH);
}

export function ToneMasterGame() {
  const addXp = useLearningStore((s) => s.addXp);

  const [questions, setQuestions] = useState(() => pickToneRound());
  const [index, setIndex] = useState(0);
  const [selectedTone, setSelectedTone] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);

  const current = questions[index];

  useEffect(() => {
    if (current && !finished) {
      speakChinese(current.hanzi, false);
    }
  }, [current, finished]);

  const handleRestart = () => {
    setQuestions(pickToneRound());
    setIndex(0);
    setSelectedTone(null);
    setCorrectCount(0);
    setFinished(false);
  };

  const handlePickTone = (tone: 1 | 2 | 3 | 4) => {
    if (selectedTone !== null || !current) return;
    setSelectedTone(tone);
    if (tone === current.correctTone) {
      setCorrectCount((c) => c + 1);
      addXp(8);
    }
  };

  const handleNext = () => {
    if (index + 1 >= questions.length) {
      setFinished(true);
      addXp(20);
      return;
    }
    setIndex((i) => i + 1);
    setSelectedTone(null);
  };

  if (finished) {
    const pct = Math.round((correctCount / questions.length) * 100);
    return (
      <div className="mx-auto max-w-lg rounded-[2rem] kawaii-card p-8 text-center space-y-5">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-pink-500 to-fuchsia-500 text-white shadow-md">
          <Trophy size={30} strokeWidth={1.75} />
        </div>
        <div>
          <p className="font-hanzi text-lg font-bold text-[var(--accent)]">声调大师！</p>
          <h2 className="mt-1 text-2xl font-extrabold text-[var(--text-main)]">
            Hoàn thành luyện 4 Thanh Điệu!
          </h2>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Bạn nhận diện đúng <strong className="text-[var(--text-main)]">{correctCount}/{questions.length}</strong> thanh điệu ({pct}%).
          </p>
        </div>
        <motion.button
          type="button"
          whileTap={{ scale: 0.95 }}
          onClick={handleRestart}
          className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-pink-500 to-fuchsia-500 px-6 py-3 text-sm font-bold text-white shadow-md cursor-pointer"
        >
          <RotateCcw size={16} strokeWidth={1.75} />
          <span>Luyện vòng mới</span>
        </motion.button>
      </div>
    );
  }

  if (!current) return null;

  const isCorrect = selectedTone === current.correctTone;

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-[var(--text-main)]">
          Luyện 4 Thanh Điệu <span className="font-hanzi text-[var(--accent)]">声调大师</span>
        </h1>
        <p className="text-xs sm:text-sm text-[var(--text-muted)]">
          Nghe phát âm và chọn đúng Thanh 1, 2, 3 hoặc 4 theo biểu đồ cao độ.
        </p>
      </div>

      <div className="flex items-center justify-between text-xs font-bold text-[var(--text-muted)]">
        <span>
          Câu <strong className="text-[var(--text-main)]">{index + 1}</strong> / {questions.length}
        </span>
        <span className="text-emerald-500">Đúng: {correctCount}</span>
      </div>

      <div className="rounded-[2rem] kawaii-card p-5 sm:p-8 text-center space-y-5">
        <div className="space-y-1.5">
          <p className="font-hanzi text-7xl font-bold text-[var(--text-main)]">{current.hanzi}</p>
          <p className="text-xl font-extrabold text-[var(--text-muted)]">
            {selectedTone !== null ? (
              <span className={TONE_STYLES[current.correctTone].textClass}>
                {current.correctPinyin}
              </span>
            ) : (
              <span>{current.basePinyin} (?)</span>
            )}
          </p>
          <p className="text-sm font-bold text-[var(--text-main)]">
            {current.vietnamese}{' '}
            <span className="font-normal text-[var(--text-muted)]">· Hán Việt: {current.hanViet}</span>
          </p>
        </div>

        <div className="flex justify-center">
          <AudioButton text={current.hanzi} size="lg" showSlowOption label="Nghe phát âm" />
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 pt-1">
          {([1, 2, 3, 4] as const).map((tone) => {
            const style = TONE_STYLES[tone];
            const revealed = selectedTone !== null;
            const isTarget = tone === current.correctTone;
            const isPicked = tone === selectedTone;

            let btnStyle = 'border-[var(--border-card)] bg-[var(--bg-soft)] hover:border-[var(--border-strong)]';
            if (revealed) {
              if (isTarget) {
                btnStyle = 'border-emerald-500 bg-emerald-500/15 ring-2 ring-emerald-400/40';
              } else if (isPicked && !isTarget) {
                btnStyle = 'border-rose-500 bg-rose-500/15';
              } else {
                btnStyle = 'border-[var(--border-card)] bg-[var(--bg-soft)] opacity-45';
              }
            }

            return (
              <motion.button
                key={tone}
                type="button"
                whileTap={revealed ? undefined : { scale: 0.95 }}
                disabled={revealed}
                onClick={() => handlePickTone(tone)}
                className={`flex flex-col items-center rounded-2xl border-2 p-3.5 transition-all cursor-pointer disabled:cursor-default ${btnStyle}`}
              >
                <svg viewBox="0 0 60 48" className="h-9 w-12 overflow-visible">
                  <path
                    d={style.contourPath}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                    className={style.textClass}
                  />
                </svg>
                <span className={`mt-1 text-sm sm:text-base font-extrabold ${style.textClass}`}>
                  {style.shortLabel} ({style.mark})
                </span>
                <span className="mt-0.5 text-[10px] text-[var(--text-muted)]">
                  {tone === 1 && 'Ngang cao'}
                  {tone === 2 && 'Đi lên'}
                  {tone === 3 && 'Xuống rồi lên'}
                  {tone === 4 && 'Xuống mạnh'}
                </span>
              </motion.button>
            );
          })}
        </div>

        {selectedTone !== null ? (
          <div
            className={`flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 text-xs sm:text-sm ${
              isCorrect
                ? 'bg-emerald-500/12 border-emerald-400/40 text-[var(--text-main)]'
                : 'bg-rose-500/12 border-rose-400/40 text-[var(--text-main)]'
            }`}
          >
            <div className="inline-flex items-center gap-2 font-bold">
              {isCorrect ? (
                <CheckCircle2 size={18} strokeWidth={2} className="text-emerald-500 shrink-0" />
              ) : (
                <XCircle size={18} strokeWidth={2} className="text-rose-500 shrink-0" />
              )}
              <span>
                {isCorrect ? 'Chính xác! ' : 'Chưa đúng. '}
                Đáp án: <strong>{current.hanzi} ({current.correctPinyin})</strong>
              </span>
            </div>
            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={handleNext}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-bold text-white cursor-pointer"
            >
              <span>Tiếp theo</span>
              <ArrowRight size={14} strokeWidth={2} />
            </motion.button>
          </div>
        ) : null}
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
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
      <div className="mx-auto max-w-lg rounded-3xl border border-stone-200 bg-white p-8 text-center shadow-xs space-y-5">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-700">
          <Trophy size={32} strokeWidth={1.5} />
        </div>
        <div>
          <p className="font-hanzi text-lg font-bold text-indigo-700">声调大师！</p>
          <h2 className="mt-1 text-2xl font-extrabold text-stone-900">
            Hoàn thành luyện 4 Thanh Điệu!
          </h2>
          <p className="mt-1 text-sm text-stone-500">
            Bạn nhận diện chính xác <strong className="text-stone-900">{correctCount}/{questions.length}</strong> thanh điệu ({pct}%).
          </p>
        </div>
        <button
          type="button"
          onClick={handleRestart}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-700 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-800 cursor-pointer"
        >
          <RotateCcw size={16} strokeWidth={1.5} />
          <span>Luyện vòng mới</span>
        </button>
      </div>
    );
  }

  if (!current) return null;

  const isCorrect = selectedTone === current.correctTone;

  return (
    <div className="mx-auto max-w-3xl space-y-6 pb-12">
      <div>
        <h1 className="text-2xl font-bold text-stone-900">
          Luyện 4 Thanh Điệu <span className="font-hanzi text-red-700">声调大师</span>
        </h1>
        <p className="text-sm text-stone-500">
          Nghe phát âm và chọn đúng thanh điệu (1, 2, 3 hoặc 4). Thanh điệu quyết định nghĩa của từ trong tiếng Trung!
        </p>
      </div>

      {/* Progress */}
      <div className="flex items-center justify-between text-xs font-semibold text-stone-500">
        <span>
          Câu <strong className="text-stone-900">{index + 1}</strong> / {questions.length}
        </span>
        <span className="text-teal-700">Đúng: {correctCount}</span>
      </div>

      {/* Prompt Card */}
      <div className="rounded-3xl border border-stone-200 bg-white p-6 sm:p-8 text-center shadow-xs space-y-5">
        <div className="space-y-2">
          <p className="font-hanzi text-7xl font-bold text-stone-900">{current.hanzi}</p>
          <p className="text-xl font-bold text-stone-400">
            {selectedTone !== null ? (
              <span className={TONE_STYLES[current.correctTone].textClass}>
                {current.correctPinyin}
              </span>
            ) : (
              <span>{current.basePinyin} (?)</span>
            )}
          </p>
          <p className="text-sm font-semibold text-stone-700">
            {current.vietnamese}{' '}
            <span className="font-normal text-stone-400">· Hán Việt: {current.hanViet}</span>
          </p>
        </div>

        <div className="flex justify-center">
          <AudioButton text={current.hanzi} size="lg" showSlowOption label="Nghe phát âm" />
        </div>

        {/* 4 Tone Buttons with SVG Pitch Contours */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 pt-2">
          {([1, 2, 3, 4] as const).map((tone) => {
            const style = TONE_STYLES[tone];
            const revealed = selectedTone !== null;
            const isTarget = tone === current.correctTone;
            const isPicked = tone === selectedTone;

            let btnStyle = 'border-stone-200 bg-[#FAF7F2] hover:border-stone-400 hover:bg-white';
            if (revealed) {
              if (isTarget) {
                btnStyle = 'border-teal-500 bg-teal-50 ring-2 ring-teal-400/50';
              } else if (isPicked && !isTarget) {
                btnStyle = 'border-red-400 bg-red-50';
              } else {
                btnStyle = 'border-stone-200 bg-stone-50 opacity-50';
              }
            }

            return (
              <button
                key={tone}
                type="button"
                disabled={revealed}
                onClick={() => handlePickTone(tone)}
                className={`flex flex-col items-center rounded-2xl border p-4 transition-all cursor-pointer disabled:cursor-default ${btnStyle}`}
              >
                <svg viewBox="0 0 60 48" className="h-10 w-14 overflow-visible">
                  <path
                    d={style.contourPath}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="4"
                    strokeLinecap="round"
                    className={style.textClass}
                  />
                </svg>
                <span className={`mt-1 text-base font-extrabold ${style.textClass}`}>
                  {style.shortLabel} ({style.mark})
                </span>
                <span className="mt-0.5 text-[11px] text-stone-500">
                  {tone === 1 && 'Ngang cao'}
                  {tone === 2 && 'Đi lên'}
                  {tone === 3 && 'Xuống rồi lên'}
                  {tone === 4 && 'Xuống mạnh'}
                </span>
              </button>
            );
          })}
        </div>

        {selectedTone !== null ? (
          <div
            className={`flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl px-5 py-3.5 text-sm ${
              isCorrect
                ? 'bg-teal-50 border border-teal-200 text-teal-900'
                : 'bg-red-50 border border-red-200 text-red-900'
            }`}
          >
            <div className="inline-flex items-center gap-2 font-semibold">
              {isCorrect ? (
                <CheckCircle2 size={18} strokeWidth={1.5} className="text-teal-600" />
              ) : (
                <XCircle size={18} strokeWidth={1.5} className="text-red-600" />
              )}
              <span>
                {isCorrect ? 'Chính xác! ' : 'Chưa đúng. '}
                Đáp án: <strong>{current.hanzi} ({current.correctPinyin})</strong> —{' '}
                {TONE_STYLES[current.correctTone].label}
              </span>
            </div>
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-stone-900 px-4 py-2 text-xs font-semibold text-white hover:bg-stone-800 cursor-pointer"
            >
              <span>Tiếp theo</span>
              <ArrowRight size={15} strokeWidth={1.5} />
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}

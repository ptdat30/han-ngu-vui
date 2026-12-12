import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  RotateCcw,
  ArrowRight,
  Keyboard,
  Puzzle,
  Sparkles,
} from 'lucide-react';
import { SENTENCE_CHALLENGES } from '../../data/challenges';
import { VOCABULARY } from '../../data/vocabulary';
import { useLearningStore } from '../../store/useLearningStore';
import { AudioButton } from '../common/AudioButton';
import { HanziDisplay } from '../common/HanziDisplay';
import { speakChinese } from '../../utils/speech';

type BuilderTab = 'sentence' | 'pinyin-type';

interface TokenItem {
  id: string;
  hanzi: string;
  pinyin: string;
}

export function SentenceBuilderGame() {
  const [tab, setTab] = useState<BuilderTab>('sentence');
  const addXp = useLearningStore((s) => s.addXp);
  const colorizeTones = useLearningStore((s) => s.colorizeTones);

  // --- Sentence Builder State ---
  const [sentenceIdx, setSentenceIdx] = useState(0);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [sentenceResult, setSentenceResult] = useState<'idle' | 'correct' | 'wrong'>('idle');

  const currentSentence = SENTENCE_CHALLENGES[sentenceIdx % SENTENCE_CHALLENGES.length];

  const scrambledTokens = useMemo<TokenItem[]>(() => {
    const items = currentSentence.hanziTokens.map((hanzi, i) => ({
      id: `${currentSentence.id}-${i}`,
      hanzi,
      pinyin: currentSentence.pinyinTokens[i],
    }));
    // Deterministic-ish shuffle that ensures it isn't trivially identical when length > 1
    return [...items].sort((a, b) => {
      const hashA = a.hanzi.charCodeAt(0) * 17 + a.id.length;
      const hashB = b.hanzi.charCodeAt(0) * 17 + b.id.length;
      return hashA - hashB;
    });
  }, [currentSentence]);

  const selectedTokens = selectedIds
    .map((id) => scrambledTokens.find((t) => t.id === id))
    .filter((t): t is TokenItem => Boolean(t));

  const availableTokens = scrambledTokens.filter((t) => !selectedIds.includes(t.id));

  const handleCheckSentence = () => {
    const built = selectedTokens.map((t) => t.hanzi).join('');
    if (built === currentSentence.fullHanzi) {
      setSentenceResult('correct');
      addXp(20);
      speakChinese(currentSentence.fullHanzi, false);
    } else {
      setSentenceResult('wrong');
    }
  };

  const handleNextSentence = () => {
    setSentenceIdx((prev) => (prev + 1) % SENTENCE_CHALLENGES.length);
    setSelectedIds([]);
    setSentenceResult('idle');
  };

  // --- Pinyin Typing State ---
  const [pinyinIdx, setPinyinIdx] = useState(0);
  const [typedInput, setTypedInput] = useState('');
  const [pinyinStatus, setPinyinStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');

  const pinyinWord = VOCABULARY[pinyinIdx % VOCABULARY.length];

  const handleCheckPinyin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!typedInput.trim()) return;

    const clean = (str: string) =>
      str
        .trim()
        .toLowerCase()
        .replace(/['’\s]+/g, '');

    const userClean = clean(typedInput);
    const isMatch =
      userClean === clean(pinyinWord.pinyinPlain) ||
      userClean === clean(pinyinWord.pinyin);

    if (isMatch) {
      setPinyinStatus('correct');
      addXp(15);
      speakChinese(pinyinWord.hanzi, false);
    } else {
      setPinyinStatus('wrong');
    }
  };

  const handleNextPinyinWord = () => {
    setPinyinIdx((prev) => (prev + 1) % VOCABULARY.length);
    setTypedInput('');
    setPinyinStatus('idle');
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 pb-12">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">
            Ghép Câu & Gõ Pinyin <span className="font-hanzi text-red-700">趣味造句</span>
          </h1>
          <p className="text-sm text-stone-500">
            Luyện cấu trúc câu giao tiếp thực tế và rèn phản xạ gõ Pinyin chuẩn xác.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-stone-200 bg-white p-1">
          <button
            type="button"
            onClick={() => setTab('sentence')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              tab === 'sentence'
                ? 'bg-stone-900 text-white'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Puzzle size={14} strokeWidth={1.5} />
            <span>Ghép Câu</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('pinyin-type')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              tab === 'pinyin-type'
                ? 'bg-stone-900 text-white'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Keyboard size={14} strokeWidth={1.5} />
            <span>Gõ Pinyin</span>
          </button>
        </div>
      </div>

      {tab === 'sentence' ? (
        <div className="rounded-3xl border border-stone-200 bg-white p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex items-center justify-between text-xs font-semibold text-stone-500">
            <span>
              Câu {sentenceIdx + 1} / {SENTENCE_CHALLENGES.length} ·{' '}
              <strong className="text-red-700">Boya 1 — Bài {currentSentence.lessonNumber}</strong>
            </span>
            <AudioButton text={currentSentence.fullHanzi} size="sm" label="Nghe gợi ý" />
          </div>

          <div className="rounded-2xl bg-[#FAF7F2] p-5 text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-400">
              Dịch sang tiếng Trung
            </p>
            <h2 className="mt-1.5 text-xl sm:text-2xl font-extrabold text-stone-900">
              “{currentSentence.vietnamese}”
            </h2>
          </div>

          {/* Drop Zone */}
          <div className="min-h-[84px] rounded-2xl border-2 border-dashed border-stone-200 bg-stone-50/60 p-3 flex flex-wrap items-center gap-2">
            {selectedTokens.length === 0 ? (
              <span className="mx-auto text-xs text-stone-400">
                Nhấn vào các thẻ từ bên dưới theo đúng thứ tự câu...
              </span>
            ) : (
              selectedTokens.map((token) => (
                <button
                  key={token.id}
                  type="button"
                  onClick={() => {
                    if (sentenceResult === 'correct') return;
                    setSelectedIds((prev) => prev.filter((id) => id !== token.id));
                    setSentenceResult('idle');
                  }}
                  className="flex flex-col items-center rounded-xl border border-red-300 bg-white px-3.5 py-2 shadow-2xs transition-transform hover:scale-95 cursor-pointer"
                >
                  <span className="font-hanzi text-xl font-bold text-stone-900">
                    {token.hanzi}
                  </span>
                  <span className="text-[11px] font-medium text-red-700">{token.pinyin}</span>
                </button>
              ))
            )}
          </div>

          {/* Available Word Bank */}
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {availableTokens.map((token) => (
              <button
                key={token.id}
                type="button"
                onClick={() => {
                  setSelectedIds((prev) => [...prev, token.id]);
                  setSentenceResult('idle');
                }}
                className="flex flex-col items-center rounded-xl border border-stone-200 bg-white px-4 py-2.5 shadow-2xs transition-all hover:border-red-300 hover:-translate-y-0.5 cursor-pointer"
              >
                <span className="font-hanzi text-xl font-bold text-stone-900">
                  {token.hanzi}
                </span>
                <span className="text-[11px] font-medium text-stone-500">{token.pinyin}</span>
              </button>
            ))}
          </div>

          {/* Result Feedback */}
          {sentenceResult === 'correct' ? (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl border border-teal-200 bg-teal-50 p-4 text-teal-900">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 size={20} strokeWidth={1.5} className="text-teal-600 shrink-0" />
                <div className="text-sm">
                  <p className="font-bold">Chính xác! (+20 XP)</p>
                  <p className="text-xs text-teal-800">
                    <span className="font-hanzi font-semibold">{currentSentence.fullHanzi}</span> —{' '}
                    {currentSentence.fullPinyin}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleNextSentence}
                className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800 cursor-pointer"
              >
                <span>Câu tiếp theo</span>
                <ArrowRight size={15} strokeWidth={1.5} />
              </button>
            </div>
          ) : null}

          {sentenceResult === 'wrong' ? (
            <div className="flex items-center justify-between rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
              <span className="inline-flex items-center gap-2 font-medium">
                <XCircle size={18} strokeWidth={1.5} />
                Thứ tự chưa chính xác, hãy thử sắp xếp lại nhé!
              </span>
              <button
                type="button"
                onClick={() => {
                  setSelectedIds([]);
                  setSentenceResult('idle');
                }}
                className="inline-flex items-center gap-1 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-red-700 border border-red-200 cursor-pointer"
              >
                <RotateCcw size={13} strokeWidth={1.5} />
                Xếp lại
              </button>
            </div>
          ) : null}

          {sentenceResult !== 'correct' ? (
            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={() => {
                  setSelectedIds([]);
                  setSentenceResult('idle');
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 px-4 py-2.5 text-xs font-semibold text-stone-600 hover:bg-stone-50 cursor-pointer"
              >
                <RotateCcw size={15} strokeWidth={1.5} />
                <span>Làm mới</span>
              </button>

              <button
                type="button"
                disabled={availableTokens.length > 0}
                onClick={handleCheckSentence}
                className="inline-flex items-center gap-2 rounded-xl bg-red-700 px-6 py-2.5 text-sm font-semibold text-white shadow-xs transition-all hover:bg-red-800 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                <Sparkles size={16} strokeWidth={1.5} />
                <span>Kiểm tra câu</span>
              </button>
            </div>
          ) : null}
        </div>
      ) : (
        /* PINYIN TYPING MODE */
        <div className="rounded-3xl border border-stone-200 bg-white p-6 sm:p-8 shadow-xs space-y-6 text-center">
          <div className="flex items-center justify-between text-xs font-semibold text-stone-500">
            <span>
              Từ {pinyinIdx + 1} / {VOCABULARY.length}
            </span>
            <AudioButton text={pinyinWord.hanzi} size="sm" showSlowOption label="Nghe" />
          </div>

          <div className="space-y-2 py-2">
            <HanziDisplay
              hanzi={pinyinWord.hanzi}
              tones={pinyinWord.tones}
              colorize={colorizeTones}
              className="text-6xl"
            />
            <p className="text-xl font-bold text-stone-900">{pinyinWord.vietnamese}</p>
            <p className="text-xs text-stone-500">
              Âm Hán Việt: <strong className="text-stone-700">{pinyinWord.hanViet}</strong>
            </p>
          </div>

          <form onSubmit={handleCheckPinyin} className="mx-auto max-w-md space-y-3">
            <input
              type="text"
              value={typedInput}
              onChange={(e) => {
                setTypedInput(e.target.value);
                setPinyinStatus('idle');
              }}
              placeholder="Gõ Pinyin (không cần dấu, VD: ni hao)..."
              className="w-full rounded-2xl border border-stone-300 bg-[#FAF7F2] px-4 py-3.5 text-center text-lg font-semibold text-stone-900 placeholder:text-stone-400 focus:border-red-500 focus:bg-white focus:outline-none"
            />

            {pinyinStatus === 'correct' ? (
              <div className="flex items-center justify-between rounded-2xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm text-teal-900">
                <span className="inline-flex items-center gap-1.5 font-bold">
                  <CheckCircle2 size={18} strokeWidth={1.5} className="text-teal-600" />
                  Đúng rồi! {pinyinWord.pinyin} (+15 XP)
                </span>
                <button
                  type="button"
                  onClick={handleNextPinyinWord}
                  className="inline-flex items-center gap-1 rounded-xl bg-teal-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-teal-800 cursor-pointer"
                >
                  Từ tiếp <ArrowRight size={14} strokeWidth={1.5} />
                </button>
              </div>
            ) : null}

            {pinyinStatus === 'wrong' ? (
              <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                Chưa đúng! Gợi ý đáp án:{' '}
                <strong className="text-red-900">{pinyinWord.pinyin}</strong> (hoặc{' '}
                <code className="rounded bg-white px-1.5 py-0.5">{pinyinWord.pinyinPlain}</code>)
              </div>
            ) : null}

            <div className="flex items-center justify-center gap-2 pt-1">
              <button
                type="submit"
                className="rounded-xl bg-red-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-red-800 cursor-pointer"
              >
                Kiểm tra
              </button>
              <button
                type="button"
                onClick={handleNextPinyinWord}
                className="rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm font-semibold text-stone-600 hover:bg-stone-50 cursor-pointer"
              >
                Bỏ qua
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

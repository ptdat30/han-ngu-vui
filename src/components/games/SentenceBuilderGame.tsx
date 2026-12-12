import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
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
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[var(--text-main)]">
            Ghép Câu & Gõ Pinyin <span className="font-hanzi text-[var(--accent)]">趣味造句</span>
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-muted)]">
            Luyện cấu trúc câu chuẩn Boya 1 và phản xạ gõ Pinyin nhanh nhạy.
          </p>
        </div>

        <div className="inline-flex rounded-full border border-[var(--border-card)] bg-[var(--bg-card)] p-1 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setTab('sentence')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer ${
              tab === 'sentence'
                ? 'bg-[var(--accent)] text-white shadow-xs'
                : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
            }`}
          >
            <Puzzle size={13} strokeWidth={1.75} />
            <span>Ghép Câu</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('pinyin-type')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-all cursor-pointer ${
              tab === 'pinyin-type'
                ? 'bg-[var(--accent)] text-white shadow-xs'
                : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
            }`}
          >
            <Keyboard size={13} strokeWidth={1.75} />
            <span>Gõ Pinyin</span>
          </button>
        </div>
      </div>

      {tab === 'sentence' ? (
        <div className="rounded-[2rem] kawaii-card p-5 sm:p-8 space-y-5">
          <div className="flex items-center justify-between text-xs font-bold text-[var(--text-muted)]">
            <span>
              Câu {sentenceIdx + 1} / {SENTENCE_CHALLENGES.length} ·{' '}
              <strong className="text-[var(--accent)]">Boya 1 — Bài {currentSentence.lessonNumber}</strong>
            </span>
            <AudioButton text={currentSentence.fullHanzi} size="sm" label="Nghe gợi ý" />
          </div>

          <div className="rounded-2xl kawaii-soft p-4 sm:p-5 text-center">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Dịch sang tiếng Trung
            </p>
            <h2 className="mt-1 text-lg sm:text-2xl font-extrabold text-[var(--text-main)]">
              “{currentSentence.vietnamese}”
            </h2>
          </div>

          {/* Drop Zone */}
          <div className="min-h-[82px] rounded-2xl border-2 border-dashed border-[var(--border-strong)] bg-[var(--bg-soft)] p-3 flex flex-wrap items-center gap-2">
            {selectedTokens.length === 0 ? (
              <span className="mx-auto text-xs text-[var(--text-muted)]">
                Chạm vào các thẻ từ bên dưới theo đúng thứ tự câu...
              </span>
            ) : (
              selectedTokens.map((token) => (
                <motion.button
                  key={token.id}
                  type="button"
                  whileTap={{ scale: 0.92 }}
                  onClick={() => {
                    if (sentenceResult === 'correct') return;
                    setSelectedIds((prev) => prev.filter((id) => id !== token.id));
                    setSentenceResult('idle');
                  }}
                  className="flex flex-col items-center rounded-2xl border-2 border-[var(--accent)] bg-[var(--bg-card)] px-3.5 py-2 shadow-2xs cursor-pointer"
                >
                  <span className="font-hanzi text-lg sm:text-xl font-bold text-[var(--text-main)]">
                    {token.hanzi}
                  </span>
                  <span className="text-[10px] font-bold text-[var(--accent)]">{token.pinyin}</span>
                </motion.button>
              ))
            )}
          </div>

          {/* Word Bank */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            {availableTokens.map((token) => (
              <motion.button
                key={token.id}
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={() => {
                  setSelectedIds((prev) => [...prev, token.id]);
                  setSentenceResult('idle');
                }}
                className="flex flex-col items-center rounded-2xl border border-[var(--border-card)] bg-[var(--bg-card)] px-3.5 py-2 shadow-2xs hover:border-[var(--border-strong)] cursor-pointer"
              >
                <span className="font-hanzi text-lg sm:text-xl font-bold text-[var(--text-main)]">
                  {token.hanzi}
                </span>
                <span className="text-[10px] font-semibold text-[var(--text-muted)]">{token.pinyin}</span>
              </motion.button>
            ))}
          </div>

          {sentenceResult === 'correct' ? (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl border border-emerald-400/40 bg-emerald-500/12 p-4">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 size={20} strokeWidth={2} className="text-emerald-500 shrink-0" />
                <div className="text-sm">
                  <p className="font-extrabold text-[var(--text-main)]">Chính xác! (+20 XP)</p>
                  <p className="text-xs text-[var(--text-muted)]">
                    <span className="font-hanzi font-bold text-[var(--text-main)]">{currentSentence.fullHanzi}</span> —{' '}
                    {currentSentence.fullPinyin}
                  </p>
                </div>
              </div>
              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={handleNextSentence}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-pink-500 to-fuchsia-500 px-4 py-2 text-xs font-bold text-white cursor-pointer"
              >
                <span>Câu tiếp</span>
                <ArrowRight size={14} strokeWidth={2} />
              </motion.button>
            </div>
          ) : null}

          {sentenceResult === 'wrong' ? (
            <div className="flex items-center justify-between rounded-2xl border border-rose-400/40 bg-rose-500/12 p-4 text-xs sm:text-sm text-[var(--text-main)]">
              <span className="inline-flex items-center gap-2 font-bold">
                <XCircle size={18} strokeWidth={2} className="text-rose-500" />
                Thứ tự chưa chuẩn, thử xếp lại nhé!
              </span>
              <button
                type="button"
                onClick={() => {
                  setSelectedIds([]);
                  setSentenceResult('idle');
                }}
                className="inline-flex items-center gap-1 rounded-xl bg-[var(--bg-card)] px-3 py-1.5 text-xs font-bold text-[var(--accent)] border border-[var(--border-card)] cursor-pointer"
              >
                <RotateCcw size={13} strokeWidth={1.75} />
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
                className="inline-flex items-center gap-1.5 rounded-2xl border border-[var(--border-card)] bg-[var(--bg-soft)] px-4 py-2.5 text-xs font-bold text-[var(--text-muted)] cursor-pointer"
              >
                <RotateCcw size={14} strokeWidth={1.75} />
                <span>Làm mới</span>
              </button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                disabled={availableTokens.length > 0}
                onClick={handleCheckSentence}
                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-pink-500 to-fuchsia-500 px-6 py-2.5 text-sm font-bold text-white shadow-md disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                <Sparkles size={15} strokeWidth={1.75} />
                <span>Kiểm tra câu</span>
              </motion.button>
            </div>
          ) : null}
        </div>
      ) : (
        <div className="rounded-[2rem] kawaii-card p-5 sm:p-8 space-y-5 text-center">
          <div className="flex items-center justify-between text-xs font-bold text-[var(--text-muted)]">
            <span>
              Từ {pinyinIdx + 1} / {VOCABULARY.length}
            </span>
            <AudioButton text={pinyinWord.hanzi} size="sm" showSlowOption label="Nghe" />
          </div>

          <div className="space-y-2 py-1">
            <HanziDisplay
              hanzi={pinyinWord.hanzi}
              tones={pinyinWord.tones}
              colorize={colorizeTones}
              className="text-6xl"
            />
            <p className="text-xl font-extrabold text-[var(--text-main)]">{pinyinWord.vietnamese}</p>
            <p className="text-xs text-[var(--text-muted)]">
              Hán Việt: <strong className="text-[var(--text-main)]">{pinyinWord.hanViet}</strong>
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
              className="w-full rounded-2xl border-2 border-[var(--border-card)] bg-[var(--bg-soft)] px-4 py-3.5 text-center text-base sm:text-lg font-bold text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
            />

            {pinyinStatus === 'correct' ? (
              <div className="flex items-center justify-between rounded-2xl border border-emerald-400/40 bg-emerald-500/12 px-4 py-3 text-sm">
                <span className="inline-flex items-center gap-1.5 font-extrabold text-[var(--text-main)]">
                  <CheckCircle2 size={18} strokeWidth={2} className="text-emerald-500" />
                  Đúng rồi! {pinyinWord.pinyin} (+15 XP)
                </span>
                <button
                  type="button"
                  onClick={handleNextPinyinWord}
                  className="inline-flex items-center gap-1 rounded-xl bg-[var(--accent)] px-3.5 py-1.5 text-xs font-bold text-white cursor-pointer"
                >
                  Từ tiếp <ArrowRight size={13} strokeWidth={2} />
                </button>
              </div>
            ) : null}

            {pinyinStatus === 'wrong' ? (
              <div className="rounded-2xl border border-rose-400/40 bg-rose-500/12 px-4 py-3 text-xs sm:text-sm text-[var(--text-main)]">
                Chưa đúng! Đáp án:{' '}
                <strong className="text-[var(--accent)]">{pinyinWord.pinyin}</strong> (hoặc{' '}
                <code className="rounded bg-[var(--bg-card)] px-1.5 py-0.5">{pinyinWord.pinyinPlain}</code>)
              </div>
            ) : null}

            <div className="flex items-center justify-center gap-2 pt-1">
              <motion.button
                type="submit"
                whileTap={{ scale: 0.95 }}
                className="rounded-2xl bg-gradient-to-r from-pink-500 to-fuchsia-500 px-6 py-2.5 text-sm font-bold text-white shadow-md cursor-pointer"
              >
                Kiểm tra
              </motion.button>
              <button
                type="button"
                onClick={handleNextPinyinWord}
                className="rounded-2xl border border-[var(--border-card)] bg-[var(--bg-soft)] px-4 py-2.5 text-sm font-bold text-[var(--text-muted)] cursor-pointer"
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

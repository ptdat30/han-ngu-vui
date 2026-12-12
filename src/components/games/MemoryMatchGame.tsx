import { useCallback, useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Clock, RotateCcw, Trophy, Sparkles } from 'lucide-react';
import { VOCABULARY } from '../../data/vocabulary';
import { useLearningStore } from '../../store/useLearningStore';
import { TopicFilterBar } from '../common/TopicFilterBar';
import { speakChinese } from '../../utils/speech';

type MatchPairMode = 'hanzi-vi' | 'hanzi-pinyin';

interface MatchTile {
  uid: string;
  wordId: string;
  kind: 'hanzi' | 'meaning';
  primaryText: string;
  subText?: string;
  hanziForSpeech: string;
}

const PAIRS_COUNT = 6;

function buildTiles(
  pool: typeof VOCABULARY,
  pairMode: MatchPairMode
): MatchTile[] {
  const source = pool.length >= PAIRS_COUNT ? pool : VOCABULARY;
  const picked = [...source]
    .sort(() => Math.random() - 0.5)
    .slice(0, PAIRS_COUNT);

  const tiles: MatchTile[] = picked.flatMap((word) => [
    {
      uid: `${word.id}-hanzi`,
      wordId: word.id,
      kind: 'hanzi',
      primaryText: word.hanzi,
      subText: pairMode === 'hanzi-vi' ? word.pinyin : undefined,
      hanziForSpeech: word.hanzi,
    },
    {
      uid: `${word.id}-meaning`,
      wordId: word.id,
      kind: 'meaning',
      primaryText: pairMode === 'hanzi-vi' ? word.vietnamese : word.pinyin,
      subText: pairMode === 'hanzi-pinyin' ? word.vietnamese : word.hanViet,
      hanziForSpeech: word.hanzi,
    },
  ]);

  return tiles.sort(() => Math.random() - 0.5);
}

export function MemoryMatchGame() {
  const selectedTopic = useLearningStore((s) => s.selectedTopic);
  const addXp = useLearningStore((s) => s.addXp);
  const updateBestMatchTime = useLearningStore((s) => s.updateBestMatchTime);

  const [pairMode, setPairMode] = useState<MatchPairMode>('hanzi-vi');
  const [tiles, setTiles] = useState<MatchTile[]>([]);
  const [selectedUids, setSelectedUids] = useState<string[]>([]);
  const [matchedWordIds, setMatchedWordIds] = useState<string[]>([]);
  const [wrongUids, setWrongUids] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);

  const topicPool = useMemo(
    () =>
      selectedTopic === 'all'
        ? VOCABULARY
        : VOCABULARY.filter((w) => w.category === selectedTopic),
    [selectedTopic]
  );

  const initGame = useCallback(() => {
    setTiles(buildTiles(topicPool, pairMode));
    setSelectedUids([]);
    setMatchedWordIds([]);
    setWrongUids([]);
    setMoves(0);
    setElapsedSec(0);
    setIsCompleted(false);
  }, [topicPool, pairMode]);

  useEffect(() => {
    initGame();
  }, [initGame]);

  useEffect(() => {
    if (isCompleted) return undefined;
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isCompleted]);

  const handleTileClick = (tile: MatchTile) => {
    if (isCompleted) return;
    if (matchedWordIds.includes(tile.wordId)) return;
    if (selectedUids.includes(tile.uid)) {
      setSelectedUids([]);
      return;
    }
    if (wrongUids.length > 0) return;

    if (tile.kind === 'hanzi') {
      speakChinese(tile.hanziForSpeech, false);
    }

    if (selectedUids.length === 0) {
      setSelectedUids([tile.uid]);
      return;
    }

    const firstTile = tiles.find((t) => t.uid === selectedUids[0]);
    if (!firstTile) return;

    setMoves((m) => m + 1);

    if (firstTile.wordId === tile.wordId && firstTile.kind !== tile.kind) {
      const nextMatched = [...matchedWordIds, tile.wordId];
      setMatchedWordIds(nextMatched);
      setSelectedUids([]);
      speakChinese(tile.hanziForSpeech, false);

      if (nextMatched.length === PAIRS_COUNT) {
        setIsCompleted(true);
        addXp(30);
        updateBestMatchTime(elapsedSec);
      }
    } else {
      setWrongUids([firstTile.uid, tile.uid]);
      window.setTimeout(() => {
        setWrongUids([]);
        setSelectedUids([]);
      }, 550);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[var(--text-main)]">
            Ghép Đôi Thần Tốc <span className="font-hanzi text-[var(--accent)]">汉字配对</span>
          </h1>
          <p className="text-xs sm:text-sm text-[var(--text-muted)]">
            Chạm hai thẻ tương ứng để ghép cặp. Thẻ Hán tự sẽ tự động phát âm!
          </p>
        </div>

        <div className="inline-flex rounded-full border border-[var(--border-card)] bg-[var(--bg-card)] p-1 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setPairMode('hanzi-vi')}
            className={`rounded-full px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
              pairMode === 'hanzi-vi'
                ? 'bg-[var(--accent)] text-white shadow-xs'
                : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
            }`}
          >
            Hán tự ↔ Việt
          </button>
          <button
            type="button"
            onClick={() => setPairMode('hanzi-pinyin')}
            className={`rounded-full px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
              pairMode === 'hanzi-pinyin'
                ? 'bg-[var(--accent)] text-white shadow-xs'
                : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
            }`}
          >
            Hán tự ↔ Pinyin
          </button>
        </div>
      </div>

      <TopicFilterBar />

      {/* Stats */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl kawaii-card px-4 py-3">
        <div className="flex items-center gap-4 text-xs sm:text-sm font-bold text-[var(--text-main)]">
          <span className="inline-flex items-center gap-1 text-[var(--accent)]">
            <Clock size={15} strokeWidth={1.75} />
            {elapsedSec}s
          </span>
          <span className="text-[var(--text-muted)]">Lượt: {moves}</span>
          <span className="text-emerald-500">
            {matchedWordIds.length}/{PAIRS_COUNT} cặp
          </span>
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          onClick={initGame}
          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-card)] bg-[var(--bg-soft)] px-3 py-1.5 text-xs font-bold text-[var(--text-main)] hover:border-[var(--border-strong)] cursor-pointer"
        >
          <RotateCcw size={13} strokeWidth={1.75} />
          <span>Chơi lại</span>
        </motion.button>
      </div>

      {isCompleted ? (
        <div className="mx-auto max-w-lg rounded-[2rem] kawaii-card p-8 text-center space-y-5">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-pink-500 to-fuchsia-500 text-white shadow-md">
            <Trophy size={30} strokeWidth={1.75} />
          </div>
          <div>
            <p className="font-hanzi text-lg font-bold text-[var(--accent)]">完成配对！</p>
            <h2 className="mt-1 text-2xl font-extrabold text-[var(--text-main)]">
              Xuất sắc! Đã ghép xong bảng!
            </h2>
            <p className="mt-1 text-sm text-[var(--text-muted)]">
              Thời gian: <strong className="text-[var(--text-main)]">{elapsedSec} giây</strong> · Số lượt:{' '}
              <strong className="text-[var(--text-main)]">{moves}</strong>
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-4 py-1.5 text-sm font-extrabold text-[var(--accent-text)]">
            <Sparkles size={15} strokeWidth={1.75} />
            <span>+30 XP</span>
          </div>
          <div>
            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={initGame}
              className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-pink-500 to-fuchsia-500 px-6 py-3 text-sm font-bold text-white shadow-md cursor-pointer"
            >
              <RotateCcw size={16} strokeWidth={1.75} />
              <span>Chơi ván mới</span>
            </motion.button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
          {tiles.map((tile) => {
            const isMatched = matchedWordIds.includes(tile.wordId);
            const isSelected = selectedUids.includes(tile.uid);
            const isWrong = wrongUids.includes(tile.uid);

            let tileClass =
              'kawaii-card hover:border-[var(--border-strong)] hover:-translate-y-0.5';
            if (isMatched) {
              tileClass =
                'border-emerald-400/50 bg-emerald-500/10 opacity-40 scale-95 cursor-default';
            } else if (isWrong) {
              tileClass = 'border-rose-500 bg-rose-500/15 ring-2 ring-rose-400/50';
            } else if (isSelected) {
              tileClass =
                'border-[var(--accent)] bg-[var(--accent-soft)] ring-2 ring-pink-400/40 -translate-y-0.5';
            }

            return (
              <motion.button
                key={tile.uid}
                type="button"
                whileTap={isMatched ? undefined : { scale: 0.95 }}
                disabled={isMatched}
                onClick={() => handleTileClick(tile)}
                className={`flex min-h-[104px] sm:min-h-[116px] flex-col items-center justify-center rounded-3xl border-2 p-3.5 text-center transition-all cursor-pointer ${tileClass}`}
              >
                <span
                  className={
                    tile.kind === 'hanzi'
                      ? 'font-hanzi text-2xl sm:text-3xl font-bold text-[var(--text-main)]'
                      : 'text-xs sm:text-sm font-extrabold text-[var(--text-main)]'
                  }
                >
                  {tile.primaryText}
                </span>
                {tile.subText ? (
                  <span className="mt-1 text-[11px] font-medium text-[var(--text-muted)]">
                    {tile.subText}
                  </span>
                ) : null}
              </motion.button>
            );
          })}
        </div>
      )}
    </div>
  );
}

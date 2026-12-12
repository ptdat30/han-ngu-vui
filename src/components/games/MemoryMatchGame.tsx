import { useCallback, useEffect, useMemo, useState } from 'react';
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

// Step-by-step plan:
// 1. Pick 6 words from selectedTopic and create 12 shuffled tiles (6 Hanzi + 6 Vietnamese or Pinyin).
// 2. Allow clicking two tiles to check if they share wordId and differ in kind.
// 3. Track elapsed seconds, moves, matched pairs; reward XP and record bestMatchTimeSec on completion.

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
    <div className="mx-auto max-w-4xl space-y-6 pb-12">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">
            Ghép Đôi Thần Tốc <span className="font-hanzi text-red-700">汉字配对</span>
          </h1>
          <p className="text-sm text-stone-500">
            Chọn hai thẻ tương ứng để ghép cặp. Nhấn thẻ Hán tự sẽ tự động đọc phát âm!
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-stone-200 bg-white p-1">
          <button
            type="button"
            onClick={() => setPairMode('hanzi-vi')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              pairMode === 'hanzi-vi'
                ? 'bg-stone-900 text-white'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Hán tự ↔ Tiếng Việt
          </button>
          <button
            type="button"
            onClick={() => setPairMode('hanzi-pinyin')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              pairMode === 'hanzi-pinyin'
                ? 'bg-stone-900 text-white'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Hán tự ↔ Pinyin
          </button>
        </div>
      </div>

      <TopicFilterBar />

      {/* Stats Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-stone-200 bg-white px-5 py-3">
        <div className="flex items-center gap-5 text-sm font-semibold text-stone-700">
          <span className="inline-flex items-center gap-1.5 text-red-700">
            <Clock size={16} strokeWidth={1.5} />
            {elapsedSec} giây
          </span>
          <span>Lượt ghép: {moves}</span>
          <span className="text-teal-700">
            Đã ghép: {matchedWordIds.length}/{PAIRS_COUNT}
          </span>
        </div>

        <button
          type="button"
          onClick={initGame}
          className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-[#FAF7F2] px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-200/70 cursor-pointer"
        >
          <RotateCcw size={14} strokeWidth={1.5} />
          <span>Chơi lại</span>
        </button>
      </div>

      {/* Board or Victory */}
      {isCompleted ? (
        <div className="mx-auto max-w-lg rounded-3xl border border-teal-200 bg-white p-8 text-center shadow-xs space-y-5">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-teal-100 text-teal-700">
            <Trophy size={32} strokeWidth={1.5} />
          </div>
          <div>
            <p className="font-hanzi text-lg font-bold text-teal-700">完成配对！</p>
            <h2 className="mt-1 text-2xl font-extrabold text-stone-900">
              Xuất sắc! Bạn đã ghép xong bảng!
            </h2>
            <p className="mt-1 text-sm text-stone-500">
              Thời gian: <strong className="text-stone-900">{elapsedSec} giây</strong> · Số lượt:{' '}
              <strong className="text-stone-900">{moves}</strong>
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-4 py-1.5 text-sm font-bold text-amber-700">
            <Sparkles size={16} strokeWidth={1.5} />
            <span>+30 XP</span>
          </div>
          <div>
            <button
              type="button"
              onClick={initGame}
              className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-6 py-3 text-sm font-semibold text-white hover:bg-teal-800 cursor-pointer"
            >
              <RotateCcw size={16} strokeWidth={1.5} />
              <span>Chơi ván mới</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {tiles.map((tile) => {
            const isMatched = matchedWordIds.includes(tile.wordId);
            const isSelected = selectedUids.includes(tile.uid);
            const isWrong = wrongUids.includes(tile.uid);

            let tileClass =
              'border-stone-200 bg-white hover:border-red-300 hover:-translate-y-0.5 hover:shadow-sm';
            if (isMatched) {
              tileClass =
                'border-teal-200 bg-teal-50/60 opacity-45 scale-95 cursor-default';
            } else if (isWrong) {
              tileClass = 'border-red-500 bg-red-50 ring-2 ring-red-300';
            } else if (isSelected) {
              tileClass =
                'border-red-600 bg-red-50/70 ring-2 ring-red-500/40 -translate-y-0.5';
            }

            return (
              <button
                key={tile.uid}
                type="button"
                disabled={isMatched}
                onClick={() => handleTileClick(tile)}
                className={`flex min-h-[112px] flex-col items-center justify-center rounded-2xl border p-4 text-center transition-all cursor-pointer ${tileClass}`}
              >
                <span
                  className={
                    tile.kind === 'hanzi'
                      ? 'font-hanzi text-3xl font-bold text-stone-900'
                      : 'text-sm sm:text-base font-bold text-stone-800'
                  }
                >
                  {tile.primaryText}
                </span>
                {tile.subText ? (
                  <span className="mt-1.5 text-xs font-medium text-stone-400">
                    {tile.subText}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

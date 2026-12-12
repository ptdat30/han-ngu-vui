import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Eraser,
  Eye,
  EyeOff,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import { VOCABULARY } from '../../data/vocabulary';
import { useLearningStore } from '../../store/useLearningStore';
import { AudioButton } from '../common/AudioButton';
import { TopicFilterBar } from '../common/TopicFilterBar';

// Step-by-step plan:
// 1. Extract individual Hanzi characters with their parent word context from selectedTopic.
// 2. Render an interactive HTML5 Canvas over a traditional Mi-zi-ge (米字格) calligraphy grid.
// 3. Support smooth pointer drawing (mouse & touch), toggleable ghost guide, clear canvas, and XP reward.

interface WritingCharItem {
  char: string;
  wordHanzi: string;
  pinyin: string;
  vietnamese: string;
  hanViet: string;
}

export function HanziWritingGame() {
  const selectedTopic = useLearningStore((s) => s.selectedTopic);
  const addXp = useLearningStore((s) => s.addXp);

  const [charIndex, setCharIndex] = useState(0);
  const [showGhost, setShowGhost] = useState(true);
  const [inkColor, setInkColor] = useState<'#1C1917' | '#B91C1C'>('#1C1917');
  const [strokeCount, setStrokeCount] = useState(0);
  const [completedToast, setCompletedToast] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);

  const characters = useMemo<WritingCharItem[]>(() => {
    const filtered =
      selectedTopic === 'all'
        ? VOCABULARY
        : VOCABULARY.filter((w) => w.category === selectedTopic);

    const seen = new Set<string>();
    const list: WritingCharItem[] = [];

    for (const word of filtered) {
      for (const char of Array.from(word.hanzi)) {
        if (!seen.has(char)) {
          seen.add(char);
          list.push({
            char,
            wordHanzi: word.hanzi,
            pinyin: word.pinyin,
            vietnamese: word.vietnamese,
            hanViet: word.hanViet,
          });
        }
      }
    }
    return list;
  }, [selectedTopic]);

  const safeIndex = characters.length > 0 ? charIndex % characters.length : 0;
  const current = characters[safeIndex];

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setStrokeCount(0);
    setCompletedToast(false);
  };

  useEffect(() => {
    setCharIndex(0);
    clearCanvas();
  }, [selectedTopic]);

  useEffect(() => {
    clearCanvas();
  }, [safeIndex]);

  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    const { x, y } = getPoint(e);

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = inkColor;
    ctx.lineWidth = 14;
    setStrokeCount((c) => c + 1);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { x, y } = getPoint(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    isDrawingRef.current = false;
  };

  const handleFinishChar = () => {
    if (strokeCount === 0) return;
    addXp(10);
    setCompletedToast(true);
    window.setTimeout(() => {
      setCharIndex((prev) => (prev + 1) % characters.length);
    }, 650);
  };

  if (!current) return null;

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-12">
      <div>
        <h1 className="text-2xl font-bold text-stone-900">
          Tập Viết Hán Tự <span className="font-hanzi text-red-700">汉字书写</span>
        </h1>
        <p className="text-sm text-stone-500">
          Tô theo nét mờ trên khung ô chữ Mễ (米字格) bằng chuột hoặc cảm ứng để ghi nhớ cấu trúc chữ Hán.
        </p>
      </div>

      <TopicFilterBar />

      <div className="grid gap-6 md:grid-cols-12 items-start">
        {/* Left: Calligraphy Canvas */}
        <div className="md:col-span-7 flex flex-col items-center space-y-4">
          <div className="relative w-full max-w-[360px] aspect-square overflow-hidden rounded-3xl border-2 border-red-200 shadow-sm mizige-grid select-none">
            {/* Faint Ghost Guide Character */}
            {showGhost ? (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <span className="font-hanzi-serif text-[230px] leading-none text-stone-300/60">
                  {current.char}
                </span>
              </div>
            ) : null}

            <canvas
              ref={canvasRef}
              width={400}
              height={400}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
              className="relative z-10 h-full w-full touch-none cursor-crosshair"
            />

            {completedToast ? (
              <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center bg-teal-900/20 backdrop-blur-[1px]">
                <div className="inline-flex items-center gap-2 rounded-2xl bg-teal-700 px-4 py-2.5 text-sm font-bold text-white shadow-lg">
                  <CheckCircle2 size={18} strokeWidth={1.5} />
                  <span>Tuyệt vời! +10 XP</span>
                </div>
              </div>
            ) : null}
          </div>

          {/* Canvas Toolbar */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={clearCanvas}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50 cursor-pointer"
            >
              <Eraser size={15} strokeWidth={1.5} />
              <span>Xóa bảng</span>
            </button>

            <button
              type="button"
              onClick={() => setShowGhost((g) => !g)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50 cursor-pointer"
            >
              {showGhost ? <Eye size={15} strokeWidth={1.5} /> : <EyeOff size={15} strokeWidth={1.5} />}
              <span>{showGhost ? 'Ẩn chữ mẫu' : 'Hiện chữ mẫu'}</span>
            </button>

            <div className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-2.5 py-1.5">
              <button
                type="button"
                onClick={() => setInkColor('#1C1917')}
                title="Mực đen truyền thống"
                className={`h-5 w-5 rounded-full bg-stone-900 cursor-pointer ${
                  inkColor === '#1C1917' ? 'ring-2 ring-offset-2 ring-stone-900' : ''
                }`}
              />
              <button
                type="button"
                onClick={() => setInkColor('#B91C1C')}
                title="Mực son đỏ"
                className={`h-5 w-5 rounded-full bg-red-700 cursor-pointer ${
                  inkColor === '#B91C1C' ? 'ring-2 ring-offset-2 ring-red-700' : ''
                }`}
              />
            </div>
          </div>
        </div>

        {/* Right: Character Info & Navigation */}
        <div className="md:col-span-5 rounded-3xl border border-stone-200 bg-white p-6 shadow-xs space-y-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-stone-400">
              Chữ {safeIndex + 1} / {characters.length}
            </span>
            <AudioButton text={current.wordHanzi} size="sm" showSlowOption label="Nghe" />
          </div>

          <div className="space-y-1">
            <div className="flex items-baseline gap-3">
              <span className="font-hanzi-serif text-5xl font-bold text-stone-900">
                {current.char}
              </span>
              <span className="text-lg font-bold text-red-700">{current.pinyin}</span>
            </div>
            <p className="text-sm text-stone-500">
              Trong từ: <strong className="font-hanzi text-stone-900 text-base">{current.wordHanzi}</strong>
            </p>
            <p className="text-lg font-extrabold text-stone-900">{current.vietnamese}</p>
            <p className="text-xs text-stone-500">
              Âm Hán Việt: <strong className="text-stone-700">{current.hanViet}</strong>
            </p>
          </div>

          <div className="rounded-2xl bg-[#FAF7F2] p-3.5 text-xs text-stone-600 space-y-1">
            <p className="font-bold text-stone-800">Mẹo viết chữ Hán chuẩn:</p>
            <p>• Ngang trước, sổ sau (先横后竖)</p>
            <p>• Phẩy trước, mác sau (先撇后捺)</p>
            <p>• Trên trước, dưới sau — Trái trước, phải sau</p>
          </div>

          <button
            type="button"
            disabled={strokeCount === 0}
            onClick={handleFinishChar}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-3 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            <Sparkles size={16} strokeWidth={1.5} />
            <span>Hoàn thành chữ này (+10 XP)</span>
          </button>

          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={() =>
                setCharIndex((prev) => (prev - 1 + characters.length) % characters.length)
              }
              className="inline-flex items-center gap-1 rounded-xl border border-stone-200 px-3.5 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50 cursor-pointer"
            >
              <ChevronLeft size={16} strokeWidth={1.5} />
              Chữ trước
            </button>

            <button
              type="button"
              onClick={() => setCharIndex((prev) => (prev + 1) % characters.length)}
              className="inline-flex items-center gap-1 rounded-xl border border-stone-200 px-3.5 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50 cursor-pointer"
            >
              Chữ sau
              <ChevronRight size={16} strokeWidth={1.5} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

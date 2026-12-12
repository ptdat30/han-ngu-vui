import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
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
  const [inkColor, setInkColor] = useState<'#4A192C' | '#EC4899' | '#9333EA'>('#EC4899');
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
    ctx.lineWidth = 15;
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
    <div className="mx-auto max-w-4xl space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-[var(--text-main)]">
          Tập Viết Hán Tự <span className="font-hanzi text-[var(--accent)]">汉字书写</span>
        </h1>
        <p className="text-xs sm:text-sm text-[var(--text-muted)]">
          Tô theo nét mờ trên khung ô chữ Mễ (米字格) bằng ngón tay hoặc chuột.
        </p>
      </div>

      <TopicFilterBar />

      <div className="grid gap-5 md:grid-cols-12 items-start">
        <div className="md:col-span-7 flex flex-col items-center space-y-3.5">
          <div className="relative w-full max-w-[340px] aspect-square overflow-hidden rounded-[2rem] border-2 border-[var(--border-strong)] shadow-md mizige-grid select-none">
            {showGhost ? (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <span className="font-hanzi-serif text-[220px] leading-none text-pink-300/45">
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
              <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center bg-pink-500/20 backdrop-blur-[1px]">
                <div className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-pink-500 to-fuchsia-500 px-4 py-2.5 text-sm font-extrabold text-white shadow-lg">
                  <CheckCircle2 size={18} strokeWidth={2} />
                  <span>Tuyệt vời! +10 XP</span>
                </div>
              </div>
            ) : null}
          </div>

          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-center gap-2">
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={clearCanvas}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-card)] bg-[var(--bg-card)] px-3.5 py-2 text-xs font-bold text-[var(--text-main)] cursor-pointer"
            >
              <Eraser size={14} strokeWidth={1.75} />
              <span>Xóa bảng</span>
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={() => setShowGhost((g) => !g)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-card)] bg-[var(--bg-card)] px-3.5 py-2 text-xs font-bold text-[var(--text-main)] cursor-pointer"
            >
              {showGhost ? <Eye size={14} strokeWidth={1.75} /> : <EyeOff size={14} strokeWidth={1.75} />}
              <span>{showGhost ? 'Ẩn chữ mẫu' : 'Hiện chữ mẫu'}</span>
            </motion.button>

            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-card)] bg-[var(--bg-card)] px-3 py-1.5">
              <button
                type="button"
                onClick={() => setInkColor('#EC4899')}
                title="Mực hồng Kitty"
                className={`h-5 w-5 rounded-full bg-pink-500 cursor-pointer ${
                  inkColor === '#EC4899' ? 'ring-2 ring-offset-2 ring-pink-500' : ''
                }`}
              />
              <button
                type="button"
                onClick={() => setInkColor('#9333EA')}
                title="Mực tím Kuromi"
                className={`h-5 w-5 rounded-full bg-purple-600 cursor-pointer ${
                  inkColor === '#9333EA' ? 'ring-2 ring-offset-2 ring-purple-600' : ''
                }`}
              />
              <button
                type="button"
                onClick={() => setInkColor('#4A192C')}
                title="Mực đậm"
                className={`h-5 w-5 rounded-full bg-[#4A192C] cursor-pointer ${
                  inkColor === '#4A192C' ? 'ring-2 ring-offset-2 ring-[#4A192C]' : ''
                }`}
              />
            </div>
          </div>
        </div>

        <div className="md:col-span-5 rounded-[2rem] kawaii-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[var(--text-muted)]">
              Chữ {safeIndex + 1} / {characters.length}
            </span>
            <AudioButton text={current.wordHanzi} size="sm" showSlowOption label="Nghe" />
          </div>

          <div className="space-y-1">
            <div className="flex items-baseline gap-3">
              <span className="font-hanzi-serif text-5xl font-bold text-[var(--text-main)]">
                {current.char}
              </span>
              <span className="text-lg font-extrabold text-[var(--accent)]">{current.pinyin}</span>
            </div>
            <p className="text-xs sm:text-sm text-[var(--text-muted)]">
              Trong từ: <strong className="font-hanzi text-[var(--text-main)] text-base">{current.wordHanzi}</strong>
            </p>
            <p className="text-lg font-extrabold text-[var(--text-main)]">{current.vietnamese}</p>
            <p className="text-xs text-[var(--text-muted)]">
              Hán Việt: <strong className="text-[var(--text-main)]">{current.hanViet}</strong>
            </p>
          </div>

          <div className="rounded-2xl kawaii-soft p-3.5 text-xs text-[var(--text-muted)] space-y-1">
            <p className="font-extrabold text-[var(--text-main)]">Quy tắc bút thuận:</p>
            <p>• Ngang trước, sổ sau (先横后竖)</p>
            <p>• Phẩy trước, mác sau (先撇后捺)</p>
            <p>• Trên trước, dưới sau — Trái trước, phải sau</p>
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            disabled={strokeCount === 0}
            onClick={handleFinishChar}
            className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-pink-500 to-fuchsia-500 px-4 py-3 text-sm font-bold text-white shadow-md disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            <Sparkles size={16} strokeWidth={1.75} />
            <span>Hoàn thành chữ này (+10 XP)</span>
          </motion.button>

          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={() =>
                setCharIndex((prev) => (prev - 1 + characters.length) % characters.length)
              }
              className="inline-flex items-center gap-1 rounded-2xl border border-[var(--border-card)] bg-[var(--bg-soft)] px-3.5 py-2 text-xs font-bold text-[var(--text-main)] cursor-pointer"
            >
              <ChevronLeft size={15} strokeWidth={2} />
              Chữ trước
            </button>

            <button
              type="button"
              onClick={() => setCharIndex((prev) => (prev + 1) % characters.length)}
              className="inline-flex items-center gap-1 rounded-2xl border border-[var(--border-card)] bg-[var(--bg-soft)] px-3.5 py-2 text-xs font-bold text-[var(--text-main)] cursor-pointer"
            >
              Chữ sau
              <ChevronRight size={15} strokeWidth={2} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

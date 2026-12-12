import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Cake, Fish, Lock, X } from 'lucide-react';
import { useLearningStore } from '../../store/useLearningStore';

interface CaPhotoItem {
  src: string;
  caption: string;
}

const CA_PHOTOS: CaPhotoItem[] = [
  { src: './ca/ca-1.jpg', caption: 'Cá đeo vòng hoa xanh siêu cưng 🌸' },
  { src: './ca/ca-6.jpg', caption: 'Ánh mắt tròn xoe đòi đồ chơi mới ✨' },
  { src: './ca/ca-3.jpg', caption: 'Ngồi ngoan bên bát hồng nè 💗' },
  { src: './ca/ca-4.jpg', caption: 'Nắm tay sen không chịu buông 🐾' },
  { src: './ca/ca-7.jpg', caption: 'Cuộn tròn ngủ trong ổ cào móng 😴' },
  { src: './ca/ca-5.jpg', caption: 'Ngáp một cái thật to rồi học bài tiếp! 🥱' },
  { src: './ca/ca-2.jpg', caption: 'Giờ ăn pate đến rồi 🐟' },
];

export function CaSecretGallery() {
  const lockCa = useLearningStore((s) => s.lockCa);
  const [activePhoto, setActivePhoto] = useState<CaPhotoItem | null>(null);

  return (
    <>
      <section className="rounded-[2rem] kawaii-card border-sky-300/80 p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 to-pink-400 text-white shadow-sm">
              <Fish size={20} strokeWidth={1.75} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-extrabold text-[var(--text-main)]">
                  Góc Bí Mật Của Em Mèo Cá 🐱
                </h2>
                <span className="inline-flex items-center gap-1 rounded-full bg-pink-100 px-2.5 py-0.5 text-[10px] font-extrabold text-pink-600">
                  <Cake size={11} strokeWidth={2} />
                  13/12
                </span>
              </div>
              <p className="text-xs text-[var(--text-muted)]">
                Meow~ Học chăm chỉ nha, em Cá cổ vũ bạn từng bài Boya nè! (Chạm ảnh để phóng to)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={lockCa}
            title="Khóa lại giao diện bí mật của Cá"
            className="inline-flex items-center gap-1 rounded-full border border-sky-200 bg-sky-50 px-3 py-1.5 text-[11px] font-bold text-sky-700 hover:bg-sky-100 cursor-pointer"
          >
            <Lock size={12} strokeWidth={2} />
            <span>Khóa lại</span>
          </button>
        </div>

        {/* Horizontal swipe strip on mobile, clean grid on desktop */}
        <div className="flex gap-3 overflow-x-auto pb-2 sm:grid sm:grid-cols-4 lg:grid-cols-7 sm:overflow-visible no-scrollbar">
          {CA_PHOTOS.map((photo, idx) => (
            <motion.button
              key={photo.src}
              type="button"
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setActivePhoto(photo)}
              className="group relative w-32 sm:w-auto shrink-0 overflow-hidden rounded-2xl border-2 border-sky-200 bg-sky-50 text-left shadow-2xs hover:border-pink-400 cursor-pointer"
            >
              <div className="aspect-square w-full overflow-hidden">
                <img
                  src={photo.src}
                  alt={photo.caption}
                  loading={idx < 3 ? 'eager' : 'lazy'}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <p className="p-2 text-[10px] font-bold text-[var(--text-main)] line-clamp-2 leading-snug">
                {photo.caption}
              </p>
            </motion.button>
          ))}
        </div>
      </section>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {activePhoto ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActivePhoto(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-md w-full overflow-hidden rounded-3xl bg-white shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setActivePhoto(null)}
                aria-label="Đóng ảnh"
                className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/70 cursor-pointer"
              >
                <X size={18} strokeWidth={2} />
              </button>
              <img
                src={activePhoto.src}
                alt={activePhoto.caption}
                className="w-full max-h-[70vh] object-contain bg-sky-50"
              />
              <div className="p-4 text-center">
                <p className="text-sm font-extrabold text-slate-800">{activePhoto.caption}</p>
                <p className="mt-0.5 text-xs font-semibold text-sky-600">
                  Em Mèo Cá · Sinh nhật 13/12 🎂🐟
                </p>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}

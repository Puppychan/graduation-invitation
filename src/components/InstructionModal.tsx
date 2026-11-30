import { useEffect, useState } from "react";
import { MdClose } from "react-icons/md";
import { TbArrowsLeftRight, TbRotate360, TbZoomInArea } from "react-icons/tb";

interface InstructionModalProps {
  isOpen: boolean;
  onClose: () => void;
}

// Candy-coloured tips, matching the torus rings and bubbles in the 3D scene.
const TIPS = [
  {
    title: "Drag to spin",
    text: "Turn the scene all the way around, a full 360°.",
    chip: "from-pink-300 to-rose-500",
    icon: <TbRotate360 />,
  },
  {
    title: "Scroll or pinch",
    text: "Zoom in and out, just a little, to peek closer.",
    chip: "from-violet-300 to-fuchsia-500",
    icon: <TbZoomInArea />,
  },
  {
    title: "Arrow keys or buttons",
    text: "Glide to the next or previous slide.",
    chip: "from-amber-200 to-orange-400",
    icon: <TbArrowsLeftRight />,
  },
];

export default function InstructionModal({ isOpen, onClose }: InstructionModalProps) {
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleEsc);
    return () => document.removeEventListener("keydown", handleEsc);
  }, [onClose]);

  // Decorations are lowest priority: mounted only after the card has settled
  const [showDecor, setShowDecor] = useState(false);
  useEffect(() => {
    if (!isOpen) {
      setShowDecor(false);
      return;
    }
    const timer = setTimeout(() => setShowDecor(true), 750);
    return () => clearTimeout(timer);
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="instructions-title"
      className="modal-overlay fixed inset-0 z-50 flex-center px-3 md:px-4
      bg-indigo-950/30 dark:bg-slate-950/55 backdrop-blur-md motion-safe:animate-overlay-in"
    >
      <div className="relative w-full max-w-lg md:max-w-xl motion-safe:animate-jelly-in">
        {/* Floating candy like the 3D scene: behind the glass, shown last */}
        {showDecor && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 z-0 motion-safe:animate-deco-in"
          >
            <span
              aria-hidden
              className="pointer-events-none absolute -top-7 -left-3 size-14 rounded-full
              border-10 border-pink-400 shadow-lg shadow-pink-500/40 will-change-transform motion-safe:animate-float-soft"
            />
            <span
              aria-hidden
              className="pointer-events-none absolute -bottom-6 -right-2 size-12 rounded-full
              border-9 border-violet-300 shadow-lg shadow-violet-500/40
              will-change-transform motion-safe:animate-float-soft [animation-delay:-3s]"
            />
            <span
              aria-hidden
              className="pointer-events-none absolute top-1/3 -right-5 size-7 rounded-full
              bg-[radial-gradient(circle_at_30%_30%,#fff,#bff5de_60%,#8fe3c0)]
              will-change-transform motion-safe:animate-float-soft [animation-delay:-1.5s]"
            />
            <span
              aria-hidden
              className="pointer-events-none absolute bottom-1/4 -left-5 size-6 rounded-full
              bg-[radial-gradient(circle_at_30%_30%,#fff,#ffe3a8_60%,#ffc27a)]
              will-change-transform motion-safe:animate-float-soft [animation-delay:-4.5s]"
            />
          </div>
        )}

        <div className="jelly-card relative z-10 px-5 py-9 md:px-9 md:py-10 max-h-[90vh] overflow-y-auto">
          {/* Close Button */}
          <button
            onClick={onClose}
            className="gummy absolute top-4 right-4 flex size-10 items-center justify-center
            rounded-full bg-white/60 dark:bg-white/15 text-fuchsia-700 dark:text-pink-100
            hover:bg-white/90 dark:hover:bg-white/25 shadow-sm
            focus-visible:outline-hidden focus-visible:ring-4 focus-visible:ring-pink-300/70"
            aria-label="Close"
          >
            <MdClose className="text-2xl" />
          </button>

          {/* Header */}
          <h2
            id="instructions-title"
            className="font-dreamy font-bold text-4xl md:text-5xl leading-tight mb-1 pr-10
            bg-linear-to-r from-orange-500 via-pink-500 to-fuchsia-600
            dark:from-orange-300 dark:via-pink-300 dark:to-fuchsia-300
            bg-clip-text text-transparent drop-shadow-[0_2px_12px_rgb(255_120_190/0.6)]"
          >
            How to explore
          </h2>
          <p className="font-dreamy font-semibold italic text-lg md:text-xl mb-7 text-fuchsia-900/80 dark:text-pink-100/80">
            Best enjoyed on a laptop or desktop.
          </p>

          {/* Instructions */}
          <ul className="space-y-3 md:space-y-4">
            {TIPS.map(({ title, text, chip, icon }) => (
              <li key={title} className="instruction-row">
                <div className={`instruction-icon-container bg-linear-to-br ${chip}`}>
                  {icon}
                </div>
                <div className="font-dreamy leading-snug text-left">
                  <p className="font-bold text-xl md:text-2xl">{title}</p>
                  <p className="font-semibold text-lg md:text-xl opacity-85">{text}</p>
                </div>
              </li>
            ))}
          </ul>

          {/* Dismiss button */}
          <button
            onClick={onClose}
            autoFocus
            className="gummy mt-8 w-full cursor-pointer rounded-full px-6 py-3 lg:py-3.5
            font-dreamy font-bold text-2xl text-white [text-shadow:0_1px_8px_rgb(170_50_120/0.6)]
            focus-visible:outline-hidden focus-visible:ring-0
            bg-linear-to-r from-orange-300 via-pink-400 to-fuchsia-500
            hover:from-amber-200 hover:via-pink-300 hover:to-violet-400
            shadow-lg shadow-pink-500/40 hover:shadow-xl hover:shadow-pink-400/60"
          >
            Let&apos;s Explore
          </button>
        </div>
      </div>
    </div>
  );
}

import { twMerge } from "tailwind-merge";
import { useTheme } from "../context/theme-context";

interface FallbackScreenProps {
  reason: "webgl" | "error";
}

// Plain-text invitation for browsers that cannot run the 3D scene.
export default function FallbackScreen({ reason }: FallbackScreenProps) {
  const { theme } = useTheme();
  return (
    <div
      className={twMerge(
        "w-screen h-app flex-center overflow-y-auto px-4 py-6 font-dreamy",
        theme.background
      )}
    >
      <div className="jelly-card w-full max-w-lg px-6 py-10 md:px-10 text-center">
        <h1 className="text-4xl md:text-5xl font-bold mb-2">You&apos;re invited!</h1>
        <p className="text-2xl font-semibold mb-6">Tran Mai Nhung&apos;s graduation</p>
        <ul className="text-xl md:text-2xl font-semibold space-y-1 mb-8">
          <li>Session 1 · April 14, 2025 · after 11 AM</li>
          <li>RMIT University, SGS Campus</li>
        </ul>
        <p className="text-lg opacity-80 mb-6">
          {reason === "webgl"
            ? "The 3D invitation needs WebGL 2. Try the latest Chrome, Edge, Firefox or Safari with hardware acceleration on."
            : "The 3D invitation could not load. Check your connection and try again."}
        </p>
        <button
          onClick={() => window.location.reload()}
          className="gummy cursor-pointer rounded-full px-8 py-3 text-2xl font-bold text-white bg-linear-to-r from-orange-300 via-pink-400 to-fuchsia-500 shadow-lg shadow-pink-500/40"
        >
          Try again
        </button>
      </div>
    </div>
  );
}

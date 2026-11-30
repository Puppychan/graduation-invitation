import { useMemo, useState } from "react";
import { twMerge } from "tailwind-merge";
import AnimatedThemeToggle from "../components/AnimatedThemeToggle";
import { useTheme } from "../context/theme-context";
import {
  GREETING_TYPES,
  LECTURER_TITLES,
  buildGreeting,
  buildGreetingPath,
  parsePathSegment,
  type GreetingType,
} from "../utils/path-handle";

const field =
  "w-full rounded-2xl bg-white/60 dark:bg-white/10 px-4 py-3 text-xl font-semibold " +
  "placeholder:opacity-60 outline-hidden focus-visible:ring-4 focus-visible:ring-pink-300/70";

const chip = (selected: boolean) =>
  twMerge(
    "gummy cursor-pointer rounded-full px-4 py-2 text-lg font-bold",
    selected
      ? "bg-linear-to-r from-orange-300 via-pink-400 to-fuchsia-500 text-white shadow-md shadow-pink-500/40"
      : "bg-white/60 dark:bg-white/10 hover:bg-white/90 dark:hover:bg-white/20"
  );

// Demo page (/demo): pick a type and a name, preview the greeting, copy the link.
export default function DemoScreen() {
  const { theme } = useTheme();
  const [name, setName] = useState("");
  const [type, setType] = useState<GreetingType>("friend");
  const [title, setTitle] = useState("");
  const [copied, setCopied] = useState(false);

  const path = buildGreetingPath(type, name, title);
  const url = `${window.location.origin}${path}`;

  // Run the link through the same parser the invitation uses
  const greeting = useMemo(() => {
    const segment = decodeURIComponent(path.replace(/^\//, ""));
    const parsed = parsePathSegment(segment);
    return buildGreeting(parsed.type, parsed.name);
  }, [path]);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      window.prompt("Copy this link:", url);
    }
  };

  return (
    <div
      className={twMerge(
        "w-screen h-app overflow-y-auto flex justify-center px-4 pt-20 pb-10 md:py-10 font-dreamy",
        theme.background
      )}
    >
      <div className="absolute top-4 right-4 z-10">
        <AnimatedThemeToggle />
      </div>

      <div className="jelly-card w-full max-w-xl h-fit my-auto px-6 py-9 md:px-9 text-left">
        <h1 className="font-bold text-4xl md:text-5xl leading-tight mb-1 bg-linear-to-r from-orange-500 via-pink-500 to-fuchsia-600 dark:from-orange-300 dark:via-pink-300 dark:to-fuchsia-300 bg-clip-text text-transparent">
          Make a personal link
        </h1>
        <p className="font-semibold italic text-lg md:text-xl mb-7 opacity-80">
          Demo: type a name, choose who it&apos;s for, and share the link.
        </p>

        <label htmlFor="demo-name" className="block font-bold text-xl mb-2">
          Name
        </label>
        <input
          id="demo-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Mai Nhung"
          autoComplete="off"
          autoFocus
          className={field}
        />

        <div role="radiogroup" aria-label="Who is it for" className="mt-6">
          <p className="font-bold text-xl mb-2">Who is it for?</p>
          <div className="flex flex-wrap gap-2">
            {GREETING_TYPES.map((t) => (
              <button
                key={t.type}
                type="button"
                role="radio"
                aria-checked={type === t.type}
                onClick={() => setType(t.type)}
                className={chip(type === t.type)}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {type === "lecturer" && (
          <div role="radiogroup" aria-label="Title" className="mt-5">
            <p className="font-bold text-xl mb-2">Title</p>
            <div className="flex flex-wrap gap-2">
              {["", ...LECTURER_TITLES].map((t) => (
                <button
                  key={t || "none"}
                  type="button"
                  role="radio"
                  aria-checked={title === t}
                  onClick={() => setTitle(t)}
                  className={chip(title === t)}
                >
                  {t || "None"}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="instruction-row mt-7 flex-col items-start! gap-1">
          <p className="text-sm font-bold uppercase tracking-widest opacity-70">Preview</p>
          <p className="font-bold text-2xl">{greeting.name}</p>
          <p className="font-semibold text-lg leading-snug whitespace-pre-line opacity-85">
            {greeting.message}
          </p>
        </div>

        <p className="mt-7 font-bold text-xl mb-2">Link</p>
        <input
          readOnly
          value={url}
          aria-label="Generated link"
          onFocus={(e) => e.currentTarget.select()}
          className={twMerge(field, "text-base font-mono")}
        />

        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={copyLink}
            className="gummy cursor-pointer rounded-full px-6 py-3 text-xl font-bold bg-white/70 dark:bg-white/15 hover:bg-white/90 dark:hover:bg-white/25"
          >
            {copied ? "Copied!" : "Copy link"}
          </button>
          <a
            href={path}
            className="gummy cursor-pointer rounded-full px-6 py-3 text-xl font-bold text-white bg-linear-to-r from-orange-300 via-pink-400 to-fuchsia-500 shadow-lg shadow-pink-500/40 hover:from-amber-200 hover:via-pink-300 hover:to-violet-400"
          >
            Open invitation
          </a>
        </div>
      </div>
    </div>
  );
}

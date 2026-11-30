import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import "./App.css";
import { ThemeContext } from "./context/theme-context";
import { darkTheme, lightTheme } from "./utils/color";
import IntroTypeScreen from "./screens/IntroTypeScreen";
import useViewportHeight from "./utils/useViewportHeight";
import StarryBackground from "./components/StarryBackground";
import ErrorBoundary from "./components/ErrorBoundary";
import FallbackScreen from "./screens/FallbackScreen";
import DemoScreen from "./screens/DemoScreen";
import { lastSegmentFromPathname } from "./utils/path-handle";
import { applyPageMeta, buildPageMeta } from "./utils/page-meta";
import { hasWebGL2 } from "./utils/webgl";

// The 3D scene (three.js + drei) is heavy and only needed after the intro,
// so keep it out of the initial bundle.
const loadHome = () => import("./screens/Home");
const Home = lazy(loadHome);

const THEME_KEY = "preferred-theme";

function App() {
  useViewportHeight();
  // Personal title/description for the tab and JS-aware consumers (e.g. Google)
  useEffect(() => {
    const meta = buildPageMeta(lastSegmentFromPathname(window.location.pathname));
    if (meta) applyPageMeta(meta, window.location.href);
  }, []);
  // Start fetching the 3D scene while the intro plays
  useEffect(() => {
    loadHome();
  }, []);
  const [isDark, setIsDark] = useState(false);
  // Load from localStorage on mount
  useEffect(() => {
    const html = document.documentElement;
    const stored = localStorage.getItem(THEME_KEY);
    if (stored === "dark") {
      setIsDark(true);
      html.classList.add("dark");
    } else if (stored === "light") {
      setIsDark(false);
      html.classList.remove("dark");
    } else {
      const prefersDark = window.matchMedia(
        "(prefers-color-scheme: dark)"
      ).matches;
      setIsDark(prefersDark);
      html.classList.toggle("dark", prefersDark);
      localStorage.setItem(THEME_KEY, prefersDark ? "dark" : "light");
    }
  }, []);

  const toggleTheme = () => {
    const newTheme = isDark ? false : true;
    setIsDark(newTheme);
    const html = document.documentElement;
    html.classList.toggle("dark", newTheme);
    localStorage.setItem(THEME_KEY, newTheme ? "dark" : "light");
  };

  const theme = useMemo(() => (isDark ? darkTheme : lightTheme), [isDark]);
  const [showWelcome, setShowWelcome] = useState(true);
  // /demo is a small page for making personal links; it skips the intro
  const isDemo = /^\/demo\/?$/i.test(window.location.pathname);

  const handleWelcomeComplete = () => {
    setShowWelcome(false);
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {isDemo ? (
        <DemoScreen />
      ) : showWelcome ? (
        <div className="h-screen">
          <StarryBackground />
          <IntroTypeScreen onComplete={handleWelcomeComplete} />
        </div>
      ) : hasWebGL2() ? (
        <ErrorBoundary fallback={<FallbackScreen reason="error" />}>
          <Suspense fallback={null}>
            <Home />
          </Suspense>
        </ErrorBoundary>
      ) : (
        <FallbackScreen reason="webgl" />
      )}
    </ThemeContext.Provider>
  );
}

export default App;

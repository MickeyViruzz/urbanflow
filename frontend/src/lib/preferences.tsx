import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type ThemeMode = "light" | "dark" | "system";
export type TextScale = "sm" | "md" | "lg";

const THEME_KEY = "urbanflow.theme";
const TEXT_SCALE_KEY = "urbanflow.textScale";

function readStoredTheme(): ThemeMode {
  try {
    const value = window.localStorage.getItem(THEME_KEY);
    if (value === "light" || value === "dark" || value === "system") return value;
  } catch {
    // localStorage can be unavailable in private or embedded contexts.
  }
  return "system";
}

function readStoredTextScale(): TextScale {
  try {
    const value = window.localStorage.getItem(TEXT_SCALE_KEY);
    if (value === "sm" || value === "md" || value === "lg") return value;
  } catch {
    // Fall through to the default.
  }
  return "md";
}

interface PreferencesValue {
  theme: ThemeMode;
  resolvedTheme: "light" | "dark";
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  textScale: TextScale;
  setTextScale: (scale: TextScale) => void;
}

const PreferencesContext = createContext<PreferencesValue | null>(null);

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<ThemeMode>(readStoredTheme);
  const [textScale, setTextScale] = useState<TextScale>(readStoredTextScale);
  const [systemDark, setSystemDark] = useState(() =>
    window.matchMedia("(prefers-color-scheme: dark)").matches,
  );

  useEffect(() => {
    const query = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = (event: MediaQueryListEvent) => setSystemDark(event.matches);
    query.addEventListener("change", handler);
    return () => query.removeEventListener("change", handler);
  }, []);

  const resolvedTheme: "light" | "dark" =
    theme === "system" ? (systemDark ? "dark" : "light") : theme;

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", resolvedTheme === "dark");
    root.style.colorScheme = resolvedTheme;
    const meta = document.querySelector('meta[name="theme-color"]');
    meta?.setAttribute("content", resolvedTheme === "dark" ? "#090c0b" : "#f6f5f1");
    try {
      window.localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Preference still applies for this session.
    }
  }, [resolvedTheme, theme]);

  useEffect(() => {
    document.documentElement.dataset.textScale = textScale;
    try {
      window.localStorage.setItem(TEXT_SCALE_KEY, textScale);
    } catch {
      // Preference still applies for this session.
    }
  }, [textScale]);

  const value = useMemo<PreferencesValue>(
    () => ({
      theme,
      resolvedTheme,
      setTheme,
      toggleTheme: () => setTheme(resolvedTheme === "dark" ? "light" : "dark"),
      textScale,
      setTextScale,
    }),
    [theme, resolvedTheme, textScale],
  );

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function usePreferences(): PreferencesValue {
  const value = useContext(PreferencesContext);
  if (!value) throw new Error("usePreferences must be used inside PreferencesProvider");
  return value;
}

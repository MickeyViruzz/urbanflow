import { Monitor, Moon, Sun } from "lucide-react";
import { usePreferences, type TextScale } from "../lib/preferences";
import { cx } from "./ui";

const TEXT_OPTIONS: { value: TextScale; label: string; className: string; title: string }[] = [
  { value: "sm", label: "A", className: "text-[0.8125rem]", title: "Small text" },
  { value: "md", label: "A", className: "text-[0.8125rem]", title: "Default text" },
  { value: "lg", label: "A", className: "text-[0.9375rem]", title: "Large text" },
];

export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, toggleTheme } = usePreferences();
  const next = resolvedTheme === "dark" ? "light" : "dark";
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${next} theme`}
      title={`Switch to ${next} theme`}
      className={cx(
        "inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-surface text-ink-soft transition-colors hover:bg-surface-muted hover:text-ink",
        className,
      )}
    >
      {resolvedTheme === "dark" ? (
        <Sun className="h-4 w-4" aria-hidden="true" />
      ) : (
        <Moon className="h-4 w-4" aria-hidden="true" />
      )}
    </button>
  );
}

export function ThemeMenu({ className }: { className?: string }) {
  const { theme, setTheme } = usePreferences();
  const options = [
    { value: "light", label: "Light", icon: Sun },
    { value: "dark", label: "Dark", icon: Moon },
    { value: "system", label: "System", icon: Monitor },
  ] as const;
  return (
    <div
      role="group"
      aria-label="Colour theme"
      className={cx("inline-flex rounded-lg border border-line bg-surface p-0.5", className)}
    >
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => setTheme(option.value)}
          aria-pressed={theme === option.value}
          title={`${option.label} theme`}
          className={cx(
            "inline-flex h-8 w-8 items-center justify-center rounded-md transition-colors",
            theme === option.value
              ? "bg-accent-soft text-accent"
              : "text-muted hover:text-ink",
          )}
        >
          <option.icon className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="sr-only">{option.label}</span>
        </button>
      ))}
    </div>
  );
}

export function TextSizeControl({ className }: { className?: string }) {
  const { textScale, setTextScale } = usePreferences();
  return (
    <div
      role="group"
      aria-label="Text size"
      className={cx("inline-flex rounded-lg border border-line bg-surface p-0.5", className)}
    >
      {TEXT_OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => setTextScale(option.value)}
          aria-pressed={textScale === option.value}
          title={option.title}
          className={cx(
            "inline-flex h-8 w-8 items-center justify-center rounded-md font-medium transition-colors",
            option.className,
            textScale === option.value
              ? "bg-accent-soft text-accent"
              : "text-muted hover:text-ink",
          )}
        >
          {option.label}
          <span className="sr-only">{option.title}</span>
        </button>
      ))}
    </div>
  );
}

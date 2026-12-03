import { Link } from "react-router-dom";
import { cx } from "./ui";

export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      className={cx(
        "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-accent text-accent-contrast shadow-[inset_0_-1px_0_rgba(0,0,0,0.12)]",
        className,
      )}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none">
        <path
          d="M4.5 8.25h8.25M4.5 12h12.25M4.5 15.75h6.5"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <circle cx="18.25" cy="8.25" r="1.55" fill="currentColor" />
      </svg>
    </span>
  );
}

export function Brand({
  to = "/overview",
  subtitle = "Mumbai roads",
  className,
}: {
  to?: string;
  subtitle?: string;
  className?: string;
}) {
  return (
    <Link to={to} className={cx("group flex items-center gap-2.5", className)}>
      <BrandMark />
      <span className="leading-none">
        <span className="block text-[1.0625rem] font-semibold tracking-[-0.025em] text-ink">
          UrbanFlow
        </span>
        <span className="mt-1 block text-[0.75rem] font-medium uppercase tracking-[0.12em] text-muted">
          {subtitle}
        </span>
      </span>
    </Link>
  );
}

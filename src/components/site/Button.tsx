import Link from "next/link";
import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "outline" | "outlineLight" | "ghost";
type Size = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 font-bold rounded-lg whitespace-nowrap select-none transition-all duration-150 active:translate-y-0 focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-primary-500 disabled:opacity-40 disabled:pointer-events-none";

const variants: Record<Variant, string> = {
  primary:
    "bg-accent-500 text-primary-900 border border-accent-600/70 shadow-cta hover:bg-accent-600 hover:-translate-y-0.5 active:bg-accent-600",
  secondary:
    "bg-primary-600 text-white hover:bg-primary-700 hover:-translate-y-0.5 active:bg-primary-800",
  outline:
    "border-2 border-primary-600 text-primary-600 bg-transparent hover:bg-primary-50 hover:-translate-y-0.5",
  outlineLight:
    "border-2 border-white/75 text-white bg-transparent hover:bg-white/10 hover:-translate-y-0.5 focus-visible:outline-white",
  ghost:
    "text-primary-600 hover:text-primary-700 hover:bg-primary-50 font-semibold",
};

const sizes: Record<Size, string> = {
  sm: "h-10 px-4 text-sm min-h-10",
  md: "h-12 px-6 text-base",
  lg: "h-14 px-7 text-lg",
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = "primary", size = "md", loading, className, children, disabled, ...rest }, ref) => (
    <button
      ref={ref}
      className={cn(base, variants[variant], sizes[size], className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading && <Loader2 className="size-5 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  )
);
Button.displayName = "Button";

export function LinkButton({
  href,
  variant = "primary",
  size = "md",
  className,
  children,
  external,
}: {
  href: string;
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
  external?: boolean;
}) {
  const cls = cn(base, variants[variant], sizes[size], className);
  if (external || /^https?:\/\//i.test(href)) {
    return (
      <a
        href={href}
        className={cls}
        target={external ? "_blank" : undefined}
        rel={external ? "noopener noreferrer" : undefined}
      >
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={cls}>
      {children}
    </Link>
  );
}

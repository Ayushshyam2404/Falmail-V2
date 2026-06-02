import { cn } from "@/lib/utils";
import { ButtonHTMLAttributes, forwardRef } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "danger" | "ghost" | "outline";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", loading, children, disabled, ...props }, ref) => {
    const base =
      "inline-flex items-center justify-center font-semibold rounded-full select-none cursor-pointer text-center whitespace-nowrap active:scale-[0.98] transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-apple-blue/50 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100";

    const variants = {
      primary: "bg-apple-blue text-white hover:bg-apple-blue-hover shadow-sm shadow-apple-blue/10",
      secondary: "bg-foreground/[0.06] text-foreground hover:bg-foreground/[0.1] active:bg-foreground/[0.12]",
      danger: "bg-red-500 text-white hover:bg-red-600 shadow-sm shadow-red-500/10",
      ghost: "bg-transparent text-foreground/80 hover:text-foreground hover:bg-foreground/[0.04]",
      outline: "bg-transparent text-foreground/80 border border-apple-border hover:bg-foreground/[0.03] hover:text-foreground",
    };

    const sizes = {
      sm: "px-3.5 py-1.5 text-xs gap-1.5 font-medium",
      md: "px-4.5 py-2.5 text-sm gap-2 font-medium",
      lg: "px-6 py-3 text-base gap-2 font-medium",
    };

    return (
      <button
        ref={ref}
        className={cn(base, variants[variant], sizes[size], className)}
        disabled={disabled || loading}
        {...props}
      >
        {loading && (
          <span className="inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin shrink-0" />
        )}
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";

import { cn } from "@/lib/utils";
import { InputHTMLAttributes, forwardRef } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, hint, id, ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1.5 w-full">
        {label && (
          <label htmlFor={id} className="text-xs font-semibold text-foreground/75 tracking-tight ml-0.5">
            {label}
          </label>
        )}
        <div className="relative rounded-xl transition-all duration-200">
          <input
            ref={ref}
            id={id}
            className={cn(
              "w-full px-4 py-2.5 bg-apple-input-bg border border-apple-input-border text-foreground text-[14px] rounded-xl transition-all duration-200 placeholder:text-foreground/30",
              "focus:outline-none focus:bg-background focus:border-apple-blue focus:ring-4 focus:ring-apple-blue/15",
              error && "border-red-500 focus:ring-red-500/15 focus:border-red-500",
              "disabled:opacity-50 disabled:bg-foreground/[0.02]",
              className
            )}
            {...props}
          />
        </div>
        {hint && !error && <p className="text-xs text-foreground/50 ml-0.5">{hint}</p>}
        {error && <p className="text-xs text-red-500 font-medium ml-0.5">{error}</p>}
      </div>
    );
  }
);

Input.displayName = "Input";

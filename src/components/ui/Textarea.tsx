import { cn } from "@/lib/utils";
import { TextareaHTMLAttributes, forwardRef } from "react";

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, hint, id, ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1.5 w-full">
        {label && (
          <label htmlFor={id} className="text-xs font-semibold text-foreground/75 tracking-tight ml-0.5">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={id}
          className={cn(
            "w-full px-4 py-2.5 bg-apple-input-bg border border-apple-input-border text-foreground text-[14px] rounded-xl transition-all duration-200 resize-y min-h-[120px] placeholder:text-foreground/30",
            "focus:outline-none focus:bg-background focus:border-apple-blue focus:ring-4 focus:ring-apple-blue/15",
            error && "border-red-500 focus:ring-red-500/15 focus:border-red-500",
            className
          )}
          {...props}
        />
        {hint && !error && <p className="text-xs text-foreground/50 ml-0.5">{hint}</p>}
        {error && <p className="text-xs text-red-500 font-medium ml-0.5">{error}</p>}
      </div>
    );
  }
);

Textarea.displayName = "Textarea";

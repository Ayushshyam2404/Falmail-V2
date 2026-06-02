import { SelectHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: Array<{ value: string; label: string }>;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, label, error, options, id, ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1.5 w-full">
        {label && (
          <label htmlFor={id} className="text-xs font-semibold text-foreground/75 tracking-tight ml-0.5">
            {label}
          </label>
        )}
        <select
          ref={ref}
          id={id}
          className={cn(
            "w-full px-4 py-2.5 bg-apple-input-bg border border-apple-input-border text-foreground text-[14px] rounded-xl transition-all duration-200 cursor-pointer appearance-none",
            "focus:outline-none focus:bg-background focus:border-apple-blue focus:ring-4 focus:ring-apple-blue/15",
            error && "border-red-500 focus:ring-red-500/15 focus:border-red-500",
            className
          )}
          style={{
            backgroundImage: `url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3E%3Cpath stroke='%238e8e93' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3E%3C/svg%3E")`,
            backgroundPosition: "right 12px center",
            backgroundSize: "20px",
            backgroundRepeat: "no-repeat",
            paddingRight: "40px",
          }}
          {...props}
        >
          {options.map((o) => (
            <option key={o.value} value={o.value} className="bg-apple-card text-foreground">
              {o.label}
            </option>
          ))}
        </select>
        {error && <p className="text-xs text-red-500 font-medium ml-0.5">{error}</p>}
      </div>
    );
  }
);

Select.displayName = "Select";

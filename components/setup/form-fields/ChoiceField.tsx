"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Check } from "lucide-react";

interface ChoiceFieldProps {
  question: string;
  options: string[];
  field: string;
  hint?: string;
  onSubmit: (value: string) => void;
  disabled?: boolean;
}

export function ChoiceField({
  question,
  options,
  hint,
  onSubmit,
  disabled,
}: ChoiceFieldProps) {
  const [selected, setSelected] = useState<string | null>(null);

  const handleSelect = (option: string) => {
    if (disabled) return;
    setSelected(option);
    onSubmit(option);
  };

  return (
    <div className="space-y-3">
      <p className="text-sm font-medium text-gray-800">{question}</p>
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      <div className="space-y-2">
        {options.map((option) => (
          <button
            key={option}
            disabled={disabled}
            onClick={() => handleSelect(option)}
            className={cn(
              "w-full text-left px-4 py-3 rounded-xl border text-sm transition-all",
              selected === option
                ? "border-primary bg-primary/5 text-primary font-medium"
                : "border-border bg-white hover:border-primary/40 hover:bg-gray-50",
              disabled && "opacity-50 cursor-not-allowed"
            )}
          >
            <div className="flex items-center justify-between">
              <span>{option}</span>
              {selected === option && (
                <Check className="w-4 h-4 text-primary shrink-0" />
              )}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

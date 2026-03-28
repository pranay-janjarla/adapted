"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Check, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

interface MultiSelectFieldProps {
  question: string;
  options: string[];
  field: string;
  hint?: string;
  onSubmit: (values: string[]) => void;
  disabled?: boolean;
}

export function MultiSelectField({
  question,
  options,
  hint,
  onSubmit,
  disabled,
}: MultiSelectFieldProps) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [submitted, setSubmitted] = useState(false);

  const toggle = (option: string) => {
    if (disabled || submitted) return;
    const next = new Set(selected);
    if (next.has(option)) {
      next.delete(option);
    } else {
      next.add(option);
    }
    setSelected(next);
  };

  const handleSubmit = () => {
    if (selected.size === 0 || submitted) return;
    setSubmitted(true);
    onSubmit(Array.from(selected));
  };

  return (
    <div className="space-y-3">
      <p className="text-sm font-medium text-gray-800">{question}</p>
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      <p className="text-xs text-muted-foreground">Select all that apply</p>
      <div className="space-y-2">
        {options.map((option) => {
          const isSelected = selected.has(option);
          return (
            <button
              key={option}
              disabled={disabled || submitted}
              onClick={() => toggle(option)}
              className={cn(
                "w-full text-left px-4 py-3 rounded-xl border text-sm transition-all",
                isSelected
                  ? "border-primary bg-primary/5 text-primary font-medium"
                  : "border-border bg-white hover:border-primary/40 hover:bg-gray-50",
                (disabled || submitted) && "opacity-50 cursor-not-allowed"
              )}
            >
              <div className="flex items-center justify-between">
                <span>{option}</span>
                {isSelected ? (
                  <Check className="w-4 h-4 text-primary shrink-0" />
                ) : (
                  <Plus className="w-4 h-4 text-muted-foreground shrink-0 opacity-40" />
                )}
              </div>
            </button>
          );
        })}
      </div>
      {!submitted && (
        <Button
          onClick={handleSubmit}
          disabled={selected.size === 0}
          size="sm"
          className="w-full"
        >
          Continue with {selected.size} selected
        </Button>
      )}
    </div>
  );
}

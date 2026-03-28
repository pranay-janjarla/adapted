"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

interface TextAreaFieldProps {
  question: string;
  field: string;
  placeholder?: string;
  hint?: string;
  onSubmit: (value: string) => void;
  disabled?: boolean;
}

export function TextAreaField({
  question,
  placeholder,
  hint,
  onSubmit,
  disabled,
}: TextAreaFieldProps) {
  const [value, setValue] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = () => {
    if (!value.trim() || submitted) return;
    setSubmitted(true);
    onSubmit(value.trim());
  };

  return (
    <div className="space-y-3">
      <p className="text-sm font-medium text-gray-800">{question}</p>
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      <Textarea
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        disabled={disabled || submitted}
        rows={3}
        className="resize-none"
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
            handleSubmit();
          }
        }}
      />
      {!submitted && (
        <div className="flex items-center justify-between">
          <span className="text-xs text-muted-foreground">
            Press ⌘+Enter to submit
          </span>
          <Button
            onClick={handleSubmit}
            disabled={!value.trim()}
            size="sm"
          >
            Continue
          </Button>
        </div>
      )}
    </div>
  );
}

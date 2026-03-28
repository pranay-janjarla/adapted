import { SetupStep } from "@/lib/workflows/types";
import { ChoiceField } from "./form-fields/ChoiceField";
import { MultiSelectField } from "./form-fields/MultiSelectField";
import { TextAreaField } from "./form-fields/TextAreaField";

interface FormStepProps {
  step: SetupStep;
  onSubmit: (value: string | string[]) => void;
  disabled?: boolean;
}

export function FormStep({ step, onSubmit, disabled }: FormStepProps) {
  const { formField } = step;

  if (formField.type === "choice") {
    return (
      <ChoiceField
        question={formField.question}
        options={formField.options || []}
        field={formField.field}
        hint={formField.hint}
        onSubmit={(v) => onSubmit(v)}
        disabled={disabled}
      />
    );
  }

  if (formField.type === "multi-select") {
    return (
      <MultiSelectField
        question={formField.question}
        options={formField.options || []}
        field={formField.field}
        hint={formField.hint}
        onSubmit={(v) => onSubmit(v)}
        disabled={disabled}
      />
    );
  }

  if (formField.type === "textarea") {
    return (
      <TextAreaField
        question={formField.question}
        field={formField.field}
        placeholder={formField.placeholder}
        hint={formField.hint}
        onSubmit={(v) => onSubmit(v)}
        disabled={disabled}
      />
    );
  }

  // Fallback to textarea for unimplemented types
  return (
    <TextAreaField
      question={formField.question}
      field={formField.field}
      placeholder={formField.placeholder}
      hint={formField.hint}
      onSubmit={(v) => onSubmit(v)}
      disabled={disabled}
    />
  );
}

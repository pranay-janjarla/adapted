interface UserMessageProps {
  value: string | string[];
}

export function UserMessage({ value }: UserMessageProps) {
  const displayValue = Array.isArray(value) ? value.join(", ") : value;

  return (
    <div className="flex justify-end">
      <div className="max-w-[75%] bg-primary text-primary-foreground rounded-2xl rounded-tr-sm px-4 py-3 shadow-sm">
        <p className="text-sm leading-relaxed">{displayValue}</p>
      </div>
    </div>
  );
}

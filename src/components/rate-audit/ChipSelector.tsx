"use client";

export interface ChipOption<T extends string> {
  id: T;
  label: string;
}

interface SingleChipSelectorProps<T extends string> {
  mode: "single";
  label: string;
  eyebrow?: string;
  options: readonly ChipOption<T>[];
  value: T | undefined;
  onChange: (value: T) => void;
}

interface MultiChipSelectorProps<T extends string> {
  mode: "multi";
  label: string;
  eyebrow?: string;
  options: readonly ChipOption<T>[];
  value: readonly T[];
  onChange: (value: T[]) => void;
}

export type ChipSelectorProps<T extends string> =
  | SingleChipSelectorProps<T>
  | MultiChipSelectorProps<T>;

export function ChipSelector<T extends string>(props: ChipSelectorProps<T>) {
  const { label, eyebrow, options } = props;

  const isSelected = (id: T): boolean => {
    if (props.mode === "single") {
      return props.value === id;
    }
    return props.value.includes(id);
  };

  const handleToggle = (id: T) => {
    if (props.mode === "single") {
      props.onChange(id);
      return;
    }
    const current = props.value;
    if (current.includes(id)) {
      props.onChange(current.filter((item) => item !== id));
    } else {
      props.onChange([...current, id]);
    }
  };

  return (
    <fieldset className="space-y-3.5">
      <legend>
        {eyebrow && (
          <span className="mb-1.5 block text-xs font-semibold tracking-wider text-[#c8a656] uppercase">
            {eyebrow}
          </span>
        )}
        <span className="block text-[clamp(1.375rem,5.5vw,1.625rem)] font-bold leading-[1.25] text-[#ffffff]">
          {label}
        </span>
      </legend>
      <div className="flex flex-wrap gap-2.5">
        {options.map((option) => {
          const selected = isSelected(option.id);
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={selected}
              onClick={() => handleToggle(option.id)}
              className={`inline-flex min-h-[48px] min-w-[48px] cursor-pointer items-center gap-2 rounded-lg border px-4 py-2.5 text-left text-sm font-semibold transition-[background-color,border-color,transform] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c8a656] active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100 ${
                selected
                  ? "border-[#c8a656] bg-[#c8a656] text-[#1c1c1c] hover:bg-[#d4b468] active:bg-[#b89545]"
                  : "border-[rgba(200,166,86,0.35)] bg-[#2a2a2a] text-[#f5f5f5] hover:border-[#c8a656]/75 hover:bg-[#333333] active:bg-[#222222]"
              }`}
            >
              {selected && (
                <svg
                  aria-hidden="true"
                  viewBox="0 0 16 16"
                  className="h-4 w-4 shrink-0"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.25"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3.5 8.5L6.5 11.5L12.5 4.5" />
                </svg>
              )}
              <span>{option.label}</span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

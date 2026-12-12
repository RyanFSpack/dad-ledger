"use client";

export interface ChipOption<T extends string> {
  id: T;
  label: string;
}

interface SingleChipSelectorProps<T extends string> {
  mode: "single";
  label: string;
  options: readonly ChipOption<T>[];
  value: T;
  onChange: (value: T) => void;
}

interface MultiChipSelectorProps<T extends string> {
  mode: "multi";
  label: string;
  options: readonly ChipOption<T>[];
  value: readonly T[];
  onChange: (value: T[]) => void;
}

export type ChipSelectorProps<T extends string> =
  | SingleChipSelectorProps<T>
  | MultiChipSelectorProps<T>;

export function ChipSelector<T extends string>(props: ChipSelectorProps<T>) {
  const { label, options } = props;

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
    <fieldset className="space-y-3">
      <legend className="text-sm font-semibold text-[#e5e5e5]">{label}</legend>
      <div className="flex flex-wrap gap-2.5">
        {options.map((option) => {
          const selected = isSelected(option.id);
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={selected}
              onClick={() => handleToggle(option.id)}
              className={`min-h-[48px] min-w-[48px] cursor-pointer rounded-lg border px-4 py-2.5 text-left text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c8a656] ${
                selected
                  ? "border-[#c8a656] bg-[#c8a656]/15 text-[#f5f5f5]"
                  : "border-[#333333] bg-[#262626] text-[#d4d4d4] hover:border-[#555555]"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

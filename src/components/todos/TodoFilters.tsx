export type TodoFilter = "all" | "open" | "completed";

const options: { value: TodoFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "open", label: "Open" },
  { value: "completed", label: "Completed" },
];

export function TodoFilters({
  value,
  onChange,
}: {
  value: TodoFilter;
  onChange: (value: TodoFilter) => void;
}) {
  return (
    <div className="inline-flex rounded-lg border border-slate-800 bg-slate-900 p-1">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => onChange(option.value)}
          className={
            value === option.value
              ? "rounded-md bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white"
              : "rounded-md px-3 py-1.5 text-xs font-medium text-slate-400 hover:text-white"
          }
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

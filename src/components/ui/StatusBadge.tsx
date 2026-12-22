export function StatusBadge({ completed }: { completed: boolean }) {
  return (
    <span
      className={
        completed
          ? "inline-flex rounded-full bg-emerald-950 px-2.5 py-1 text-xs font-semibold text-emerald-300"
          : "inline-flex rounded-full bg-amber-950 px-2.5 py-1 text-xs font-semibold text-amber-300"
      }
    >
      {completed ? "Completed" : "Open"}
    </span>
  );
}

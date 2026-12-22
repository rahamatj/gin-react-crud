import { Pencil, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import type { TodoTodo } from "../../api/generated.schemas";
import { formatDate } from "../../lib/format";
import { StatusBadge } from "../ui/StatusBadge";

export function TodoTable({
  todos,
  pendingId,
  onEdit,
  onDelete,
  onToggle,
}: {
  todos: TodoTodo[];
  pendingId?: number;
  onEdit: (todo: TodoTodo) => void;
  onDelete: (todo: TodoTodo) => void;
  onToggle: (todo: TodoTodo) => void;
}) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-800">
      <table className="min-w-full divide-y divide-slate-800">
        <thead className="bg-slate-900">
          <tr>
            <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">
              Todo
            </th>
            <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">
              Status
            </th>
            <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">
              Updated
            </th>
            <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-400">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800 bg-slate-950">
          {todos.map((todo, index) => {
            const id = todo.id;
            const completed = todo.completed ?? false;
            return (
              <tr key={id ?? `todo-${index}`} className="hover:bg-slate-900/60">
                <td className="max-w-md px-5 py-4">
                  {id !== undefined ? (
                    <Link
                      to={`/todos/${id}`}
                      className="font-medium text-slate-100 hover:text-indigo-300"
                    >
                      {todo.title || "Untitled todo"}
                    </Link>
                  ) : (
                    <span className="text-slate-100">
                      {todo.title || "Untitled todo"}
                    </span>
                  )}
                </td>
                <td className="px-5 py-4">
                  <button
                    type="button"
                    disabled={id === undefined || pendingId === id}
                    onClick={() => onToggle(todo)}
                    title="Toggle completion"
                  >
                    <StatusBadge completed={completed} />
                  </button>
                </td>
                <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-400">
                  {formatDate(todo.updated_at)}
                </td>
                <td className="px-5 py-4">
                  <div className="flex justify-end gap-1">
                    <button
                      type="button"
                      aria-label={`Edit ${todo.title ?? "todo"}`}
                      disabled={id === undefined}
                      onClick={() => onEdit(todo)}
                      className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-indigo-300 disabled:opacity-40"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete ${todo.title ?? "todo"}`}
                      disabled={id === undefined || pendingId === id}
                      onClick={() => onDelete(todo)}
                      className="rounded-lg p-2 text-slate-400 hover:bg-rose-950 hover:text-rose-300 disabled:opacity-40"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

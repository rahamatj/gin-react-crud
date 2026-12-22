import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import type {
  TodoCreateRequest,
  TodoTodo,
  TodoUpdateRequest,
} from "../../api/generated.schemas";
import { Button } from "../ui/Button";

type CommonProps = {
  submitting?: boolean;
  error?: string;
  onCancel: () => void;
};

type TodoFormProps =
  | (CommonProps & {
      mode: "create";
      onSubmit: (data: TodoCreateRequest) => void;
    })
  | (CommonProps & {
      mode: "edit";
      initialTodo: TodoTodo;
      onSubmit: (data: TodoUpdateRequest) => void;
    });

export function TodoForm(props: TodoFormProps) {
  const initialTitle =
    props.mode === "edit" ? (props.initialTodo.title ?? "") : "";
  const initialCompleted =
    props.mode === "edit" ? (props.initialTodo.completed ?? false) : false;
  const [title, setTitle] = useState(initialTitle);
  const [completed, setCompleted] = useState(initialCompleted);

  useEffect(() => {
    setTitle(initialTitle);
    setCompleted(initialCompleted);
  }, [initialTitle, initialCompleted]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;

    if (props.mode === "create") {
      props.onSubmit({ title: trimmedTitle });
    } else {
      props.onSubmit({ title: trimmedTitle, completed });
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label
          htmlFor="todo-title"
          className="mb-2 block text-sm font-medium text-slate-200"
        >
          Title
        </label>
        <input
          id="todo-title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          required
          autoFocus
          placeholder="What needs to be done?"
          className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
        />
      </div>

      {props.mode === "edit" ? (
        <label className="flex items-center gap-3 text-sm text-slate-300">
          <input
            type="checkbox"
            checked={completed}
            onChange={(event) => setCompleted(event.target.checked)}
            className="h-4 w-4 rounded border-slate-700 bg-slate-900 text-indigo-600 accent-indigo-600"
          />
          Completed
        </label>
      ) : null}

      {props.error ? (
        <p role="alert" className="text-sm text-rose-300">
          {props.error}
        </p>
      ) : null}

      <div className="flex justify-end gap-3">
        <Button variant="secondary" onClick={props.onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={props.submitting || !title.trim()}>
          {props.submitting
            ? "Saving..."
            : props.mode === "create"
              ? "Create todo"
              : "Save changes"}
        </Button>
      </div>
    </form>
  );
}

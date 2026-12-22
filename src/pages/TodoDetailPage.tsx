import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import type { TodoUpdateRequest } from "../api/generated.schemas";
import { TodoForm } from "../components/todos/TodoForm";
import { Button } from "../components/ui/Button";
import { ErrorState } from "../components/ui/ErrorState";
import { Modal } from "../components/ui/Modal";
import { StatusBadge } from "../components/ui/StatusBadge";
import { Spinner } from "../components/ui/Spinner";
import {
  useDeleteTodo,
  useTodo,
  useUpdateTodo,
} from "../hooks/useTodos";
import { getErrorMessage } from "../lib/errors";
import { formatDate } from "../lib/format";

export function TodoDetailPage() {
  const params = useParams();
  const navigate = useNavigate();
  const id = Number(params.id);
  const validId = Number.isInteger(id) && id > 0;
  const todoQuery = useTodo(validId ? id : 0);
  const updateMutation = useUpdateTodo();
  const deleteMutation = useDeleteTodo();
  const [editOpen, setEditOpen] = useState(false);

  function handleUpdate(data: TodoUpdateRequest) {
    if (!validId) return;
    updateMutation.mutate(
      { id, data },
      { onSuccess: () => setEditOpen(false) },
    );
  }

  function handleDelete() {
    if (!validId) return;
    if (!window.confirm("Delete this todo?")) return;
    deleteMutation.mutate(id, {
      onSuccess: () => navigate("/"),
    });
  }

  if (!validId) {
    return (
      <ErrorState message="The todo ID in the URL is invalid." />
    );
  }

  if (todoQuery.isLoading) return <Spinner label="Loading todo" />;
  if (todoQuery.isError) {
    return (
      <ErrorState
        message={getErrorMessage(todoQuery.error)}
        onRetry={() => void todoQuery.refetch()}
      />
    );
  }
  if (!todoQuery.data) return null;

  const todo = todoQuery.data;

  return (
    <div className="space-y-8">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to todos
      </Link>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
              Todo #{id}
            </p>
            <h1 className="mt-3 text-3xl font-bold text-white">
              {todo.title || "Untitled todo"}
            </h1>
            <div className="mt-4">
              <StatusBadge completed={todo.completed ?? false} />
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => setEditOpen(true)}>
              <Pencil className="h-4 w-4" />
              Edit
            </Button>
            <Button
              variant="danger"
              disabled={deleteMutation.isPending}
              onClick={handleDelete}
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </Button>
          </div>
        </div>

        <dl className="mt-8 grid gap-5 border-t border-slate-800 pt-6 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Created
            </dt>
            <dd className="mt-2 text-sm text-slate-300">
              {formatDate(todo.created_at)}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Last updated
            </dt>
            <dd className="mt-2 text-sm text-slate-300">
              {formatDate(todo.updated_at)}
            </dd>
          </div>
        </dl>

        {deleteMutation.isError ? (
          <p role="alert" className="mt-5 text-sm text-rose-300">
            {getErrorMessage(deleteMutation.error)}
          </p>
        ) : null}
      </div>

      {editOpen ? (
        <Modal title="Edit todo" onClose={() => setEditOpen(false)}>
          <TodoForm
            mode="edit"
            initialTodo={todo}
            onSubmit={handleUpdate}
            onCancel={() => setEditOpen(false)}
            submitting={updateMutation.isPending}
            error={
              updateMutation.isError
                ? getErrorMessage(updateMutation.error)
                : undefined
            }
          />
        </Modal>
      ) : null}
    </div>
  );
}

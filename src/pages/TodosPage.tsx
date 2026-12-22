import { Plus } from "lucide-react";
import { useState } from "react";
import type {
  TodoCreateRequest,
  TodoTodo,
  TodoUpdateRequest,
} from "../api/generated.schemas";
import {
  TodoFilters,
  type TodoFilter,
} from "../components/todos/TodoFilters";
import { TodoForm } from "../components/todos/TodoForm";
import { TodoPagination } from "../components/todos/TodoPagination";
import { TodoTable } from "../components/todos/TodoTable";
import { Button } from "../components/ui/Button";
import { ErrorState } from "../components/ui/ErrorState";
import { Modal } from "../components/ui/Modal";
import { PageHeader } from "../components/ui/PageHeader";
import { Spinner } from "../components/ui/Spinner";
import { usePagination } from "../hooks/usePagination";
import {
  useCreateTodo,
  useDeleteTodo,
  useTodos,
  useUpdateTodo,
} from "../hooks/useTodos";
import { getErrorMessage } from "../lib/errors";

const PAGE_SIZE = 10;

export function TodosPage() {
  const [filter, setFilter] = useState<TodoFilter>("all");
  const [createOpen, setCreateOpen] = useState(false);
  const [editingTodo, setEditingTodo] = useState<TodoTodo>();
  const params =
    filter === "all"
      ? undefined
      : { completed: filter === "completed" };
  const todosQuery = useTodos(params);
  const createMutation = useCreateTodo();
  const updateMutation = useUpdateTodo();
  const deleteMutation = useDeleteTodo();
  const pagination = usePagination(todosQuery.data ?? [], PAGE_SIZE);

  function handleCreate(data: TodoCreateRequest) {
    createMutation.mutate(data, {
      onSuccess: () => setCreateOpen(false),
    });
  }

  function handleUpdate(data: TodoUpdateRequest) {
    if (editingTodo?.id === undefined) return;
    updateMutation.mutate(
      { id: editingTodo.id, data },
      {
        onSuccess: () => setEditingTodo(undefined),
      },
    );
  }

  function handleDelete(todo: TodoTodo) {
    if (todo.id === undefined) return;
    if (!window.confirm(`Delete "${todo.title ?? "this todo"}"?`)) return;
    deleteMutation.mutate(todo.id);
  }

  function handleToggle(todo: TodoTodo) {
    if (todo.id === undefined) return;
    updateMutation.mutate({
      id: todo.id,
      data: { completed: !(todo.completed ?? false) },
    });
  }

  const pendingId =
    updateMutation.variables?.id ?? deleteMutation.variables;

  return (
    <div className="space-y-8">
      <PageHeader
        title="Todos"
        description="Create, review, complete, and remove tasks through the Gin REST API."
        actions={
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" />
            New todo
          </Button>
        }
      />

      <section className="space-y-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <TodoFilters value={filter} onChange={setFilter} />
          {todosQuery.data ? (
            <p className="text-sm text-slate-500">
              {todosQuery.data.length}{" "}
              {todosQuery.data.length === 1 ? "todo" : "todos"}
            </p>
          ) : null}
        </div>

        {todosQuery.isLoading ? <Spinner label="Loading todos" /> : null}
        {todosQuery.isError ? (
          <ErrorState
            message={getErrorMessage(todosQuery.error)}
            onRetry={() => void todosQuery.refetch()}
          />
        ) : null}

        {!todosQuery.isLoading && !todosQuery.isError ? (
          todosQuery.data?.length ? (
            <>
              <TodoTable
                todos={pagination.pageItems}
                pendingId={pendingId}
                onEdit={setEditingTodo}
                onDelete={handleDelete}
                onToggle={handleToggle}
              />
              <TodoPagination
                page={pagination.page}
                pageCount={pagination.pageCount}
                onPageChange={pagination.setPage}
              />
            </>
          ) : (
            <div className="rounded-xl border border-dashed border-slate-800 px-6 py-14 text-center">
              <p className="font-medium text-slate-300">No todos found</p>
              <p className="mt-1 text-sm text-slate-500">
                Create a todo or change the current filter.
              </p>
            </div>
          )
        ) : null}
      </section>

      {createOpen ? (
        <Modal title="Create todo" onClose={() => setCreateOpen(false)}>
          <TodoForm
            mode="create"
            onSubmit={handleCreate}
            onCancel={() => setCreateOpen(false)}
            submitting={createMutation.isPending}
            error={
              createMutation.isError
                ? getErrorMessage(createMutation.error)
                : undefined
            }
          />
        </Modal>
      ) : null}

      {editingTodo ? (
        <Modal title="Edit todo" onClose={() => setEditingTodo(undefined)}>
          <TodoForm
            mode="edit"
            initialTodo={editingTodo}
            onSubmit={handleUpdate}
            onCancel={() => setEditingTodo(undefined)}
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

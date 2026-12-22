import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  GetTodosParams,
  TodoCreateRequest,
  TodoUpdateRequest,
} from "../api/generated.schemas";
import { queryKeys } from "../lib/queryKeys";
import {
  createTodo,
  deleteTodo,
  getTodo,
  listTodos,
  updateTodo,
} from "../services/todos";

export function useTodos(params?: GetTodosParams) {
  return useQuery({
    queryKey: queryKeys.todos(params),
    queryFn: () => listTodos(params),
  });
}

export function useTodo(id: number) {
  return useQuery({
    queryKey: queryKeys.todo(id),
    queryFn: () => getTodo(id),
    enabled: id > 0,
  });
}

export function useCreateTodo() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: TodoCreateRequest) => createTodo(data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["todos"] });
    },
  });
}

export function useUpdateTodo() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: TodoUpdateRequest }) =>
      updateTodo(id, data),
    onSuccess: (_, variables) => {
      void queryClient.invalidateQueries({ queryKey: ["todos"] });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.todo(variables.id),
      });
    },
  });
}

export function useDeleteTodo() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteTodo(id),
    onSuccess: (_, id) => {
      void queryClient.invalidateQueries({ queryKey: ["todos"] });
      void queryClient.removeQueries({ queryKey: queryKeys.todo(id) });
    },
  });
}

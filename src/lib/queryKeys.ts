import type { GetTodosParams } from "../api/generated.schemas";

export const queryKeys = {
  health: ["health"] as const,
  todos: (params?: GetTodosParams) => ["todos", params ?? {}] as const,
  todo: (id: number) => ["todos", id] as const,
};

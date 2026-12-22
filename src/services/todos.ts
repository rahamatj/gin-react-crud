import {
  deleteTodosId,
  getHealth,
  getTodos,
  getTodosId,
  patchTodosId,
  postTodos,
} from "../api";
import type {
  GetTodosParams,
  TodoCreateRequest,
  TodoTodo,
  TodoUpdateRequest,
} from "../api/generated.schemas";

export async function listTodos(params?: GetTodosParams): Promise<TodoTodo[]> {
  const response = await getTodos(params);
  return response.data;
}

export async function createTodo(data: TodoCreateRequest): Promise<TodoTodo> {
  const response = await postTodos(data);
  return response.data;
}

export async function getTodo(id: number): Promise<TodoTodo> {
  const response = await getTodosId(id);
  return response.data;
}

export async function updateTodo(
  id: number,
  data: TodoUpdateRequest,
): Promise<TodoTodo> {
  const response = await patchTodosId(id, data);
  return response.data;
}

export async function deleteTodo(id: number): Promise<void> {
  await deleteTodosId(id);
}

export async function getApiHealth(): Promise<Record<string, string>> {
  const response = await getHealth();
  return response.data;
}

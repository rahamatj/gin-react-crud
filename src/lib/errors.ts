import axios from "axios";
import type { TodoErrorResponse } from "../api/generated.schemas";

export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError<TodoErrorResponse>(error)) {
    return error.response?.data?.error ?? error.message;
  }
  return error instanceof Error ? error.message : "An unexpected error occurred";
}

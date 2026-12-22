import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "../lib/queryKeys";
import { getApiHealth } from "../services/todos";

export function useHealth() {
  return useQuery({
    queryKey: queryKeys.health,
    queryFn: getApiHealth,
    staleTime: 15_000,
  });
}

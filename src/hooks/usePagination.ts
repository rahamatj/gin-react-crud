import { useEffect, useMemo, useState } from "react";

export function usePagination<T>(items: T[], pageSize: number) {
  const [page, setPage] = useState(1);
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));

  useEffect(() => {
    setPage((current) => Math.min(current, pageCount));
  }, [pageCount]);

  const pageItems = useMemo(() => {
    const offset = (page - 1) * pageSize;
    return items.slice(offset, offset + pageSize);
  }, [items, page, pageSize]);

  return { page, setPage, pageCount, pageItems };
}

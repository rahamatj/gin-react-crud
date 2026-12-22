import { Navigate, Route, Routes } from "react-router-dom";
import { AppLayout } from "./components/layout/AppLayout";
import { NotFoundPage } from "./pages/NotFoundPage";
import { TodoDetailPage } from "./pages/TodoDetailPage";
import { TodosPage } from "./pages/TodosPage";

export function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<TodosPage />} />
        <Route path="todos/:id" element={<TodoDetailPage />} />
        <Route path="todos" element={<Navigate to="/" replace />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

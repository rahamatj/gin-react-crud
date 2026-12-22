import { CheckCircle2, CircleDot, LayoutList } from "lucide-react";
import { NavLink, Outlet } from "react-router-dom";
import { useHealth } from "../../hooks/useHealth";

export function AppLayout() {
  const health = useHealth();
  const online = health.data?.status === "ok";

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-950/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <NavLink to="/" className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-600 text-white">
              <LayoutList className="h-5 w-5" />
            </span>
            <span>
              <span className="block font-bold text-white">Gin Todos</span>
              <span className="block text-xs text-slate-500">
                REST API workspace
              </span>
            </span>
          </NavLink>

          <div
            className="flex items-center gap-2 text-xs font-medium text-slate-400"
            aria-label="API status"
          >
            {online ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            ) : (
              <CircleDot className="h-4 w-4 text-rose-400" />
            )}
            <span>
              API {health.isLoading ? "checking" : online ? "online" : "offline"}
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        <Outlet />
      </main>
    </div>
  );
}

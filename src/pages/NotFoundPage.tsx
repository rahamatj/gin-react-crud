import { Link } from "react-router-dom";
import { Button } from "../components/ui/Button";

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-lg py-16 text-center">
      <p className="text-sm font-semibold uppercase tracking-wider text-indigo-400">
        404
      </p>
      <h1 className="mt-3 text-3xl font-bold text-white">Page not found</h1>
      <p className="mt-3 text-slate-400">
        The requested page does not exist.
      </p>
      <Link to="/" className="mt-6 inline-flex">
        <Button>Go to todos</Button>
      </Link>
    </div>
  );
}

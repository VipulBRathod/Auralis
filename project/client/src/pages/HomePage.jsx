import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";

export default function HomePage() {
  const { user } = useAuth();

  return (
    <main className="mx-auto max-w-5xl px-6 py-20">
      <div className="max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-violet-400">
          Music is personal
        </p>
        <h1 className="mt-5 text-5xl font-semibold leading-tight text-white sm:text-6xl">
          Find people who feel music the way you do.
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-400">
          Auralis turns your music identity into a thoughtful, explainable way
          to discover new people.
        </p>
        <div className="mt-10 flex flex-wrap gap-4">
          <Link
            className="rounded-xl bg-violet-500 px-6 py-3 font-semibold text-white hover:bg-violet-400"
            to={user ? "/profile" : "/register"}
          >
            {user ? "Manage profile" : "Create account"}
          </Link>
          {!user && (
            <Link
              className="rounded-xl border border-slate-700 px-6 py-3 font-semibold text-slate-200 hover:border-slate-500"
              to="/login"
            >
              Sign in
            </Link>
          )}
        </div>
      </div>
    </main>
  );
}

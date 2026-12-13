import { Outlet } from "react-router-dom";

export default function App() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 px-8 py-5">
        <a className="text-xl font-semibold tracking-wide" href="/">
          Auralis
        </a>
      </header>
      <Outlet />
    </div>
  );
}

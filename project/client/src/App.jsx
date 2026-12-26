import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "./auth/AuthContext.jsx";

export default function App() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isAuthRoute =
    location.pathname === "/login" || location.pathname === "/register";
  const isTasteOnboardingRoute = location.pathname === "/music-profile";

  async function handleLogout() {
    await logout();
    navigate("/login", { replace: true });
  }

  if (isAuthRoute || isTasteOnboardingRoute) {
    return <Outlet />;
  }

  return (
    <div className="min-h-screen bg-[#0B0B0F] font-[Manrope] text-[#F4F0FA]">
      <header className="border-b border-[#292735] bg-[#15151D] px-6 py-4">
        <nav className="mx-auto flex max-w-5xl items-center justify-between">
          <Link className="flex items-center gap-3" to="/">
            <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-lg bg-[#F4F0FA] p-1">
              <img
                className="h-full w-full object-contain"
                src="/auralis-logo.png"
                alt=""
              />
            </span>
            <span className="flex flex-col">
              <span className="text-[15px] font-bold tracking-[-0.02em]">
                Auralis
              </span>
              <span className="text-[11px] text-[#9693A2]">Sonic Social</span>
            </span>
          </Link>

          <div className="flex items-center gap-4 text-sm">
            {user ? (
              <>
                <Link
                  className="text-[#9693A2] hover:text-[#F4F0FA]"
                  to="/profile"
                >
                  Profile
                </Link>
                <button
                  className="rounded-lg border border-[#292735] px-4 py-2 text-[#F4F0FA] hover:border-[#46464F]"
                  type="button"
                  onClick={handleLogout}
                >
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link
                  className="text-[#9693A2] hover:text-[#F4F0FA]"
                  to="/login"
                >
                  Sign in
                </Link>
                <Link
                  className="rounded-lg bg-[#B64CFF] px-4 py-2 font-bold text-[#0B0B0F] hover:opacity-90"
                  to="/register"
                >
                  Create account
                </Link>
              </>
            )}
          </div>
        </nav>
      </header>
      <Outlet />
    </div>
  );
}

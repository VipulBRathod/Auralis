import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";

const ARTWORK_URL = "/graduation-poster-kanye.jpeg";
const LOGO_URL = "/auralis-logo.png";

const GENRES = ["Indie Rock", "Neo-Soul", "Shoegaze", "City Pop", "Electronic"];
const ARTISTS = ["Arctic Monkeys", "Tame Impala", "Beach House", "Kali Uchis"];

export default function AuthPage({ mode }) {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [panel, setPanel] = useState(mode);
  const [form, setForm] = useState({
    email: "",
    username: "",
    password: "",
    displayName: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [selectedGenres, setSelectedGenres] = useState([
    "Indie Rock",
    "Neo-Soul",
  ]);
  const [selectedArtists, setSelectedArtists] = useState([
    "Arctic Monkeys",
    "Tame Impala",
  ]);
  const [discoveryEnabled, setDiscoveryEnabled] = useState(true);

  useEffect(() => {
    setPanel(mode);
  }, [mode]);

  function updateField(event) {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  }

  function toggleSelection(value, selected, setSelected) {
    setSelected((current) =>
      current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value],
    );
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      if (panel === "register") {
        await register(form);
      } else {
        await login({ email: form.email, password: form.password });
      }
      navigate(location.state?.from?.pathname || "/profile", {
        replace: true,
      });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#0B0B0F] font-[Manrope] text-[#F4F0FA] antialiased selection:bg-[#B64CFF] selection:text-[#0B0B0F]">
      <div className="grid min-h-screen grid-cols-1 lg:grid-cols-12">
        <section className="relative hidden flex-col justify-between overflow-hidden border-r border-[#292735] p-8 lg:col-span-5 lg:flex">
          <img
            className="absolute inset-0 h-full w-full scale-[1.08] object-cover"
            src={ARTWORK_URL}
            alt="Auralis Studio"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0F] via-[#0B0B0F]/80 to-[#0B0B0F]/60" />

          <div className="relative z-10 flex items-center gap-2">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#F4F0FA] p-1">
              <img
                className="h-full w-full object-contain"
                src={LOGO_URL}
                alt="Auralis logo"
              />
            </div>
            <span className="text-lg font-bold tracking-[-0.03em]">
              Auralis
            </span>
          </div>

          <div className="relative z-10 flex max-w-md flex-col gap-4">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#FF4F91]">
              Taste-First Social Discovery
            </span>
            <h1 className="text-[40px] font-extrabold leading-[46px] tracking-[-0.04em] text-balance">
              Find people who hear the world like you do.
            </h1>
            <p className="text-[15px] leading-[22px] text-[#9693A2] text-pretty">
              Build your sonic profile, compare compatibility percentages, and
              share late-night playlists.
            </p>
          </div>
        </section>

        <main className="flex flex-col items-center justify-center p-6 lg:col-span-7 lg:p-8">
          <div className="flex w-full max-w-xl flex-col gap-6">
            <div className="flex flex-wrap gap-1 rounded-2xl border border-[#292735] bg-[#15151D] p-1">
              {[
                ["login", "Sign In"],
                ["register", "Create Account"],
                ["onboarding", "Taste Onboarding"],
                ["reset", "Reset"],
              ].map(([id, label]) => (
                <button
                  key={id}
                  className={`flex-1 rounded-lg px-4 py-1 text-xs font-semibold transition-colors ${
                    panel === id
                      ? "bg-[#B64CFF] text-[#0B0B0F]"
                      : "text-[#9693A2] hover:text-[#F4F0FA]"
                  }`}
                  type="button"
                  onClick={() => {
                    setPanel(id);
                    setError("");
                  }}
                >
                  {label}
                </button>
              ))}
            </div>

            {(panel === "login" || panel === "register") && (
              <section className="flex flex-col gap-6 rounded-[20px] border border-[#292735] bg-[#1B1A24] p-8">
                <div>
                  <h2 className="text-[28px] font-extrabold leading-[34px] tracking-[-0.04em]">
                    {panel === "login" ? "Welcome back" : "Create your account"}
                  </h2>
                  <p className="mt-1 text-sm leading-5 text-[#9693A2]">
                    {panel === "login"
                      ? "Sign in to check your new soulmate matches."
                      : "Step 1 of 2 · Verify your email to unlock taste matching."}
                  </p>
                </div>

                <form className="flex flex-col gap-4" onSubmit={submit}>
                  {panel === "register" && (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <AuthInput
                        label="Display name"
                        name="displayName"
                        value={form.displayName}
                        onChange={updateField}
                        autoComplete="name"
                      />
                      <AuthInput
                        label="Username"
                        name="username"
                        value={form.username}
                        onChange={updateField}
                        autoComplete="username"
                        prefix="@"
                      />
                    </div>
                  )}

                  <AuthInput
                    label="Email"
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={updateField}
                    autoComplete="email"
                    placeholder={
                      panel === "login" ? "elena@auralis.app" : "you@domain.com"
                    }
                  />

                  <AuthInput
                    label="Password"
                    name="password"
                    type="password"
                    value={form.password}
                    onChange={updateField}
                    autoComplete={
                      panel === "register" ? "new-password" : "current-password"
                    }
                    minLength={8}
                  />

                  {panel === "register" && (
                    <div className="flex items-center gap-2 rounded-xl border border-[#292735] bg-[#4D007A]/30 p-4">
                      <span
                        aria-hidden="true"
                        className="text-xl text-[#F3DAFF]"
                      >
                        ✉
                      </span>
                      <p className="text-xs leading-4 text-[#F4F0FA]">
                        Verification link will be sent to your inbox upon
                        registration.
                      </p>
                    </div>
                  )}

                  {error && (
                    <p role="alert" className="text-sm text-[#FF5449]">
                      {error}
                    </p>
                  )}

                  <button
                    className="mt-1 w-full rounded-lg bg-[#B64CFF] py-2 text-sm font-bold text-[#0B0B0F] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                    type="submit"
                    disabled={submitting}
                  >
                    {submitting
                      ? "Please wait…"
                      : panel === "login"
                        ? "Sign In to Auralis"
                        : "Continue to Taste Onboarding"}
                  </button>
                </form>
              </section>
            )}

            {panel === "onboarding" && (
              <section className="flex flex-col gap-6 rounded-[20px] border border-[#292735] bg-[#1B1A24] p-8">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-[22px] font-bold leading-7 tracking-[-0.03em]">
                      Tune Your Sonic DNA
                    </h2>
                    <p className="mt-1 text-xs leading-4 text-[#9693A2]">
                      Pick your favourite genres, artists, and discovery
                      visibility.
                    </p>
                  </div>
                  <span className="whitespace-nowrap rounded-full bg-[#4D007A] px-2 py-1 text-xs font-medium text-[#F3DAFF]">
                    Step 2/4
                  </span>
                </div>

                <ChipGroup
                  label="Favourite Genres"
                  values={GENRES}
                  selected={selectedGenres}
                  onToggle={(value) =>
                    toggleSelection(value, selectedGenres, setSelectedGenres)
                  }
                  accent="primary"
                />
                <ChipGroup
                  label="Favourite Artists"
                  values={ARTISTS}
                  selected={selectedArtists}
                  onToggle={(value) =>
                    toggleSelection(value, selectedArtists, setSelectedArtists)
                  }
                  accent="secondary"
                />

                <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[#292735] bg-[#15151D] p-4">
                  <span>
                    <span className="block text-xs font-semibold text-[#F4F0FA]">
                      Discovery Visibility
                    </span>
                    <span className="mt-1 block text-xs leading-4 text-[#9693A2]">
                      Allow compatible soulmates to discover your profile
                    </span>
                  </span>
                  <input
                    className="h-4 w-4 rounded accent-[#B64CFF]"
                    type="checkbox"
                    checked={discoveryEnabled}
                    onChange={(event) =>
                      setDiscoveryEnabled(event.target.checked)
                    }
                  />
                </label>

                <button
                  className="w-full rounded-lg bg-[#B64CFF] py-2 text-sm font-bold text-[#0B0B0F]"
                  type="button"
                  onClick={() => navigate("/music-profile")}
                >
                  Complete Profile &amp; Find Soulmates
                </button>
              </section>
            )}

            {panel === "reset" && (
              <section className="flex flex-col gap-6 rounded-[20px] border border-[#292735] bg-[#1B1A24] p-8">
                <div>
                  <h2 className="text-[28px] font-extrabold leading-[34px] tracking-[-0.04em]">
                    Reset password
                  </h2>
                  <p className="mt-1 text-sm leading-5 text-[#9693A2]">
                    Enter your email and we will send a recovery link.
                  </p>
                </div>
                <AuthInput
                  label="Email"
                  name="resetEmail"
                  type="email"
                  value=""
                  onChange={() => {}}
                  placeholder="you@domain.com"
                />
                <button
                  className="w-full rounded-lg bg-[#B64CFF] py-2 text-sm font-bold text-[#0B0B0F]"
                  type="button"
                  disabled
                  title="Password reset is not available in Phase 1"
                >
                  Send Recovery Link
                </button>
              </section>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

function AuthInput({
  label,
  name,
  type = "text",
  value,
  onChange,
  autoComplete,
  placeholder,
  minLength,
  prefix,
}) {
  return (
    <label className="flex flex-col gap-1 text-xs font-semibold text-[#F4F0FA]">
      {label}
      <span className="relative">
        {prefix && (
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-[#9693A2]">
            {prefix}
          </span>
        )}
        <input
          className={`w-full rounded-lg border border-[#292735] bg-[#15151D] px-4 py-2 text-sm text-[#F4F0FA] outline-none transition-colors focus:border-[#B64CFF] ${prefix ? "pl-8" : ""}`}
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          placeholder={placeholder}
          minLength={minLength}
          required
        />
      </span>
    </label>
  );
}

function ChipGroup({ label, values, selected, onToggle, accent }) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-xs font-semibold text-[#F4F0FA]">{label}</span>
      <div className="flex flex-wrap gap-2">
        {values.map((value) => {
          const active = selected.includes(value);
          const activeClass =
            accent === "secondary"
              ? "bg-[#FF4F91] text-[#0B0B0F]"
              : "bg-[#B64CFF] text-[#0B0B0F]";
          return (
            <button
              key={value}
              className={`rounded-full px-4 py-1 text-xs font-semibold ${
                active
                  ? activeClass
                  : "border border-[#292735] bg-[#15151D] text-[#9693A2]"
              }`}
              type="button"
              onClick={() => onToggle(value)}
            >
              {value}
            </button>
          );
        })}
      </div>
    </div>
  );
}
